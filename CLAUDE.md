# Practice field site

The public site at https://practice-field.tomsawyerlabs.com: the posted rules and visitor information for the FRC practice field at Tom Sawyer Labs. Start with `README.md`. The working plan, `plans/practice-field-site.md`, is only on Cameron's machine: this repo is public, and `plans/` is ignored.

## Never put these in the site, the repo, a commit message, or a preview

- Entry codes, Wi-Fi details, where keys are kept, or the lock-up routine.
- How the gate or any door opens or locks. The site map marks the gate, the entrance road, the emergency exit, and the buildings' doors and roll-ups, because Cameron asked for them (2026-12-25). "Your visit" says bathroom access is on the tablet near the front door, because he asked for that too (2026-12-26). Don't add more than that.
- Internal host names, private repos, and the names of individuals. The one exception is the contact address on the home page, which Cameron asked for (2026-12-26).
- The source document itself, or its pictures.

`scripts/check-build.ts` fails the build on the obvious words, but it can't catch everything.

## Rules content

The rules live in `app/content/rules.tsx`. Don't change what a rule requires without Cameron's yes. When one does change, update `RULES_VERSION` and `RULES_DATE`.

## Pushing

Finished, tested changes may be pushed to `master` without asking (Cameron, 2026-12-25). CI is free here. A push to `master` updates the live site.
