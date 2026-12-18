---
name: verify
description: Check a Money Manager change by using the real app against the real API with a throwaway in-memory database, at desktop and 375px. Use before committing a change to the API, to how the app talks to it, to how money or dates are worked out or saved, or to sign-in, and when asked to verify, test end to end or try a change for real. Not for layout, styling, wording, refactors or tests.
---

# Verify a change in the real app

Unit tests and mock mode both use a fake API, so they can pass while the app and API disagree.
This runs the two together. The database lives in memory and every setting is a throwaway, so it
never touches live or dev data.

## When to run it

Run it when a change touches any of these:

- API fields, resolvers or models, or the app's queries, mutations and cache updates
- how money is worked out or saved: balances, payday, debts, interest, totals
- recurring dates, or anything else that depends on today's date
- sign-in and sessions

Skip it for layout, styling, wording, tables and sorting, and for refactors, comments, types and
tests: the other checks cover those. Run it whenever the user asks, whatever the change.

## 1. Start it

From the app repo, with `API_DIR` pointing at the API checkout to test (a worktree or clone works
too, which is how to test an API branch):

```bash
API_DIR=../Money-Manager-API npm run stack
```

In PowerShell, set `$env:API_DIR = '../Money-Manager-API'` first. Run it in the background. It's
ready when it prints `App on http://localhost:4173`.

- It serves the built app, so restart it after changing the app. If only the API changed,
  `npx tsx e2e/stack.ts` skips the build.
- `Cannot find module` from the API means its `node_modules` is behind its lockfile. Check the
  publish dates of what `npm ci` would install against the user's package age rule before running
  it.
- Ports 4100 and 4173 must be free. `npm run test:e2e` uses the same ones, so run one at a time.
- Chromium missing: `npx playwright install chromium`.

Don't use `npm run start:local` for this: it connects to the dev database in the API's `.env`.

## 2. Use the change

Write a throwaway script in your scratchpad, not the repo. `scripts/qa/openApp.mts` signs up a new
account with a budget and opens the app signed in:

```ts
import { openApp } from '<file:// URL of the app repo>/scripts/qa/openApp.mts';

const { page, api, shot, errors, close } = await openApp({ out: '<scratchpad>/shots' });
try {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'More actions for Rent' }).click();
  await page.getByRole('menuitem', { name: 'Mark as paid' }).click();
  await page.getByText(/Rent marked as paid/).waitFor();
  await page.reload();
  await page.getByRole('article', { name: 'Free to spend' }).waitFor();
  await shot('rent-paid');
  console.log(JSON.stringify(await api('{ budget { bankBalance } }')), errors);
} finally {
  await close();
}
```

Run it from the app repo with `npx tsx <script>`. Pass `budget` for other starting data, or
`budget: null` to start at setup. `e2e/flow.e2e.ts` has working selectors for setup and payday.

Cover each of these:

- **The change itself**, the way a user would do it, with the figures you expect worked out
  beforehand rather than read off the screen.
- **A reload afterwards**, then the same figures from `api`. This catches a screen that only looks
  right because of Apollo's cache.
- **Something that should fail**, such as a bad amount, a signed-out request (`signedOut: true`) or
  another account's record. Check it's refused and nothing was saved.
- **What sits next to it**: undoing the action, and other pages showing the same figures.
- **Both sizes**, with `shot`, which fails if the page scrolls sideways. Open the PNGs and look.

`errors` should be empty, apart from any you caused on purpose.

For anything that depends on the date, move both clocks together: write the offset in milliseconds
to the clock file the stack prints, and call `page.clock.setFixedTime` with the same moment. Write
`0` back afterwards, or the next script starts on the wrong day.

## 3. Finish

Stop the stack and check nothing still listens on 4100 or 4173. Delete your script and any
worktree you made for this.

Report what you did, the figures you expected and got, what was refused, and the screenshots. If
something failed or couldn't be checked, say so; don't change the app to make the script pass.
