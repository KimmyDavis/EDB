# EDB — Agent rules

## Golden rules

- **Ask before assuming.** If a request is ambiguous, list the options and ask. Never guess on product-affecting decisions.
- **Never delete files.** When a file is no longer needed, move it to `/trash` (project root) instead of removing it. That directory is git-ignored. Create it on first use (`mkdir D:\EDB\trash` or via the move tooling).
- **Never `git push`.** Pushes are always manual, only when explicitly asked.
- **Commits only on request.** Do not commit unless explicitly asked. Stage, summarize, and wait.
- **Read before writing.** Inspect the relevant files first; don't assume behaviour from filenames.

## UI & design

- **Single design system.** Use the existing shadcn components (`@/components/ui/*`) for buttons, cards, dialogs, inputs, selects, popovers, calendars, sheets, fields, etc. If a matching shadcn component already exists, use it — don't re-roll a custom one.
- **No page titles or descriptions.** App pages render content only. Don't add an `<h1>` page title or a descriptive subtitle beneath it — the content itself (cards, tables, forms) is the heading. Titles that are *content* (a mass title, an event title, a member's name) stay, as do titles on public auth/marketing pages.
- **Keep components clean.** UI components carry only the relevant labels and props. No verbose element labels, decorative fragments, or scaffolding beyond what the component needs.
- **Comments only where necessary.** Skip explanatory comments. Add one only when it explains something non-obvious (a workaround, a why-not, a tricky invariant).
- **Color palette.** Use the project palette tokens defined in `frontend/src/app/globals.css`:
  - Custom: `theme-gold` (`#bc9106`), `theme-cream` (`#d8d080`).
  - shadcn: `primary`, `background`, `foreground`, `muted`, `muted-foreground`, `destructive`, `border`, `ring`, etc.
  - Use other Tailwind colors (e.g. `slate-*`, `red-*`, `green-*`, `blue-*`) **minimally**, and only where they strictly apply (e.g. genuine error/success states). Prefer the palette tokens first.
- **Consistency over new patterns.** If a similar feature already exists, follow its shape rather than inventing a new one.

## Working style

- **Plan first for non-trivial work.** For anything beyond a small edit, present a short plan and ask before implementing.
- **Small, focused diffs.** Prefer one logical change per edit; avoid drive-by refactors.
- **Verify when feasible.** Run the project's lint (`pnpm lint` in `frontend/`) on touched files. Don't claim done without checking.
- **Backend has no test/lint script.** Use `node --check` on touched `.js` files for syntax.

## Project pointers

- **Stack:** Next.js 16 + React 19 + Tailwind v4 + shadcn/ui (frontend); Express 5 + Mongoose 9 (backend); Better Auth (mongodb adapter, `usePlural: true`); Redux Toolkit Query.
- **Auth gating:** `frontend/src/lib/RequireAuth.jsx`.
- **Profile-completeness list:** `frontend/src/constants/required-profile-info.js`.
- **Palette file:** `frontend/src/app/globals.css`.
- **Trash dir:** `D:\EDB\trash` (git-ignored).
