# Money Manager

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

## Checks

- `npm run typecheck`, `npm run lint`, `npm run format:check`.
- Run vitest from PowerShell (`npx vitest run`): from Git Bash the f: drive's case makes every
  suite fail.
- `npm run start:mock` runs the app on port 5174 against the in-memory fake API (no login,
  `?mock=<scenario>` for other states). `npm run shots -- <shots.json>` takes screenshots of it
  (see `scripts/qa/shots.mts`).

## Feature workflow

`/feature <what to build>` runs plan/spec → build (backend-developer for API stages, then
frontend-developer) → QA, visual QA and code review → fixes →
screenshots → PR with the agents in `.claude/agents/`, stopping for the user's OK after the spec
and before the PR. Specs live in `docs/specs/<slug>.md`, and their screenshots in
`docs/specs/<slug>/screenshots/`. At the PR step the user is asked whether to keep the spec;
the usual answer is delete, so specs don't reach master.
