# Schema descriptions and non-null list items

Status: Approved
Branch: `chore/schema-descriptions` (app, worktree `Money-Manager-schema-descriptions`) ·
`chore/schema-descriptions` (API)

## Why

The API documents its schema with `#` comments, which `printSchema` drops, so none of it reaches
the app's exported `src/graphql/schema.graphql` or the generated types. Turning them into `"""`
descriptions puts that documentation in the schema itself, in Apollo Sandbox, and as JSDoc in
`src/graphql/generated/schema.ts`. At the same time, the budget's three nullable lists
(`[OneOffPayment]`, `[RecurringPayment]`, `[Note]`) become `[Type!]!`, so the app can drop the null
checks it only has because of the schema.

## Scope

In:

- Every `#` comment in `typeDefs/**` that describes a type, field, input field, argument or
  operation becomes a `"""` description on that element (API).
- `Budget.oneOffPayments`, `Budget.recurringPayments` and `Budget.notes` become `[Type!]!` (API).
- A schema test in the API that keeps output lists free of nullable items (API).
- A one-line code comment in `app.ts` recording that introspection follows Apollo's default (off
  when `NODE_ENV` is `production`) (API).
- Re-export the schema, re-run codegen, and remove the null handling that is no longer needed
  (app).

Out (not this time):

- `history(limit, year)` lists stay as they are: no connections or cursors.
- Nullable input lists stay nullable. They're optional fields where "left out" means none or
  "unchanged" (`CreateBudgetInput.accounts/oneOffPayments/recurringPayments`,
  `MarkPaymentsUnpaidInput.oneOffPaymentIds`, `StartPaydayCycleInput.accountBalances`,
  `CreateNoteInput.remind`, `UpdateNoteInput.remind`); their items are already non-null. Making any
  of them required would break callers that leave them out.
- Other nullable non-list fields (e.g. `Budget.user`, `*Response.budget`) are not touched.
- Enum descriptions (would need `gqlEnum` in `utils/helpers/enumHelpers.ts` to take them) unless
  open question 1 says otherwise.
- No renamed fields, no new fields, no UI change.

## How it works

No user-facing change. Every page looks and behaves exactly as before.

Developer-facing:

- Opening `src/graphql/schema.graphql` shows descriptions above types, fields and arguments.
- Hovering a schema type's field in the editor (types from `src/graphql/generated/schema.ts`)
  shows its description as JSDoc. The `typescript` plugin emits descriptions by default
  (`disableDescriptions` isn't set in `codegen.ts`), so `codegen.ts` needs no change.
  `typescript-operations` result types don't carry field descriptions; that's expected.
- `scripts/export-schema.mts` uses `printSchema(buildASTSchema(...))`, which keeps descriptions,
  and the API's `mergeTypeDefs` keeps them too, including on `extend type Budget` fields in
  `reminderTypeDefs.ts`. No script change needed.

### Introspection in production (settled from the code)

`app.ts` builds `new ApolloServer({ schema, formatError, plugins })` with no `introspection`
option. Apollo Server 5 defaults it to `NODE_ENV !== 'production'`
(`node_modules/@apollo/server/dist/esm/ApolloServer.js`: `config.introspection ?? isDev`), and the
README says `NODE_ENV=production` is set on the live server (it also picks the live database and
secure cookies, so it must be). So introspection, and with it the descriptions, are off in
production and only visible locally and in the app repo's exported schema. No behaviour change;
stage 1 adds a one-line comment by the `ApolloServer` call so this isn't rediscovered.

### What goes in a description, and what stays a `#` comment

- `"""` descriptions: what the element means to a client, its units and formats (YYYY-MM-DD,
  percentages), what null means, defaults and limits ("up to 200; 50 by default"), and what a
  mutation does to the data. This is the contract.
- `#` comments (and TS `//` comments outside the SDL string): how the server does it, e.g. how
  something is stored, loaded or migrated, models, `$locals`, why a resolver is shaped a certain
  way, notes for maintainers. These must not go in descriptions.
- A review of every current `typeDefs` comment found none that are internal: they all describe
  behaviour a client sees, so all of them convert. The developer still applies the rule if a
  rewording tempts in an implementation detail. The TS comment at the top of
  `oneOffPaymentTypeDefs.ts` ("PaymentType and PaymentCategory are defined with the recurring
  payment types") stays a `//` comment.
- Never mention secrets, token internals beyond what a client handles, or database names.

### Style

- One-line descriptions on one line: `"""The day it happened"""`. Longer ones as a block, the
  `"""` on their own lines, wrapped at the same width as the file's current comments.
- Keep the existing wording (it's the user's house style); only adjust where a sentence relied on
  being a comment, e.g. a type comment that describes its input fields by name is fine as is.
- Comments that describe arguments move onto the argument:
  `history("""..."""limit: Int, """..."""year: Int)` on separate lines, e.g. for
  `Account.history` and `RecurringPayment.history` the "(up to 200; 50 by default)" part goes on
  `limit` and "every change of one year" on `year`, with the field's own description keeping the
  ordering ("newest first").
- `type Query` and `type Mutation` are defined in several files and merged: put descriptions on
  their fields only, never on the type itself.
- No backticks inside descriptions (the SDL lives in a JS template literal).

## Data and API

Schema changes (API, `typeDefs/**`):

| Field | Before | After |
| --- | --- | --- |
| `Budget.oneOffPayments` | `[OneOffPayment]` | `[OneOffPayment!]!` |
| `Budget.recurringPayments` | `[RecurringPayment]` | `[RecurringPayment!]!` |
| `Budget.notes` | `[Note]` | `[Note!]!` |

Every other output list is already `[Type!]!`, and every input list already has non-null items.

Why these are safe to tighten: the resolvers in `resolvers/budget/budgetResolvers.ts`
(`budgetFields`) return `OneOffPayment.find(...).exec()`, `withThisCycle(await
RecurringPayment.find(...).exec())` (returns the same array, `resolvers/payment/paymentRecordResolvers.ts`)
and `Note.find(...).exec()`: always an array, never null items. Lists are outputs only, so the
app never sends them.

Not breaking for the app: tightening an output is compatible for existing clients. No migration.

App side: `npm run schema:export` (from the worktree, `../Money-Manager-API` resolves to the API
repo, which must be on `chore/schema-descriptions`), then `npm run codegen`. In
`src/graphql/generated/*`, `Maybe<Array<Maybe<X>>>` becomes `Array<X>` for these three, and
`Array<{...} | null> | null` becomes `Array<{...}>` in every operation that selects them.

Cache (`src/graphql/cache/budgetCache.ts`): no change; it already treats the lists as arrays of
refs.

Fake API (`src/test/fakeApi.ts`): it executes against the exported schema (`src/test/schema.ts`),
and `FakeBudget` already types the three lists as non-null arrays (`DEFAULT_BUDGET`,
`freshBudget`, the budget made in `createBudget` all set `[]` or values), so it keeps working.
Check only that no scenario in `src/dev/mockClient.ts` or test builder sets one to null or puts a
null in it (none found while planning). No new mock scenario needed.

## Stages

1. **Descriptions, non-null lists and a schema test** (API, `F:\Money-Manager-App\Money-Manager-API`,
   new branch `chore/schema-descriptions` off master):
   - Convert comments to `"""` descriptions in `typeDefs/account/accountTypeDefs.ts`,
     `typeDefs/budget/budgetTypeDefs.ts`, `typeDefs/common/commonTypeDefs.ts`,
     `typeDefs/note/noteTypeDefs.ts`, `typeDefs/payday/paydayTypeDefs.ts`,
     `typeDefs/payment/oneOffPaymentTypeDefs.ts`, `typeDefs/payment/recurringPaymentTypeDefs.ts`,
     `typeDefs/reminder/reminderTypeDefs.ts`, `typeDefs/user/userTypeDefs.ts`, following the style
     and the description/comment rule above. Plus any gap-filling descriptions open question 1
     settles on.
   - Change the three `Budget` lists to `[Type!]!` in `budgetTypeDefs.ts`.
   - Add `tests/schema.test.ts` (no database needed; import `schema` from `schema.ts`) that walks
     every object type's fields and fails on a list whose items are nullable or a list that is
     itself nullable, with the reason in the message. Also assert a few descriptions arrived
     (e.g. `Account.history`'s `limit` argument, `Budget.nonWorkingDay`, a `Mutation` field), so a
     merge that drops them is caught.
   - Add to `tests/resolvers/budget/budget.test.ts`: a budget with no payments or notes returns
     `[]` for `oneOffPayments`, `recurringPayments` and `notes`.
   - One-line comment above `new ApolloServer(...)` in `app.ts`: introspection follows Apollo's
     default, off when `NODE_ENV` is `production`.
   - Checks: `npm run typecheck`, `npm test`, `npm run format` leaves nothing to change.

2. **Export, codegen and null handling** (app, worktree
   `F:\Money-Manager-App\Money-Manager-schema-descriptions`, branch `chore/schema-descriptions`):
   - `npm run schema:export`, `npm run codegen`; commit `src/graphql/schema.graphql` and
     `src/graphql/generated/*`.
   - Remove the null handling these three lists no longer need. Found while planning:
     - `src/lib/payments/payments.ts`: `BudgetPayments` (`recurringPayments`, `oneOffPayments`
       item `| null` and list `| null`) and the two `.filter(payment => payment !== null)` in
       `toPayments`. Also `accounts`' `| null` items and its `.filter(account => account !==
       null)`: `Budget.accounts` is already `[Account!]!`. Keep a field optional (`?`) only if the
       tests in `src/lib/payments/payments.test.ts` really leave it out; drop `?? []` where the
       field is then required. `reminderSettings` and `nonWorkingDay` are non-null in the schema
       too: same rule.
     - `src/lib/notes/notes.ts`: `toNotes` takes `readonly NoteFieldsFragment[]` and maps
       directly (no `flatMap`/null check); check its callers still type-check, e.g.
       `toNotes(budget?.notes)` in `NoteDialog.tsx`, `usePaymentNotesDialog.ts` and
       `usePaymentSheet.ts`, where `budget` itself can still be missing (keep that handling there,
       not in `toNotes`, or keep `| undefined` on the parameter; pick whichever touches less).
     - `src/hooks/useAccountActions/useAccountActions.ts`: `budget.recurringPayments ?? []` and
       `budget.oneOffPayments ?? []`.
     - `src/hooks/usePaymentActions/usePaymentActions.ts`: `?? []` on
       `markPaymentsPaid.budget?.recurringPayments` stays only for the nullable `budget`; the two
       `updated?.id` become `updated.id`.
     - `src/hooks/useDebtActions/useDebtActions.ts`: `recurringPayments?.find(payment =>
       payment?.id ...)` loses both `?` on the list and item (the `budget?` stays).
     - `src/pages/Debts/Debts.tsx`: `payment?.debt` becomes `payment.debt`; `recurringPayments?`
       loses its `?`.
     - `src/pages/Notes/hooks/useNotes.ts`: `recurringPayments?.find(item => item?.id ...)`.
     - `src/components/layout/BottomNav/MoreSheet/useMoreSubtitles.ts`: `budget?.notes?.length`
       loses the second `?`.
     - Then grep for any other `?.`, `?? []` or null filter on these three lists and their items
       (lint has no type-aware rule that would flag them, so this is by hand).
   - Leave `src/graphql/cache/budgetCache.ts`, `src/test/fakeApi.ts` and `src/dev/mockClient.ts`
     unchanged unless the type-check says otherwise.
   - Checks: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npx vitest run` from
     PowerShell. Then the smoke screenshots below.

## Acceptance criteria

- **AC1** In the API's `typeDefs/**`, no `#` comment remains that describes a type, field, input
  field, argument or operation; each such comment is now a `"""` description on that element.
  Any `#` comments left are about how the server works.
- **AC2** No description mentions implementation details (models, collections, `$locals`,
  migrations, database names, secrets).
- **AC3** In the app's exported `src/graphql/schema.graphql`, descriptions appear on types,
  fields and the `limit`/`year` arguments of `Account.history` and `RecurringPayment.history`,
  e.g. `Budget.nonWorkingDay` and `Mutation.markPaymentsUnpaid`.
- **AC4** `src/graphql/generated/schema.ts` shows those descriptions as JSDoc comments on the
  matching fields.
- **AC5** `Budget.oneOffPayments`, `Budget.recurringPayments` and `Budget.notes` are `[Type!]!`
  in the API schema and in `schema.graphql`; no output field anywhere in the schema is a nullable
  list or has nullable list items.
- **AC6** `history(limit: Int, year: Int)` on `Account` and `RecurringPayment`, and all input
  lists, have the same types as before.
- **AC7** The API's new schema test fails if a nullable list item or nullable output list is
  added back, and passes now; the budget test shows an empty budget returns `[]` for all three
  lists. `npm test` and `npm run typecheck` pass in the API.
- **AC8** In the app, no code still guards against null for these three lists or their items
  (the files listed in stage 2), and `BudgetPayments` / `toNotes` no longer accept null items.
- **AC9** `npm run typecheck`, `npm run lint`, `npm run format:check` and `npx vitest run` pass
  in the app.
- **AC10** `app.ts` has a comment by the `ApolloServer` call saying introspection is off in
  production by Apollo's default; there's no change to the server's behaviour.
- **AC11** Dashboard, Recurring and Notes look the same as on master in the smoke shots, desktop
  and 375px mobile.

## QA notes

- The `empty` mock scenario (no payments or notes) must still render Dashboard, Recurring and
  Notes with their empty states: that's where a non-null list returning nothing would show.
- `setup` scenario (no budget yet): pages that read `budget?.notes` etc. must still not crash.
- Mutations that return a partial budget (`assignPaymentAccounts`, `markPaymentsPaid`,
  `logDebtOverpayment`, `updateAccount` counts toggle in `useAccountActions`): the fake API must
  return arrays for any of the three lists they select, or the schema's non-null rule makes the
  response fail. Run the debts and accounts tests and pay / undo a payment in mock mode.
- Diff `src/graphql/generated/graphql.ts`: the only type changes should be the three lists' `|
  null` going away. Anything else changing means the API changed more than planned.
- Check the API diff for accidental wording changes in descriptions beyond moving them.

## Screenshots

Smoke set only, to show nothing changed. Default mock data unless named.

| Shot | Route | Mock scenario | Viewport | Theme | Steps |
| ---- | ----- | ------------- | -------- | ----- | ----- |
| dashboard-desktop | `/dashboard` | default | desktop | dark | none |
| dashboard-mobile | `/dashboard` | default | mobile (375) | dark | none |
| dashboard-desktop-light | `/dashboard` | default | desktop | light | none |
| recurring-desktop | `/recurring` | default | desktop | dark | none |
| recurring-mobile | `/recurring` | default | mobile (375) | dark | none |
| notes-desktop | `/notes` | default | desktop | dark | none |
| notes-mobile | `/notes` | default | mobile (375) | dark | none |
| notes-empty-mobile | `/notes` | `empty` | mobile (375) | dark | none |

## Open questions

None.

## Decisions

Already agreed before planning (2026-11-29):

- `"""` descriptions for types, fields and arguments; comments about how the code works inside
  stay as `#` comments.
- `history(limit, year)` lists stay as they are; no connections or pagination.
- Nullable list items tighten to `[Type!]!` where null never means anything.
- Convert every existing comment, and add short descriptions only where a field or argument is
  unclear without one (the list in How it works / stage 1). Obvious fields stay bare; enum values
  aren't described, so `gqlEnum` doesn't change. (User, 2026-11-29)
