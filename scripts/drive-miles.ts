// Writes worker/drive-miles.json: how far each California ZIP code and town is
// from the field, in miles by car. Teams rarely come from farther away. Run it
// again (`bun run drive-miles`) if the field moves.
//
// ZIP codes: GeoNames (CC BY 4.0). Routes: OSRM's public server, with map data
// from OpenStreetMap contributors (ODbL). That server allows light use, at most
// one request a second.

import { unzipSync, strFromU8 } from "fflate";

const FIELD = "-122.1320,37.4747"; // Longitude first, as OSRM takes it.
const STATE = "California";
const BATCH = 99; // OSRM takes 100 places at once, the field included.
const METERS_PER_MILE = 1609.344;

const zips = await fetch("https://download.geonames.org/export/zip/US.zip");
if (!zips.ok) throw new Error(`GeoNames answered ${zips.status}`);
const places = strFromU8(
  unzipSync(new Uint8Array(await zips.arrayBuffer()))["US.txt"],
)
  .split("\n")
  .map((line) => line.split("\t"))
  .filter((columns) => columns[3] === STATE)
  .map((columns) => ({
    zip: columns[1],
    town: columns[2].toLowerCase(),
    at: `${columns[10]},${columns[9]}`,
  }));

const miles: Record<string, number> = {};
const towns: Record<string, number[]> = {};
for (let start = 0; start < places.length; start += BATCH) {
  const batch = places.slice(start, start + BATCH);
  const to = batch.map(({ at }) => at).join(";");
  const response = await fetch(
    `https://router.project-osrm.org/table/v1/driving/${FIELD};${to}?sources=0&annotations=distance`,
  );
  if (!response.ok) throw new Error(`OSRM answered ${response.status}`);
  const { distances } = (await response.json()) as {
    distances: (number | null)[][];
  };
  for (const [index, { zip, town }] of batch.entries()) {
    const meters = distances[0][index + 1];
    if (meters === null) continue; // No road there.
    miles[zip] = Math.max(1, Math.round(meters / METERS_PER_MILE));
    (towns[town] ??= []).push(miles[zip]);
  }
  await new Promise((resolve) => setTimeout(resolve, 1100));
}
// A town is as far as its middle ZIP code, or the nearer of the middle two: a few
// ZIP codes for PO boxes are placed far from their town.
for (const [town, all] of Object.entries(towns)) {
  all.sort((a, b) => a - b);
  miles[town] = all[Math.floor((all.length - 1) / 2)];
}

const sorted = Object.fromEntries(Object.entries(miles).sort());
await Bun.write(
  "worker/drive-miles.json",
  `${JSON.stringify(sorted, null, 2)}\n`,
);
console.log(`${places.length} ZIP codes, ${Object.keys(towns).length} towns`);
