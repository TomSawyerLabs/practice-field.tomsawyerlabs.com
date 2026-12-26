import type { ReactNode } from "react";

// Stand-ins for content we don't have yet. They show on dev and preview builds;
// scripts/check-build.ts fails a build of `master` that still has one.

export function TextPlaceholder({ children }: { children: ReactNode }) {
  return (
    <span className="placeholder" data-placeholder>
      <strong>Placeholder:</strong> {children}
    </span>
  );
}

export function PhotoPlaceholder({ children }: { children: ReactNode }) {
  return (
    <div className="placeholder placeholder-photo" data-placeholder>
      <strong>Photo placeholder</strong>
      <span>{children}</span>
    </div>
  );
}
