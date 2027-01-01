# Spending page

Status: Built
Branch: `claude/project-thread-yx95mq` (app) · `claude/project-thread-yx95mq` (API)

## Why

Paid one-offs disappear from the app at the next payday, and no page shows where the money went.
The Spending page shows what was spent in each pay cycle, by category, next to the cycle before,
with a list of past payments to search.

The approved design is version 2: `/mnt/project-files/spending-page/v2/` (made-up figures).

## Scope

In:

- A Spending page in the sidebar after Recurring, and first under More on phones.
- The current cycle and past ones, with key figures, two charts, categories and a payments list.
- The API keeping when each pay cycle started, and returning what was paid in each one.

Out (not this time):

- Budgets or limits per category, exporting, and comparing with the same time last year.
- Changing or undoing a payment from this page. That stays on the Dashboard and in Recurring.
- Correcting the start dates worked out for cycles before this goes live.
- Cycles older than the last 36 (three years of monthly pay).

## How it works

### What counts as spent

- Every payment out that was marked paid, recurring or one-off, and every overpayment on a debt.
- It counts on the day it went out: the payment's date, moved off weekends and bank holidays the
  way the payment is set to, or the day it was marked paid if that was earlier. A record covering
  several dates is split, one payment per date.
- Not counted, and listed on one line under the chart: money moved into savings ("into savings"),
  money in ("money in"), moves between spending accounts and payments from an account kept out of
  free to spend ("not in totals"). They stay in the payments list. Kept-out payments and moves show
  in grey with "Not in totals", as on every other page.
- Yearly payments count in the cycle they were paid, and the Recurring card says how much was
  yearly. They are left out of the usual cycle, as yearly payments are never averaged in.

### Amounts from before 1 January 2027

Records have only kept the amount paid since then. For older ones, in this order:

1. What came off the balance, went into savings, or came off the debt with its interest: exact.
2. A recurring payment that left the balance alone: its price today, marked "About" in the list.
3. Anything else: shown as "Not recorded" and not counted. The line under the chart says how many.

### Cycles

- From now on each payday started is kept. If the app wasn't opened for a few paydays, the ones in
  between are kept too, so a cycle is never two months long.
- Cycles from before this goes live are worked out from the payday schedule, so a cycle from before
  a schedule change can start a few days out.
- History starts with the first payment recorded. The cycle that falls in is only part of one, so it
  says "Payments since 20 Oct", and nothing is compared with it or averaged from it.

### Desktop

- **Header:** the cycle stepper ("This cycle · 31 Dec – 28 Jan", "Previous cycle", "Next cycle") and
  "One-off payment", which opens the usual dialog. The whole page follows the chosen cycle.
- **Key figures**, in the Forecast page's card style:
  - "Spent so far" ("Spent" once the cycle is over): the total, and "£41.68 less than last cycle at
    this point", or "than the cycle before" for a finished one.
  - "One-off": the same, for one-offs.
  - "Recurring": the total, with "Includes £95.00 yearly" or "12 payments".
  - "Usual cycle": the average of the last 6 finished cycles without yearly payments, a bar,
    "95% of it spent" and "15 days left". The percentage leaves yearly payments out too. A finished
    cycle says "£20.00 more than usual". Before there is a full finished cycle: "Shows after your
    first full cycle".
- **Over time**, switching between:
  - "Day by day": the running total against last cycle's, with the day's figures on hover or with
    the arrow keys.
  - "Last 6 cycles": a bar per cycle split into one-off and recurring, and a dashed "Usual" line.
    Clicking a bar opens that cycle.
- **By category:** a share bar, then each category with a small six-cycle chart, its amount and the
  change (up, down, "New" or "Same"), six to a page. Clicking one filters the payments below.
- **Payments:** "This cycle" or "All", search by name or category, a category filter, and columns
  Payment, Type, Category, Paid and Amount, newest first. The foot has the pager and "Spent" for
  what is showing. "All" covers the cycles loaded.

### Phones

One compact hero (stepper, total, comparison, one-off and recurring split), then the same tiles one
under another, search, and the payments grouped by day with "Show more payments". The + button adds
a one-off. Nothing scrolls sideways at 375px.

### Empty and loading

- Nothing paid in the cycle: "Nothing spent yet this cycle", and £0.00 in the cards.
- No history at all: one empty tile with "Payments you mark as paid show here" and "One-off payment".
- A skeleton in the page's shape while loading, and the usual error tile with "Try again".

## Data and API

- `Budget.cycleStarts: [Date]` (model only). `startPaydayCycle` adds the payday and any missed before
  it. The first time it also saves the earlier starts as worked out, so they stop moving. No
  migration, and nothing is written to live data until the next payday is started.
- `Budget.payCycles(limit: Int): [PayCycle!]!`, newest first, 36 at most:

  ```graphql
  type PayCycle {
    """
    The payday it started on
    """
    start: Date!
    """
    The day before the next payday; null while it's the current cycle
    """
    end: Date
    """
    The first payment recorded, when history starts part of the way through this cycle
    """
    recordedFrom: Date
    """
    What went out and came in during it, newest first
    """
    payments: [PaidPayment!]!
  }

  type PaidPayment {
    id: ID!
    """
    PAID or OVERPAYMENT
    """
    kind: PaymentRecordKind!
    recurringPaymentId: ID
    name: String!
    category: PaymentCategory!
    type: PaymentType!
    """
    The day it went out
    """
    date: Date!
    """
    Null when it wasn't recorded
    """
    amount: Float
    """
    Worked out from the payment's price today, as what was paid wasn't recorded
    """
    estimated: Boolean!
    """
    How often it repeats; null for a one-off
    """
    frequency: PaymentFrequency
    iconUrl: String
    """
    The account it went out of or came into, when that's known
    """
    account: ID
    """
    Whether that account was kept out of free to spend, when it's been deleted since
    """
    keptOut: Boolean!
    """
    The account it moved money into
    """
    paysInto: ID
  }
  ```

- One query reads the records for the cycles asked for, with a new `{ budget, dates }` index. Payments
  are returned as they are; what counts as spent is decided in the app with the rule every other total
  uses, from the accounts it already has.
- One-offs that leave the balance alone also note their account from now on, so a kept-out one is known.
- App: a `Spending` query, read again each time the page opens and after a one-off is added, paid,
  changed or undone. `fakeApi.ts` gains `payCycles`, and `mockClient.ts` a `spending` scenario with the
  design's figures.

## Stages

1. **Keep cycle starts** (API): `cycleStarts` on the budget, saved by
   `startPaydayCycle`, with earlier ones worked out in `utils/payday`. One-offs note their account.
2. **Return pay cycles** (API): types, resolver, index, amounts for older records, tests.
3. **Data in the app** (app): schema export and codegen, the query, fake API and `spending` scenario,
   and `spendingModel.ts` with every total, comparison and average, tested.
4. **Page and key figures** (app): route, sidebar, More menu, tour step, header stepper, cards, phone
   hero, loading, error and empty states.
5. **Charts and categories** (app): both charts, the "Not counted" line and By category.
6. **Payments list** (app): desktop table and phone list, search, filters, totals.

## Acceptance criteria

- **AC1** Spending is in the sidebar after Recurring, first under More on phones, and in the tour.
- **AC2** It opens on the current cycle. Stepping back changes the cards, charts, categories and list
  together, and the stepper stops at the first and current cycles.
- **AC3** Spent equals one-off plus recurring, and equals the categories added up.
- **AC4** Savings, money in, moves between counted accounts and kept-out payments are in no total, and
  the "Not counted" line gives their amounts.
- **AC5** An unfinished cycle is compared with the same number of days of the last one, a finished one
  with the whole of the one before, and nothing with the part cycle history starts in.
- **AC6** Yearly payments are in Spent and named on the Recurring card, and not in the usual cycle.
- **AC7** A payment counts in the cycle of the day it went out, including dates moved off weekends and
  bank holidays, early payments and records covering several dates.
- **AC8** One-offs cleared from the Dashboard at payday still show here with their amount.
- **AC9** Older records without an amount follow the three steps above, with "About" or "Not recorded".
- **AC10** Starting a payday keeps the cycle start and any missed paydays. A repeat or refused payday
  adds nothing.
- **AC11** Adding, paying, editing or undoing a payment shows the next time the page is seen, without
  a reload.
- **AC12** "Last 6 cycles" opens the cycle clicked, and a category filters the list and moves to it.
- **AC13** Search, category and "All" work together, and the foot's total matches the payments showing.
- **AC14** Signed out, or for someone else's budget, `payCycles` is refused. A bad limit is refused.
- **AC15** Everything works by keyboard, both charts have their figures as text for screen readers, and
  nothing scrolls sideways at 375, 1024, 1440 or 1920px in either theme.

## QA notes

- A payday today and not started yet; a payday moved by hand; a weekly payday; a schedule changed
  mid-cycle; no payday saved.
- No payments; only money in; only savings; a first cycle with nothing before it; last cycle at £0.
- A paid payment since deleted, renamed or moved to another category or account; a deleted account.
- A debt's last payment smaller than usual, and overpayments.
- Long names at 375px, amounts over £10,000, and all 18 categories at once.

## Real app check

Yes: this adds an API field, and works out money and dates. Run on a made-up budget in the in-memory
database, moving the clock.

Budget made 1 January 2027, paid on the last working day. Rent £600 monthly on the 4th, car insurance
£95 yearly on 10 February, £50 monthly into savings on the 5th. Start the paydays on 29 January and
26 February, paying everything due. One-offs: Tesco £60 on 1 February, refund £18 in on 12 February,
cinema £24 on 20 February, Tesco £70 on 1 March. Then look on 5 March:

| Figure                       | Expected                                                      |
| ---------------------------- | ------------------------------------------------------------- |
| Spent so far (from 26 Feb)   | £670.00, £10.00 more than last cycle at this point            |
| One-off                      | £70.00, £10.00 more                                           |
| Recurring                    | £600.00                                                       |
| Usual cycle                  | £684.00, 98% of it spent, 26 days left                        |
| Not counted                  | £50.00 into savings                                           |
| Last cycle (29 Jan – 25 Feb) | £779.00: one-off £84.00, recurring £695.00 with £95.00 yearly |
| Last cycle, not counted      | £50.00 into savings, £18.00 money in                          |

Refused: `payCycles` signed out, another account's budget, and a limit of 0. Starting the same payday
twice must not add a second cycle.

## Screenshots

| Shot                        | Route       | Mock scenario | Viewport  | Theme | Steps                  |
| --------------------------- | ----------- | ------------- | --------- | ----- | ---------------------- |
| spending-desktop            | `/spending` | `spending`    | 1920x1080 | dark  |                        |
| spending-desktop-light      | `/spending` | `spending`    | 1920x1080 | light |                        |
| spending-cycles-desktop     | `/spending` | `spending`    | 1920x1080 | dark  | click "Last 6 cycles"  |
| spending-last-cycle-desktop | `/spending` | `spending`    | desktop   | dark  | click "Previous cycle" |
| spending-payments-desktop   | `/spending` | `spending`    | desktop   | dark  | click a category       |
| spending-empty-desktop      | `/spending` | `empty`       | desktop   | dark  |                        |
| spending-mobile             | `/spending` | `spending`    | mobile    | dark  |                        |
| spending-payments-mobile    | `/spending` | `spending`    | mobile    | dark  | scroll to the payments |

## Open questions

None left.

## Decisions

- 2027-01-01: Craig approved design version 2 and building it with `/feature`.
- 2027-01-01: Craig agreed to keep all payment history, with no expiry.
- 2027-01-01: Craig approved this spec as written, with yearly payments left out of the usual cycle.
- 2027-01-01: The pull request also carries a small display fix from the review of PR 87: payments from a
  kept-out account are grey on the dashboard's cycle bar, whose key says "Not in totals".
- 2027-01-01: Small choices made while building, to match the other pages: the "This cycle" and "All"
  tabs sit beside the Payments title, the table has the usual pager with rows per page, and phones have
  the category chips under the search, as on Recurring. "89% of it spent" in the design's figures
  rather than 95%, as the percentage leaves the yearly payment out.
- 2027-01-01: From the first round of checks: a payday moved earlier, or moved for a bank holiday when
  the holidays can't be loaded, no longer starts a second cycle on its usual date. Deleting an account
  kept out of free to spend marks its past payments (`keptOut`), so they don't turn into spending.
- 2027-01-01: Craig agreed to show each category once in the payments table, as the Dashboard does: in
  its own column, with the line under the name kept for what the columns don't say. The line has the
  category on phones and below 1200px, where that column is dropped.
