import { Link } from "react-router";
import { FieldVideo } from "~/components/FieldVideo";
import { InterestForm } from "~/components/InterestForm";
import { AllianceRail, MastheadBar } from "~/components/PageTop";
import { Picture } from "~/components/Picture";
import { TextPlaceholder } from "~/components/Placeholder";
import { ADDRESS, MAPS_URL, SCHEDULER_URL } from "~/content/rules";
import field from "~/images/field.jpg?picture";
import gamePieces from "~/images/game-pieces.jpg?picture";
import robotsPoster from "~/images/robots.jpg?w=1280&format=webp";
import { CONTACT_EMAIL, SITE, pageMeta } from "~/site";
import robotsVideo from "~/video/robots.mp4";
import type { Route } from "./+types/home";

// The software. The rules page links to the one running at the field.
const PFMS_SOURCE_URL =
  "https://github.com/TomSawyerLabs/practice-field-management-system";

export const meta: Route.MetaFunction = () =>
  pageMeta({ title: SITE.name, description: SITE.description, path: "/" });

function CardArrow() {
  return (
    <svg
      className="go-arrow"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 8h9" />
      <path d="M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to the main content
      </a>

      <AllianceRail />

      <header className="masthead home-masthead">
        <div className="wrap">
          <MastheadBar />
          <div className="home-hero">
            <div className="home-hero-head">
              <h1>Practice Field</h1>
              <p className="lede">
                A shared field where FRC teams test their robots and practice
                for competition, at Tom Sawyer Labs in East Palo Alto,
                California.
              </p>
            </div>
            <div className="home-hero-stage">
              <Picture
                src={field}
                alt="The practice field from one corner: gray carpet inside low wooden walls, with plywood goals, black ramps, and a block of yellow balls in the middle."
                sizes="(min-width: 72rem) 67.5rem, calc(100vw - 2rem)"
                priority
              />
            </div>
          </div>
        </div>
      </header>

      <main className="wrap main-flow" id="main">
        <nav aria-label="Practice field">
          <ul className="go-grid">
            <li>
              <Link className="go-card go-rules" to="/rules">
                <span className="go-card-top">
                  <span className="go-title">Rules</span>
                  <CardArrow />
                </span>
                <span>Read these before you come.</span>
              </Link>
            </li>
            <li>
              <a className="go-card go-reserve" href={SCHEDULER_URL}>
                <span className="go-card-top">
                  <span className="go-title">Reserve field time</span>
                  <CardArrow />
                </span>
                <span>Book a slot in the Practice Field Scheduler.</span>
              </a>
            </li>
            <li>
              <Link className="go-card go-visit" to="/rules#visit">
                <span className="go-card-top">
                  <span className="go-title">Getting here</span>
                  <CardArrow />
                </span>
                <span>Address, parking, and a map of the site.</span>
              </Link>
            </li>
          </ul>
        </nav>

        <section
          id="field"
          className="section home-feature home-feature-media-left"
          aria-labelledby="field-title"
        >
          <h2 id="field-title" className="home-feature-title">
            The field
          </h2>
          <FieldVideo
            className="home-feature-media"
            src={robotsVideo}
            poster={robotsPoster}
            width={1280}
            height={852}
            label="Two robots practicing at a plywood goal with purple pipes. One lowers its arm after placing a white tube. No sound."
            caption="Teams 114 and 8033 practicing for the 2025 game."
          />
          <div className="visit-notes home-feature-notes">
            <div className="note">
              <h3>Full size FRC field</h3>
            </div>
            <div className="note">
              <h3>6 driver stations</h3>
            </div>
            <div className="note">
              <h3>Field control</h3>
              <p>
                The field runs <a href={PFMS_SOURCE_URL}>pFMS</a>, our
                open-source practice field management system.
              </p>
              <ul className="note-list">
                <li>
                  Your laptop connects to your robot and the internet at the
                  same time, over our Wi-Fi.
                </li>
                <li>
                  Match and robot videos record automatically whenever a robot
                  is enabled.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section
          id="new-teams"
          className="section home-feature home-feature-media-right"
          aria-labelledby="new-teams-title"
        >
          <h2 id="new-teams-title" className="home-feature-title">
            New teams
          </h2>
          <div className="visit-notes home-feature-notes">
            <div className="note">
              <h3>Who can use it</h3>
              <p>
                <TextPlaceholder>
                  which teams are welcome, and any limits
                </TextPlaceholder>
              </p>
            </div>
            <div className="note">
              <h3>How to get started</h3>
              <p>
                If you know a team that uses the field, contact them. Otherwise,{" "}
                <a href="#interest">send us a message</a> or email{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            </div>
            <div className="note">
              <h3>Join in the fall</h3>
            </div>
            <div className="note">
              <h3>Cost</h3>
              <p>There is no cost to use the field.</p>
            </div>
          </div>
          <figure className="home-figure home-feature-media">
            <div className="home-photo-frame">
              <Picture
                src={gamePieces}
                alt="Yellow balls scattered on the gray carpet beside a plywood goal. FRC team banners hang on the metal wall behind."
                sizes="(min-width: 72rem) 40rem, (min-width: 56rem) 56vw, calc(100vw - 2rem)"
              />
            </div>
            <figcaption>Set up for the 2026 game.</figcaption>
          </figure>
          <div
            id="interest"
            className="interest"
            role="group"
            aria-labelledby="interest-title"
          >
            <h3 id="interest-title">Ask about using the field</h3>
            <p>An adult mentor should fill this in.</p>
            <InterestForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <p>
            <a href="https://tomsawyerlabs.com">Tom Sawyer Labs</a>
          </p>
          <p>
            <a className="footer-address" href={MAPS_URL}>
              {ADDRESS}
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
