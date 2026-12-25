import type { SafetyIconName } from "~/content/rules";

export function SafetyIcon({ name }: { name: SafetyIconName }) {
  return (
    <svg
      className="safety-icon"
      viewBox="0 0 32 32"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "glasses" && (
        <>
          <path d="M3 13.5h26" />
          <path d="M4 13.5v4.5a4 4 0 0 0 4 4h2.5a3.5 3.5 0 0 0 3.3-2.3l.7-2a1.6 1.6 0 0 1 3 0l.7 2a3.5 3.5 0 0 0 3.3 2.3H24a4 4 0 0 0 4-4v-4.5" />
          <path d="M4 13.5 6.5 9.5h3" />
          <path d="M28 13.5 25.5 9.5h-3" />
        </>
      )}
      {name === "shoes" && (
        <>
          <path d="M5 12v10a2 2 0 0 0 2 2h18a3 3 0 0 0 3-3v-1.2a3.5 3.5 0 0 0-2.5-3.35L19 14.5l-3.5-4.5H9.5A4.5 4.5 0 0 0 5 12Z" />
          <path d="M5 20.5h23" />
          <path d="M14 14.5l2.5-1.5" />
          <path d="M16 17l2.5-1.5" />
        </>
      )}
      {name === "hoodie" && (
        <>
          <path d="M9.5 11.5c0-3.8 2.8-6.5 6.5-6.5s6.5 2.7 6.5 6.5v1.5l3 2.5v5.5" />
          <path d="M9.5 13 6.5 15.5V21" />
          <path d="M11 13.5a5 5 0 0 0 10 0" />
          <path d="M13.5 16v8" />
          <path d="M18.5 16v6.5" />
          <line x1="5" y1="27" x2="27" y2="5" strokeWidth="2.5" />
        </>
      )}
      {name === "hair" && (
        <>
          <circle cx="13.5" cy="14" r="6.5" />
          <path d="M9 26c1.2-3 3.2-4.5 6-4.5 2.2 0 3.9.9 5 2.5" />
          <path d="M20 12.5h2.5" strokeWidth="2.5" />
          <path d="M22.5 12.5c2.8 0 4.5 2.2 4.5 5.2 0 2.3-1.2 4.1-3 5" />
        </>
      )}
    </svg>
  );
}
