import { Link } from "react-router";
import { AllianceRail, MastheadBar } from "~/components/PageTop";
import { PhotoPlaceholder, TextPlaceholder } from "~/components/Placeholder";
import { ADDRESS, MAPS_URL, PFMS_URL, SCHEDULER_URL } from "~/content/rules";
import { SITE, pageMeta } from "~/site";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () =>
  pageMeta({ title: SITE.name, description: SITE.description, path: "/" });

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to the main content
      </a>

      <AllianceRail />

      <header className="masthead">
        <div className="wrap">
          <MastheadBar />
          <div className="hero">
            <div className="masthead-copy">
              <h1>Practice Field</h1>
              <p className="lede">
                A shared field where FRC teams test their robots and practice
                for competition, at Tom Sawyer Labs in East Palo Alto,
                California.
              </p>
            </div>
            <PhotoPlaceholder>The whole field, wide</PhotoPlaceholder>
          </div>
        </div>
      </header>

      <main className="wrap main-flow" id="main">
        <nav aria-label="Practice field">
          <ul className="go-grid">
            <li>
              <Link className="go-card go-rules" to="/rules">
                <span className="go-title">Rules</span>
                <span>Read these before you come.</span>
              </Link>
            </li>
            <li>
              <a className="go-card go-reserve" href={SCHEDULER_URL}>
                <span className="go-title">Reserve field time</span>
                <span>Book a slot in the Practice Field Scheduler.</span>
              </a>
            </li>
            <li>
              <Link className="go-card go-visit" to="/rules#visit">
                <span className="go-title">Getting here</span>
                <span>Address, parking, and a map of the site.</span>
              </Link>
            </li>
          </ul>
        </nav>

        <section
          id="field"
          className="section section-split"
          aria-labelledby="field-title"
        >
          <div className="section-head">
            <h2 id="field-title">The field</h2>
          </div>
          <div className="about">
            <div className="visit-notes">
              <div className="note">
                <h3>Size and setup</h3>
                <p>
                  <TextPlaceholder>
                    full or half field, and which game elements are set up
                  </TextPlaceholder>
                </p>
              </div>
              <div className="note">
                <h3>Shared time</h3>
                <p>Each time slot has places for 4 robots.</p>
              </div>
              <div className="note">
                <h3>Field control</h3>
                <p>
                  The field runs <a href={PFMS_URL}>pFMS</a>, our open-source
                  practice field management system. Its page only opens on the
                  field’s network.
                </p>
              </div>
            </div>
            <PhotoPlaceholder>
              A robot on the carpet, or the game elements
            </PhotoPlaceholder>
          </div>
        </section>

        <section
          id="new-teams"
          className="section section-split"
          aria-labelledby="new-teams-title"
        >
          <div className="section-head">
            <h2 id="new-teams-title">New teams</h2>
          </div>
          <div className="visit-notes">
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
                <TextPlaceholder>
                  who to contact, and what happens next
                </TextPlaceholder>
              </p>
            </div>
            <div className="note">
              <h3>Cost</h3>
              <p>
                <TextPlaceholder>
                  free, or what teams pay or contribute
                </TextPlaceholder>
              </p>
            </div>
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
