# Change a past payment's category

Status: Approved
Branch: `claude/project-thread-19n1tw` (app and API)

## Why

Old one-offs show as General on Spending, because the add form starts on General and saves it when
it's not changed. Until payday a paid one-off can be edited on the Dashboard; after that there's
nowhere to put its category right, so By category stays wrong for good.

## Scope

In:

- Changing the category of any payment listed on Spending.
- New payments start with no category, and need one before they can be added.

Out (not this time):

- Changing anything else about a past payment (its name, amount or date).
- Ticking several payments to change at once.
- Guessing a category from the name.

## How it works

**Spending, desktop.** A payment's name is a button, as on the Dashboard, and so is its category,
with a small down arrow. Either opens **Change category**. Below 1200px there's no category
column, so the name opens it.

**Spending, phone.** Tapping a payment opens Change category as a sheet.

**Change category** (a 560px Modal) shows, top to bottom:

1. The payment in the grey summary card: its letter, name, "One-off" or "Recurring" and its date,
   and its amount.
2. For a one-off, when others have the same name (ignoring capitals), type and current category: a
   switch, **Change the others too**, on to begin with, with "2 more payments called Pizza Hut in
   General". It covers every cycle the page has loaded, not only the one showing.
   For a recurring payment: "Changes every Netflix payment, past and future."
3. Its categories as tiles with their icons, three across on desktop and two on a phone, the
   current one highlighted. Money in offers the income categories, as the payment form does.

Picking a category saves it, closes the dialog and shows a toast: "Pizza Hut moved to Eating out",
or "3 Pizza Hut payments moved to Eating out". Picking the one it already has just closes. If
saving fails, the dialog stays open and a toast says so. Every figure on the page follows.

**A recurring payment has one category**, so changing it changes all its past payments, the payment
itself (Recurring, Dashboard, Accounts) and the ones to come. Changing it in the payment's own form
does the same to its past ones on Spending.

**Adding a payment.** Category starts as "Choose one" for one-offs and recurring payments, in the
app and in setup. Adding without one shows "Choose a category" under the field and saves nothing.
Still filled in: a debt is Finances (cleared again if it turns out not to be one), a suggestion in setup has its own, and a payment into savings
opened from that account is Savings. Switching between Expense and Income clears a category that
doesn't suit the new type. Editing is unchanged.

## Data and API

- New mutation `updatePaidCategory(ids: [ID!]!, category: PaymentCategory!)`, taking `PaidPayment`
  ids and returning the budget. It sets the category on the records, and on the payments they're
  for while those are there (deleted recurring payments too).
- `PaidPayment.category` is the payment's own category now while the payment's there and is still
  the same type, and otherwise what the record kept.
- No model change and no migration. The API deploys before the app.
- Fake API: the same mutation. The `spending` mock scenario gets a few General one-offs.

## Stages

1. **Changing it** (API): `typeDefs/budget`, `resolvers/budget/payCycleResolvers.ts`, tests.
2. **Change category on Spending** (app): schema and codegen, the mutation, fake API, mock scenario,
   `useChangeCategory`, `ChangeCategoryDialog`, `PaidTable`, `MobilePaidList`, tests.
3. **No category to start with** (app): the payment form, tests and the browser test.

## Acceptance criteria

- **AC1** A one-off payday has cleared can be given another category from Spending, and it's still
  there after a reload.
- **AC2** A paid one-off still on the Dashboard shows the new category there too.
- **AC3** With the switch on, other one-offs with the same name, type and category change too, in
  every cycle; with it off, only the one picked. Others with a different category never change.
- **AC4** Changing a recurring payment's category changes all its past payments and the payment
  itself, including one that's been deleted. Changing it in its form changes its past ones.
- **AC5** Names, amounts, dates, balances and totals don't change; only the split by category does.
- **AC6** Signed out, another account's payment, an unknown id or an unknown category is refused,
  and nothing is saved, even when the other ids sent with it are fine.
- **AC7** A new one-off or recurring payment can't be added without a category, in the app or in
  setup, and says "Choose a category".
- **AC8** Debts, setup's suggestions and payments into savings still start with their category.
- **AC9** It works by keyboard, and at 375px with nothing cut off or scrolling sideways.

## QA notes

Long names, a refund (money in) with the same name as an expense, a payment with no amount recorded,
picking the same category, a failed save, and a General filter on while changing (the row leaves the
list). A weekly payment marked paid for two dates at once is two rows with one record.

## Real app check

Yes: it changes the API and what's saved. Log a paid one-off "Parking" £2.50 in General and another,
then change one on Spending with the switch on. Expect both in Transport, after a reload and from the
API, the Dashboard agreeing, and the balance unchanged. Signed out and another account's id are
refused.

## Screenshots

| Shot             | Route       | Mock scenario | Viewport | Theme | Steps                                 |
| ---------------- | ----------- | ------------- | -------- | ----- | ------------------------------------- |
| payments-desktop | `/spending` | `spending`    | desktop  | dark  | scroll to Payments                    |
| change-desktop   | `/spending` | `spending`    | desktop  | dark  | open Pizza Hut                        |
| change-light     | `/spending` | `spending`    | desktop  | light | open Pizza Hut                        |
| change-recurring | `/spending` | `spending`    | desktop  | dark  | open Gym membership                   |
| change-mobile    | `/spending` | `spending`    | mobile   | dark  | open Pizza Hut                        |
| add-one-off      | `/spending` | `spending`    | desktop  | dark  | One-off payment, add with no category |
| add-mobile       | `/spending` | `spending`    | mobile   | dark  | One-off payment, add with no category |

## Open questions

None.

## Decisions

- 2027-01-01: Craig liked the design as drawn, both parts, and asked for the pull request.
