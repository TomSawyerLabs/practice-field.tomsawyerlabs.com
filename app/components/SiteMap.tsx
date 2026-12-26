import type { ReactNode } from "react";
import "~/styles/site-map.css";

// An illustrated plan of the site, not to scale: the ground is seen from
// straight above, and buildings rise toward the top of the page, so their
// south walls show. The gate, the doors, the roll-ups, and the emergency
// exit are marked; how any of them open is left out on purpose.

/** A building: its footprint (x, y, width, depth) and its height. */
function Building({
  x,
  y,
  w,
  d,
  h,
  kind,
  children,
}: {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  kind: string;
  children?: ReactNode;
}) {
  const s = h / 2;
  return (
    <g className={`building ${kind}`}>
      <path
        className="shadow"
        d={`M${x + w} ${y - h}l${s} ${s}V${y + d + s / 2}H${x + s}l${-s} ${-s / 2}z`}
      />
      <rect className="wall" x={x} y={y + d - h} width={w} height={h} />
      <rect x={x} y={y + d - h} width={w} height={h} fill="url(#map-siding)" />
      <rect className="roof" x={x} y={y - h} width={w} height={d} />
      {children}
    </g>
  );
}

function Label({
  x,
  y,
  w,
  kind,
  children,
}: {
  x: number;
  y: number;
  w: number;
  kind?: "warning" | "exit" | "small";
  children: string;
}) {
  return (
    <g className={kind ? `label ${kind}` : "label"}>
      <rect x={x - w / 2} y={y - 14} width={w} height={28} rx={14} />
      <text x={x} y={y + (kind === "exit" || kind === "small" ? 5.5 : 6.5)}>
        {children}
      </text>
    </g>
  );
}

function Tree({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g className="tree">
      <circle className="shadow" cx={x + r * 0.35} cy={y + r * 0.35} r={r} />
      <circle className="tree-dark" cx={x} cy={y} r={r} />
      <circle
        className="tree-light"
        cx={x - r * 0.2}
        cy={y - r * 0.25}
        r={r * 0.62}
      />
    </g>
  );
}

/** A parked car, nose to the left. */
function Car({ x, y, paint }: { x: number; y: number; paint: number }) {
  return (
    <g className={`car paint-${paint}`} transform={`translate(${x} ${y})`}>
      <rect className="shadow" x={2} y={2} width={35} height={17} rx={5} />
      <rect className="body outline" width={35} height={17} rx={5} />
      <rect className="glass" x={9} y={2.5} width={18} height={12} rx={3} />
      <rect className="body" x={13} y={2.5} width={10} height={12} />
    </g>
  );
}

/** A robot with its bumpers on. */
function Robot({
  x,
  y,
  turn,
  alliance,
}: {
  x: number;
  y: number;
  turn: number;
  alliance: "red" | "blue";
}) {
  return (
    <g className="robot" transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect className={alliance} x={-8} y={-8} width={16} height={16} rx={3} />
      <rect className="frame" x={-4.5} y={-4.5} width={9} height={9} />
    </g>
  );
}

// The parking, laid out like the real lot: one row along the buildings, and two
// rows back to back in the middle, the one facing east shorter.
// Six stalls fit between Building C and the striped aisle, as they do there.
const STALL = 33;
const STALL_LENGTH = 40;
const ROWS = {
  building: { x: 286, top: 181, stalls: 7 },
  west: { x: 352, top: 148, stalls: 7 },
  east: { x: 397, top: 148, stalls: 2 },
} as const;
const STALL_LINES = Object.values(ROWS)
  .map(({ x, top, stalls }) =>
    Array.from(
      { length: stalls + 1 },
      (_, i) => `M${x} ${top + i * STALL}h${STALL_LENGTH}`,
    ).join(""),
  )
  .join("");

const CARS: [row: keyof typeof ROWS, stall: number, paint: number][] = [
  ["building", 0, 3],
  ["building", 1, 1],
  ["building", 4, 2],
  ["building", 6, 1],
  ["west", 1, 2],
  ["west", 5, 4],
  ["west", 6, 3],
  ["east", 0, 1],
];

/** The patio roof. It gets wider at the portable. */
const PATIO = "M222 206H266V492H302V640H222z";

const TREES = [
  [13, 60, 11],
  [15, 88, 13],
  [12, 118, 10],
  [12, 196, 11],
  [14, 356, 13],
  [12, 386, 10],
  [14, 474, 12],
  [13, 566, 11],
  [15, 592, 13],
  // Between the parking and the portable
  [291, 484, 9],
  [309, 486, 8],
  [327, 483, 10],
  [348, 486, 8],
  [367, 483, 10],
  [388, 488, 9],
  // Between the portable and the road
  [392, 516, 13],
  [396, 545, 11],
  [392, 577, 14],
  [396, 606, 10],
  [390, 634, 13],
  [394, 662, 11],
  [294, 664, 12],
  [322, 669, 10],
  [350, 663, 13],
  // Along the south side: one big tree, then a hedge as far as the gate
  [176, 693, 21],
  [208, 697, 13],
  [231, 700, 12],
  [254, 696, 13],
  [277, 700, 12],
  [300, 696, 13],
  [323, 700, 12],
  [346, 696, 13],
  [369, 700, 12],
  [391, 696, 12],
] as const;

const SOLAR = [
  [46, 52],
  [46, 76],
  [192, 52],
  [192, 76],
  [192, 158],
] as const;

const GAME_PIECES = [
  [156, 288],
  [163, 293],
  [187, 287],
  [160, 338],
  [180, 335],
  [187, 340],
  [172, 291],
] as const;

export function SiteMap() {
  return (
    <svg
      className="site-map"
      viewBox="0 0 480 720"
      role="img"
      aria-label="Site map. On the left, from top to bottom: Building C, with no access, a roll-up door and a door marked C in its bottom wall, and two roll-up doors facing the parking; a shipping container against the left end of that bottom wall; Building B, which is Tom Sawyer Labs, with the practice field inside; and Building A, which is Bloomhouse and the same size as the lab, with a roll-up door on its right side. A covered patio runs down the right side of the lab and on, wider, between Bloomhouse and the portable. The parking is on the right side, with one row along the buildings and two rows back to back in the middle, and an accessible spot at the bottom left and a striped no-parking aisle just above it. The dumpsters, one tall and one shorter and painted, are at the top end, near Building C. The portable is at the bottom end, next to Bloomhouse, with the bathrooms along its bottom wall and plants between it and the parking. Trees run along the bottom edge, from the right half of Building A to the gate. The entrance road comes in through the gate at the bottom right corner and leads up to the parking. The lab's front door is on its right side, near the top, under the covered patio. The lab also has two roll-up doors, one in the middle of its top wall and one in the middle of its bottom wall. The lab's emergency exit is at its top left corner. The portable's door is on its left side, under the same patio roof, where stadium-style steps run the whole length of the wall, bathrooms included, up to a wider platform at the top."
    >
      <defs>
        <pattern
          id="map-siding"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <path className="siding" d="M3.5 0V7" />
        </pattern>
        <pattern
          id="map-hatch"
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path className="hatch" d="M5.5 0V11" />
        </pattern>
        <pattern
          id="map-aisle"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path className="aisle" d="M3.5 0V7" />
        </pattern>
        <clipPath id="map-edge">
          <rect width="480" height="720" rx="12" />
        </clipPath>
      </defs>

      <g aria-hidden="true" clipPath="url(#map-edge)">
        <rect className="grass" width="480" height="720" />
        <rect
          className="concrete"
          x="18"
          y="36"
          width="264"
          height="642"
          rx="8"
        />
        <rect
          className="concrete"
          x="250"
          y="494"
          width="130"
          height="156"
          rx="8"
        />

        {/* Parking */}
        <rect
          className="asphalt"
          x="282"
          y="20"
          width="184"
          height="454"
          rx="10"
        />
        <path
          className="asphalt"
          d="M392 473Q410 474 410 494V720H466V460H392z"
        />
        <g className="road-lines">
          <path d="M412 617H435" />
          <path d="M452 584V556M446.5 562.5L452 556L457.5 562.5" />
        </g>
        <g className="stall-lines">
          <path d={STALL_LINES} />
          <path d="M392 148V379H397V268C397 238 412 218 437 214M397 148V214" />
        </g>
        {/* The accessible spot, and the striped aisle beside it to keep clear */}
        <rect x={286} y={412} width={40} height={26} fill="url(#map-aisle)" />
        <g className="accessible">
          <rect x={286} y={439} width={40} height={29} />
          <g transform="translate(294.6 442.1) scale(0.95)">
            <circle cx={12} cy={4} r={2} />
            <path d="M19 13v-2c-1.54.02-3.09-.75-4.07-1.83l-1.29-1.43c-.17-.19-.38-.34-.61-.45-.01 0-.01-.01-.02-.01H13c-.35-.2-.75-.3-1.19-.26C10.76 7.11 10 8.04 10 9.09V15c0 1.1.9 2 2 2h5v5h2v-5.5c0-1.1-.9-2-2-2h-3v-3.45c1.29 1.07 3.25 1.94 5 1.95zm-6.17 5c-.41 1.16-1.52 2-2.83 2-1.66 0-3-1.34-3-3 0-1.31.84-2.41 2-2.83V12.1c-2.28.46-4 2.48-4 4.9 0 2.76 2.24 5 5 5 2.42 0 4.44-1.72 4.9-4h-2.07z" />
          </g>
        </g>
        {CARS.map(([row, stall, paint]) => (
          <Car
            key={`${row}${stall}`}
            x={ROWS[row].x + 2.5}
            y={ROWS[row].top + stall * STALL + 8}
            paint={paint}
          />
        ))}
        <Label x={431} y={330} w={67} kind="small">
          Parking
        </Label>

        {/* Dumpsters. The painted one is the short one (rule 2.2). */}
        <rect
          className="concrete"
          x="336"
          y="28"
          width="122"
          height="62"
          rx="4"
        />
        <Building x={348} y={62} w={42} d={18} h={24} kind="dumpster" />
        <Building x={402} y={62} w={46} d={18} h={14} kind="dumpster painted">
          <g className="mural">
            <path className="mural-1" d="M402 66h12v14h-12z" />
            <path className="mural-2" d="M414 66h11v14h-11z" />
            <path className="mural-3" d="M425 66h11v14h-11z" />
            <path className="mural-4" d="M436 66h12v14h-12z" />
          </g>
          <rect className="wall-frame" x={402} y={66} width={46} height={14} />
        </Building>
        <Label x={397} y={107} w={110}>
          Dumpsters
        </Label>

        {/* Off limits */}
        <Building x={30} y={70} w={236} d={136} h={24} kind="closed">
          <path className="ridge" d="M30 127h236" />
          {SOLAR.map(([x, y]) => (
            <path
              key={`${x},${y}`}
              className="solar"
              d={`M${x} ${y}h60v20h-60zM${x + 15} ${y}v20M${x + 30} ${y}v20M${x + 45} ${y}v20M${x} ${y + 10}h60`}
            />
          ))}
          <rect x={30} y={46} width={236} height={136} fill="url(#map-hatch)" />
          <Label x={148} y={113} w={108}>
            Building C
          </Label>
          <Label x={148} y={143} w={106} kind="warning">
            No access
          </Label>
        </Building>

        {/* A shipping container, against Building C since the satellite photo */}
        <Building x={30} y={206} w={76} d={12} h={14} kind="container" />

        {/* Tom Sawyer Labs, with the roof cut away over the field */}
        <Building x={30} y={290} w={192} d={160} h={28} kind="lab">
          <path className="ridge" d="M30 368h192" />
          <rect className="skylight" x="38" y="272" width="44" height="16" />
          <rect className="skylight" x="38" y="298" width="44" height="16" />
          <rect className="skylight" x="38" y="324" width="44" height="16" />
          <g className="field" transform="translate(-18 -4)">
            <rect className="carpet" x="108" y="272" width="124" height="82" />
            <path className="center-line" d="M170 272v82" />
            <rect className="red" x="108" y="272" width="7" height="82" />
            <rect className="blue" x="225" y="272" width="7" height="82" />
            {GAME_PIECES.map(([x, y]) => (
              <circle
                key={`${x},${y}`}
                className="game-piece"
                cx={x}
                cy={y}
                r="2.6"
              />
            ))}
            <Robot x={132} y={291} turn={18} alliance="red" />
            <Robot x={136} y={337} turn={-24} alliance="red" />
            <Robot x={206} y={291} turn={-12} alliance="blue" />
            <Robot x={208} y={337} turn={32} alliance="blue" />
            <rect className="cutaway" x="108" y="272" width="124" height="82" />
          </g>
          <Label x={80} y={368} w={92} kind="small">
            Building B
          </Label>
          <Label x={174} y={368} w={86}>
            The field
          </Label>
          <text className="lab-name" x="126" y="408">
            Tom Sawyer Labs
          </text>
        </Building>

        {/* Bloomhouse is the same size as the lab, and in line with it */}
        <Building x={30} y={514} w={192} d={160} h={28} kind="bloomhouse">
          <path className="ridge" d="M30 566h192" />
          {[45, 84, 123, 162, 201].map((x) => (
            <path
              key={x}
              className="skylight"
              d={`M${x} 508h6v18h-6zM${x} 608h6v18h-6z`}
            />
          ))}
          <Label x={126} y={551} w={116}>
            Bloomhouse
          </Label>
          <Label x={126} y={582} w={90} kind="small">
            Building A
          </Label>
        </Building>
        <Building x={302} y={510} w={72} d={130} h={16} kind="portable">
          {/* The bathrooms are along the south wall */}
          <rect className="bathrooms" x={302} y={586} width={72} height={38} />
        </Building>

        {/* The covered patio: one roof, wider between Bloomhouse and the portable */}
        <g className="patio">
          <path className="shadow" d="M266 212l6 6V492H266z" />
          <path className="canopy" d={PATIO} />
          <path
            className="stripes"
            d={Array.from({ length: 15 }, (_, i) => {
              const w = i < 10 ? 43 : 79;
              return `M222.5 ${220 + i * 28}h${w}v14h-${w}z`;
            }).join("")}
          />
          <path className="rim" d={PATIO} />
          <g transform="translate(244 385) rotate(-90)">
            <Label x={0} y={0} w={134}>
              Covered patio
            </Label>
          </g>
        </g>

        {/* Stadium-style steps up to a platform, the whole length of the portable */}
        <g className="steps">
          <rect className="step-1" x={272} y={498} width={7} height={140} />
          <rect className="step-2" x={279} y={498} width={7} height={140} />
          <rect className="step-3" x={286} y={498} width={16} height={140} />
        </g>

        {/* Doors and roll-ups. Only the front door and the exit have names. */}
        <g className="openings">
          <path
            className="roll-up"
            d="M108 184h36v22h-36zM108 189.5h36M108 195h36M108 200.5h36M108 257h36v8h-36zM108 426h36v24h-36zM108 432h36M108 438h36M108 444h36M218 548h8v36h-8zM262 62h8v36h-8zM262 128h8v36h-8z"
          />
          <path
            className="door"
            d="M218 265h8v22h-8zM298 512h8v20h-8zM238 186h13v20h-13z"
          />
          <path className="exit" d="M44 257h20v8h-20z" />
          <text className="door-letter" x="244.5" y="200.5">
            C
          </text>
          <path
            className="leader"
            d="M283 276H231M237 270.5L231 276L237 281.5"
          />
        </g>
        <g className="label exit">
          <rect x={5} y={226} width={126} height={25} rx={12} />
          <text x={68} y={244}>
            Emergency exit
          </text>
        </g>
        <Label x={331} y={276} w={96} kind="small">
          Front door
        </Label>

        {TREES.map(([x, y, r]) => (
          <Tree key={`${x},${y}`} x={x} y={y} r={r} />
        ))}

        {/* The portable is narrower than its names, so they go on top */}
        <Label x={338} y={555} w={84} kind="small">
          Portable
        </Label>
        <Label x={338} y={605} w={96} kind="small">
          Bathrooms
        </Label>

        {/* The gate: one part for cars, and a narrow one for people */}
        <g className="gate" transform="translate(0 30)">
          <path className="shadow" d="M408 653H468L472 658H412z" />
          <path
            className="bars"
            d="M412 637H444V652H412zM417.3 637V652M422.7 637V652M428 637V652M433.3 637V652M438.7 637V652M451 637H463V652H451zM457 637V652"
          />
          <path
            className="posts"
            d="M407 633h5v21h-5zM445 633h5v21h-5zM464 633h5v21h-5z"
          />
        </g>
        <Label x={438} y={642} w={60}>
          Gate
        </Label>
      </g>
      <rect
        className="edge"
        x="0.75"
        y="0.75"
        width="478.5"
        height="718.5"
        rx="12"
      />
    </svg>
  );
}
