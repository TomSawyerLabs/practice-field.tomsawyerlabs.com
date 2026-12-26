import type { ReactNode } from "react";

// Stand-ins for content we don't have yet. They show on the live site too, so
// delete this file and its styles when the last one is filled in.

export function TextPlaceholder({ children }: { children: ReactNode }) {
  return (
    <span className="placeholder">
      <strong>Placeholder:</strong> {children}
    </span>
  );
}
