import { Logo } from "@tomsawyerlabs/ui";
import type { ReactNode } from "react";
import { Link } from "react-router";

/** The red and blue alliance stripe across the top of every page. */
export function AllianceRail() {
  return (
    <div className="alliance-rail" aria-hidden="true">
      <span className="alliance-rail-red" />
      <span className="alliance-rail-blue" />
    </div>
  );
}

/** The logo, the link to the home page, and a page's own details. */
export function MastheadBar({ children }: { children?: ReactNode }) {
  return (
    <div className="masthead-bar">
      <a
        className="home-link"
        href="https://tomsawyerlabs.com"
        aria-label="Tom Sawyer Labs"
      >
        <Logo />
      </a>
      <div className="doc-meta">
        <Link className="doc-badge" to="/">
          FRC PRACTICE FIELD
        </Link>
        <span className="doc-location">EAST PALO ALTO, CA</span>
        {children}
      </div>
    </div>
  );
}
