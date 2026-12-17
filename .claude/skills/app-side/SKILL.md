---
name: app-side
description: How to build the Money Manager web app (React 19, React Router, Apollo Client 4, Zustand, React Hook Form + Zod, Radix, Tailwind 4, Vitest + Testing Library). Use before writing or changing pages, components, hooks, GraphQL operations, styles or app tests, in a /feature stage marked app or in a one-off fix.
---

# App side

CLAUDE.md has the rules (structure, UX); this covers how the app is built here. Where a skill's
advice disagrees with CLAUDE.md or the patterns already in `src/`, they win.

## Skills

Load as the work needs them: `apollo-client` for queries, mutations and cache updates,
`accessibility` for new controls, `vitest` for tests, `vercel-react-best-practices` for
render-path work.

## How it's built

- If the schema the app needs isn't there yet, build the API side first (`api-side` skill)
  rather than working around it in the app. The API deploys first, so no fallbacks for older API
  versions.
- GraphQL operations live in `src/graphql/documents`. After the API schema changes, run
  `npm run schema:export` then `npm run codegen`, and use the generated types.
- Update the Apollo cache after mutations the way neighbouring hooks do.
- Keep `src/test/fakeApi.ts` and the mock scenarios in `src/dev/mockClient.ts` in step, so tests
  and visual QA see the new data.
- Tests sit next to the code they cover and use the helpers in `src/test/` (fake API, builders,
  `renderApp`, dates); don't build new ones.
- Edit source files with Edit/Write, not PowerShell: `Set-Content` garbles `£` and `’`.

## Done when

`npm run typecheck`, `npm run lint` and `npm run format:check` (run `npm run format` if it fails)
pass, and `npx vitest run` passes (changed areas while you work, the full run at the end). For
a change you can click through, `npm run stack` runs the built app against a local API with an
in-memory database (`API_DIR` as for `npm run test:e2e`).
