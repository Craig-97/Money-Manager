# Planning a feature and writing its spec

Read this at step 1 of `/feature`. You plan the work and write the spec that you, the reviewers
and the user will all work from. No app code yet.

## Before planning

1. Re-read the user's `feedback-*` memories and any `project-*` memory that touches this area
   (the memory index is already in your context). Treat their decisions as settled; don't
   re-ask them.
2. Find the code this touches: the page under `src/pages/`, shared pieces in `src/components/`,
   hooks, GraphQL operations in `src/graphql/documents`, the fake API in `src/test/fakeApi.ts`
   and mock scenarios in `src/dev/mockClient.ts`, and on the API side `typeDefs/`, `resolvers/`,
   `models/`, `utils/`. Name real files and helpers to reuse; never plan a second way of doing
   something the app already does.
3. Check `docs/specs/` and git history for an earlier spec on the same area.
4. For API changes, load the `graphql-schema` skill to shape new types and fields, but keep the
   API's own style (see the `api-side` skill): `"""` descriptions, `limit` arguments, renamed
   fields with no legacy aliases. Mark each stage **API** or **app**, so you know which skill to
   load when you build it. API stages come first.

## Write the spec

Copy `.claude/skills/feature/spec-template.md` to `docs/specs/<slug>.md` and fill every section.
Delete a section only if it truly does not apply (e.g. no API changes), and say so in one line
instead.

- Acceptance criteria are numbered (AC1, AC2...), each one observable and testable.
- Stages are small enough that each can be built, checked and committed on its own. Say which
  repo each stage touches.
- If the work needs data no mock scenario has, plan the fake API / scenario change as a stage.
- Decide the real app check from "When to run it" in `.claude/skills/verify/SKILL.md`. If it's a
  yes, work out the expected figures in the spec, so the tester has something to check against.
- Screenshots only for changes that alter what's on screen. Otherwise write "None: no visible
  change". The list names route, mock scenario (see the top of `src/dev/mockClient.ts`),
  viewport (desktop, mobile) and theme for each shot, plus clicks needed to open dialogs or
  menus. Cover desktop and 375px mobile, dark by default, with one light shot of the main screen.

## Questions

Anything that is the user's call (copy, which page, behaviour choices, scope cuts) goes to the
user with AskUserQuestion: standalone wording, your recommendation first, up to 4 per call.
Record each answer in the spec's Decisions section with the date. Don't ask about things you can
settle from the code, and never answer a product question on the user's behalf.
