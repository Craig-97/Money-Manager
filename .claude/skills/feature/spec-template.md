# <Feature name>

Status: Draft | Approved | Built
Branch: `feature/<slug>` (app) · `feature/<slug>` (API, if any)

## Why

What problem this solves for the user, in two or three sentences.

## Scope

In:

-

Out (not this time):

-

## How it works

The user-facing behaviour, step by step, for desktop and mobile. Name the page, the exact labels,
and where each control sits. Point at the existing component or board each piece copies.

## Data and API

Schema/type changes, new or renamed GraphQL fields, resolver and model changes, migrations to run
at deploy, cache updates in the app, fake API and mock scenario changes. "None" if none.

## Stages

1. **<Stage>** (API | app): what it does, files it touches. API stages come first.
2. ...

## Acceptance criteria

- **AC1** ...
- **AC2** ...

## QA notes

Edge cases to test beyond the ACs: dates, amounts, empty states, first-time user, long text at
375px, keyboard and screen reader.

## Real app check

"Yes" or "No", with the reason in one line (the rule is in the `verify` skill). If yes, what to try,
the figures to expect, and what should be refused.

## Screenshots

Only when the change alters what's on screen; otherwise "None: no visible change".

| Shot | Route | Mock scenario | Viewport | Theme | Steps |
| ---- | ----- | ------------- | -------- | ----- | ----- |
|      |       |               | desktop  | dark  |       |
|      |       |               | mobile   | dark  |       |

## Open questions

1. **Question?** Recommended: ... Alternatives: ...

## Decisions

Answers to the open questions, with the date, once the user has made them.
