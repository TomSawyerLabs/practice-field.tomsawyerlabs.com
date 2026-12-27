import type { Picture as PictureData } from "vite-imagetools";
import { Picture } from "~/components/Picture";
import { TEAMS } from "~/content/teams";

const LOGOS = import.meta.glob<PictureData>("../images/teams/*.png", {
  eager: true,
  query: "?w=144;288&picture",
  import: "default",
});

function logo(number: number): PictureData {
  const found = LOGOS[`../images/teams/${number}.png`];
  if (!found) throw new Error(`Team ${number} has no logo`);
  return found;
}

/** The teams that use the field. Each panel opens the team's site in a new tab. */
export function TeamList() {
  return (
    <div id="teams" className="teams">
      <h3 id="teams-title">Teams that use the field</h3>
      <ul className="team-list" aria-labelledby="teams-title">
        {TEAMS.map(({ number, name, city, url, darkLogo }) => (
          <li key={number}>
            <a className="team" href={url} target="_blank" rel="noopener">
              <span
                className={darkLogo ? "team-logo team-logo-dark" : "team-logo"}
              >
                <Picture src={logo(number)} alt="" sizes="72px" />
              </span>
              <span className="team-text">
                <span className="team-number">{number}</span>{" "}
                <span className="team-name">{name}</span>{" "}
                <span className="team-city">{city}</span>{" "}
                <span className="visually-hidden">(opens in a new tab)</span>
              </span>
              <svg
                className="team-external"
                viewBox="0 0 12 12"
                aria-hidden="true"
              >
                <path d="M4 2h6v6M10 2 2 10" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
