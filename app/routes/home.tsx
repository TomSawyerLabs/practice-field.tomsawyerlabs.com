import { Logo } from "@tomsawyerlabs/ui";
import { SafetyIcon } from "~/components/SafetyIcon";
import { SiteMap } from "~/components/SiteMap";
import {
  type Rule,
  RULES_DATE,
  RULES_VERSION,
  SCHEDULER_HOST,
  SCHEDULER_URL,
  SCHEDULING_STATS,
  SECTIONS,
  VISIT,
} from "~/content/rules";
import { SITE, pageMeta } from "~/site";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () =>
  pageMeta({ title: SITE.name, description: SITE.description, path: "/" });

function RuleText({ rule }: { rule: Rule }) {
  return (
    <>
      <h3>{rule.title}</h3>
      {rule.body && <p>{rule.body}</p>}
    </>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#rules">
        Skip to the rules
      </a>

      <div className="alliance-rail" aria-hidden="true">
        <span className="alliance-rail-red" />
        <span className="alliance-rail-blue" />
      </div>

      <header className="masthead">
        <div className="wrap">
          <div className="masthead-bar">
            <a
              className="home-link"
              href="https://tomsawyerlabs.com"
              aria-label="Tom Sawyer Labs"
            >
              <Logo />
            </a>
            <div className="doc-meta">
              <span className="doc-badge">FRC PRACTICE FIELD</span>
              <span className="doc-location">EAST PALO ALTO, CA</span>
              <span className="doc-rev-print">
                Version {RULES_VERSION} ·{" "}
                <time dateTime={RULES_DATE}>{RULES_DATE}</time>
              </span>
            </div>
          </div>

          <div className="masthead-body">
            <div className="masthead-copy">
              <h1>Practice Field Rules</h1>
              <p className="lede">
                For every FRC team using the field at Tom Sawyer Labs in East
                Palo Alto, California. Read these before you come, and make sure
                your whole team knows them.
              </p>
            </div>

            <div className="masthead-action">
              <a className="button" href={SCHEDULER_URL}>
                <span>Reserve field time</span>
                <svg
                  className="button-arrow"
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
              </a>
              <p className="version">
                Version {RULES_VERSION},{" "}
                <time dateTime={RULES_DATE}>{RULES_DATE}</time>. Rules and
                schedules can change.
              </p>
            </div>
          </div>
        </div>
      </header>

      <nav className="contents" aria-label="On this page">
        <div className="wrap">
          <ul className="contents-list">
            {SECTIONS.map(({ id, title }, index) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={
                    id === "safety"
                      ? "nav-link nav-safety"
                      : id === "clean-up"
                        ? "nav-link nav-checklist"
                        : "nav-link"
                  }
                  data-index={`0${index + 1}`}
                >
                  {title}
                </a>
              </li>
            ))}
            <li>
              <a href="#visit" className="nav-link" data-index="MAP">
                Your visit
              </a>
            </li>
          </ul>
        </div>
      </nav>

      <main className="wrap main-flow" id="rules">
        {SECTIONS.map(({ id, title, intro, layout, rules }, s) => {
          const sectionCode = `0${s + 1}`;

          if (layout === "safety") {
            return (
              <section
                key={id}
                id={id}
                className="section section-safety"
                aria-labelledby={`${id}-title`}
              >
                <div className="placard">
                  <div className="placard-head">
                    <div className="placard-title-row">
                      <span className="section-code" aria-hidden="true">
                        {sectionCode}
                      </span>
                      <h2 id={`${id}-title`}>{title}</h2>
                    </div>
                    {intro && <p className="placard-intro">{intro}</p>}
                  </div>

                  <ol className="safety-grid">
                    {rules.map((rule, r) => (
                      <li key={rule.title} className="safety-card">
                        <div className="safety-card-top">
                          <span className="number">
                            {s + 1}.{r + 1}
                          </span>
                          {rule.icon && <SafetyIcon name={rule.icon} />}
                        </div>
                        <div className="safety-card-body">
                          <RuleText rule={rule} />
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            );
          }

          if (layout === "checklist") {
            return (
              <section
                key={id}
                id={id}
                className="section section-checklist"
                aria-labelledby={`${id}-title`}
              >
                <div className="checklist-panel">
                  <div className="checklist-head">
                    <span className="section-code" aria-hidden="true">
                      {sectionCode}
                    </span>
                    <h2 id={`${id}-title`}>{title}</h2>
                  </div>

                  <ol className="checklist-grid">
                    {rules.map((rule, r) => (
                      <li key={rule.title} className="checklist-item">
                        <span className="check-marker" aria-hidden="true">
                          <span className="check-box" />
                        </span>
                        <div className="checklist-content">
                          <div className="checklist-title-row">
                            <span className="number">
                              {s + 1}.{r + 1}
                            </span>
                            <h3>{rule.title}</h3>
                          </div>
                          {rule.body && <p>{rule.body}</p>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            );
          }

          if (layout === "cards") {
            return (
              <section
                key={id}
                id={id}
                className="section section-split section-cards"
                aria-labelledby={`${id}-title`}
              >
                <div className="section-head">
                  <span className="section-code" aria-hidden="true">
                    {sectionCode}
                  </span>
                  <h2 id={`${id}-title`}>{title}</h2>
                  {intro && <p>{intro}</p>}
                </div>

                <ol className="card-grid">
                  {rules.map((rule, r) => (
                    <li key={rule.title} className="rule-card">
                      <span className="number">
                        {s + 1}.{r + 1}
                      </span>
                      <RuleText rule={rule} />
                    </li>
                  ))}
                </ol>
              </section>
            );
          }

          if (layout === "scheduling") {
            return (
              <section
                key={id}
                id={id}
                className="section section-split section-scheduling"
                aria-labelledby={`${id}-title`}
              >
                <div className="section-head">
                  <span className="section-code" aria-hidden="true">
                    {sectionCode}
                  </span>
                  <h2 id={`${id}-title`}>{title}</h2>
                  {intro && <p>{intro}</p>}
                  <p className="print-url" aria-hidden="true">
                    {SCHEDULER_HOST}
                  </p>
                </div>

                <div className="scheduling-body">
                  <dl className="schedule-stats">
                    {SCHEDULING_STATS.map((stat) => (
                      <div key={stat.label} className="stat-cell">
                        <dd className="stat-value">{stat.value}</dd>
                        <dt className="stat-label">
                          <span>{stat.label}</span>
                          {"note" in stat && (
                            <span className="stat-note">{stat.note}</span>
                          )}
                        </dt>
                      </div>
                    ))}
                  </dl>

                  <ol className="rules rules-two-col">
                    {rules.map((rule, r) => (
                      <li key={rule.title} className="rule-item">
                        <span className="number">
                          {s + 1}.{r + 1}
                        </span>
                        <div className="rule-copy">
                          <RuleText rule={rule} />
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            );
          }

          return (
            <section
              key={id}
              id={id}
              className="section section-split"
              aria-labelledby={`${id}-title`}
            >
              <div className="section-head">
                <span className="section-code" aria-hidden="true">
                  {sectionCode}
                </span>
                <h2 id={`${id}-title`}>{title}</h2>
                {intro && <p>{intro}</p>}
              </div>

              <ol className="rules">
                {rules.map((rule, r) => (
                  <li
                    key={rule.title}
                    className={
                      rule.emphasis === "warning"
                        ? "rule-item rule-item-warning"
                        : "rule-item"
                    }
                  >
                    <span className="number">
                      {s + 1}.{r + 1}
                    </span>
                    <div className="rule-copy">
                      <RuleText rule={rule} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}

        <section
          id="visit"
          className="section section-visit"
          aria-labelledby="visit-title"
        >
          <div className="section-head visit-head">
            <span className="section-code" aria-hidden="true">
              MAP
            </span>
            <h2 id="visit-title">Your visit</h2>
          </div>

          <div className="visit-grid">
            <div className="visit-notes">
              {VISIT.map((rule) => (
                <div
                  key={rule.title}
                  className={
                    rule.title === "Liability" ? "note note-liability" : "note"
                  }
                >
                  <RuleText rule={rule} />
                </div>
              ))}
            </div>

            <figure className="map-panel">
              <SiteMap />
              <figcaption>Not to scale</figcaption>
            </figure>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <p>
            The latest rules are always at{" "}
            <a href={SITE.url}>{SITE.url.replace("https://", "")}</a>
          </p>
          <p className="footer-meta">
            Tom Sawyer Labs · Version {RULES_VERSION} (
            <time dateTime={RULES_DATE}>{RULES_DATE}</time>)
          </p>
        </div>
      </footer>
    </>
  );
}
