# Money Manager

Personal budgeting app: React 19 + Vite, React Router, Apollo Client 4, Zustand, React Hook Form +
Zod, Radix, Tailwind 4, Vitest (React Compiler on). Its GraphQL API is in `../Money-Manager-API`.

## Function and hook arguments

- Up to two required arguments can be positional: `formatMoney(amount, currency)`.
- Anything more goes in one options object, and so does any argument that is optional, a boolean
  flag, or easy to swap with its neighbour (two dates, two numbers):
  `getPayCycle(config, { holidays, today })`, `useEscapeKey(onEscape, { active })`.
- A subject plus its options counts as two: `dueInfo(payment, { today, cycle })`.
- Hooks and components with more than one input take a single object: `useOverpaymentForm({ debts, debtId, ... })`.
- Name the options type (`interface Options`) when it has more than a few fields or is shared.
- ESLint enforces the count with `@typescript-eslint/max-params` (max 2). Flags and optional
  arguments aren't linted, so keep them in the object by hand.

## Ternaries

- One ternary may sit inside another; a third level may not (`a ? x : b ? y : c ? z : w`).
- Use a lookup object (`DOT_COLOURS[status.tone]`), a `switch`, a helper with early returns, or
  pull the inner choice into its own variable first.
- ESLint enforces it with a `no-restricted-syntax` selector in `eslint.config.mjs`.

## Structure

- One component per folder: `Name/Name.tsx` + `Name/index.ts`, with logic in custom hooks.
- The Dashboard is the pattern reference for buttons, tables, sort, bulk select, menus and forms.
- Imports are relative inside a top-level `src` folder and use `~` between folders.
- Same feature, same name: one label for one action everywhere it appears, and API fields named
  the same as the app's concept.
- Reuse existing helpers and components (grep first), and remove anything you leave unused.
- The React Compiler is on: no `useMemo`, `useCallback` or `memo` for their own sake.

## UX

- UX comes first; effort and code simplicity come second.
- It must work at 375px (iPhone SE). Meaningful text wraps rather than ellipsis.
- Modals use the app's Modal widths (560/640/720), and their height follows the screen. Long
  sheets scroll with a fixed header and footer.
- Yearly payments stay out of monthly totals.

## Checks

- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npx vitest run`.
- `npm run start:mock` runs the app on port 5174 against the in-memory fake API (no login,
  `?mock=<scenario>` for other states). `npm run shots -- <shots.json>` takes screenshots of it
  (see `scripts/qa/shots.mts`).
- Before committing a change to the API, to money or date calculations, or to sign-in, use the
  `verify` skill: it runs the real app and API together on an in-memory database. `/feature` decides
  this in the spec.

## Feature workflow

`/feature <what to build>` runs plan/spec → build → QA, visual QA and code review → fixes →
screenshots → PR, stopping for the user's OK after the spec and before the PR. The main session
plans, builds and fixes, loading the `api-side` and `app-side` skills for each stage; only the
independent checks run as agents (`.claude/agents/`: code-reviewer, qa-tester, visual-qa). Specs
live in `docs/specs/<slug>.md`, and their screenshots in
`docs/specs/<slug>/screenshots/`. At the PR step the user is asked whether to keep the spec;
the usual answer is delete, so specs don't reach master.
