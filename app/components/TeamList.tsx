import type { CSSProperties } from "react";
import { Link } from "react-router";
import type { Picture as PictureData } from "vite-imagetools";
import { Picture } from "~/components/Picture";
import { TEAMS, type LogoTone } from "~/content/teams";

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

/** The team's own logo for dark backgrounds, if it has one. */
function darkLogo(number: number): PictureData | undefined {
  return LOGOS[`../images/teams/${number}-dark.png`];
}

function Logo({ number, tone }: { number: number; tone?: LogoTone }) {
  const dark = darkLogo(number);
  if (dark) {
    // CSS shows one of them. The browser doesn't load the hidden one.
    return (
      <span className="team-logo">
        <Picture
          src={logo(number)}
          alt=""
          sizes="88px"
          className="team-logo-on-light"
        />
        <Picture src={dark} alt="" sizes="88px" className="team-logo-on-dark" />
      </span>
    );
  }
  return (
    <span className={tone ? `team-logo team-logo-${tone}` : "team-logo"}>
      <Picture src={logo(number)} alt="" sizes="88px" />
    </span>
  );
}

/** The house teams. Each one opens the team's site in a new tab. */
export function TeamList() {
  return (
    <div id="teams" className="teams">
      <h3 id="teams-title">House teams</h3>
      <p>
        The teams pitching in on the field this year. They can bring{" "}
        <Link to="/rules#scheduling">buddy teams</Link>, too.
      </p>
      <ul className="team-list" aria-labelledby="teams-title">
        {TEAMS.map(({ number, name, city, url, hometown, glow, logoTone }) => (
          <li key={number}>
            <a
              className="team"
              href={url}
              target="_blank"
              rel="noopener"
              style={{ "--team-glow": glow } as CSSProperties}
            >
              <Logo number={number} tone={logoTone} />
              <span className="team-text">
                <span className="team-number">
                  {number}
                  <svg
                    className="team-external"
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                  >
                    <path d="M4 2h6v6M10 2 2 10" />
                  </svg>
                </span>{" "}
                <span className="team-name">{name}</span>{" "}
                <span className="team-city">{city}</span>{" "}
                {hometown && (
                  <>
                    <span className="team-tag">Hometown team</span>{" "}
                  </>
                )}
                <span className="visually-hidden">(opens in a new tab)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
