---
name: api-side
description: How to build the Money Manager API in ../Money-Manager-API (Apollo Server 6, GraphQL schema, Mongoose/MongoDB, Express, Zod, Jest), plus the schema export and codegen that bring it into the app. Use before writing or changing typeDefs, resolvers, models or migrations, in a /feature stage marked API or in a one-off fix.
---

# API side

The API lives in `../Money-Manager-API` (Apollo Server 6 and GraphQL 17 on Express 5, Mongoose 9,
Zod, Jest with mongodb-memory-server). It has no CLAUDE.md of its own: its rules are here, and the
app's CLAUDE.md covers the rest.

## Skills

- Load `apollo-server` and `graphql-schema`; open their reference files when you need the detail.
- Load `mongodb-query-optimizer` when a change adds a query that could grow (filters, sorts,
  aggregations) or needs an index. Use it only to reason about the code and model indexes. Never
  connect to a real database, Atlas or a MongoDB MCP server.
- Follow the skills for new things the API has no pattern for yet, but this repo's conventions
  win when they disagree.

## Conventions

- Long lists take a `limit` argument (and a `year` where it fits), not connections.
- Renamed fields take the new concept's name everywhere, with no legacy aliases. The API deploys
  before the app, so add no fallbacks for older apps; remove a field only once the app stops
  using it.
- Days are the `Date` scalar (`YYYY-MM-DD`) and moments `DateTime` (ISO), never strings of
  milliseconds. New money fields round on save with `set: toPence`.
- Document types, fields and arguments with `"""` descriptions, not `#` comments, so they reach
  the app's exported schema and generated types. Notes on how the code works inside stay as `#`
  comments. Lists are `[Type!]!` unless null genuinely means something.
- Match the layout: `typeDefs/<area>`, `resolvers/`, `models/`, `utils/`, `middleware/`. Reuse
  helpers (dates and recurrence live in `utils/dates`), keep one function per job (one way to pay
  a debt, used everywhere), and follow each file's import and quote style.
- Every new resolver checks the signed-in user and scopes data to them. Validate inputs with Zod
  the way neighbouring resolvers do. Throw `GraphQLError` with the existing error codes.
- Existing data that needs changing gets a migration script in `scripts/` plus an npm script,
  and the spec's deploy notes name it.
- Tests go in `tests/` (Jest + supertest + in-memory MongoDB), covering the stage's acceptance
  criteria, auth (signed out, someone else's data) and bad input. A test for a fix must fail
  without it: check by running it against the old code.
- Run the API under tsx with `NODE_OPTIONS=--no-experimental-require-module`, or graphql loads
  twice. Run `npm run lint:install` once before `npm run lint`.
- Edit source files with Edit/Write, not PowerShell: `Set-Content` garbles `£` and `’`.

## Done when

In `../Money-Manager-API`: `npm run typecheck`, `npm run lint`, `npm test`, and
`npx prettier --check` on the files you changed pass. If the schema changed, run
`npm run schema:export` and `npm run codegen` in the app, and `npm run typecheck` still passes there. Note schema changes and migrations: the
PR's deploy notes need them.
