import { Logo } from "@tomsawyerlabs/ui";
import { Link } from "react-router";
import { AllianceRail } from "~/components/PageTop";
import type { Route } from "./+types/404";

export const meta: Route.MetaFunction = () => {
  return [
    { title: "Page not found" },
    {
      name: "description",
      content: "The page you're looking for doesn't exist.",
    },
  ];
};

export default function NotFound() {
  return (
    <>
      <AllianceRail />
      <main className="wrap not-found">
        <a
          className="home-link"
          href="https://tomsawyerlabs.com"
          aria-label="Tom Sawyer Labs"
        >
          <Logo />
        </a>
        <h1>404</h1>
        <p>This page doesn’t exist or has moved.</p>
        <Link className="button" to="/">
          Go to the practice field home page
        </Link>
      </main>
    </>
  );
}
