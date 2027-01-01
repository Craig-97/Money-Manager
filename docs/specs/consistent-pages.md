# Consistent money pages

Status: Approved
Branch: `claude/project-thread-tte1yu` (app only, one pull request per page)

## Why

Recurring, Accounts, Debts and Forecast each have their own kind of top, charts and switches, so they
look and behave differently from each other and from the new Spending page. Forecast also reads too
high, because it leaves out quarterly and yearly payments.

The approved designs are the second versions, seen on 1 January 2027: `index.html` and the
screenshots in `/mnt/project-files/design-review/` (made-up figures).

## Scope

In:

- The same opening on all four pages: four compact cards with the purple one first, or one purple
  card on a phone. Then what the page is for, then any plans or charts about it.
- Spending's figure card, line chart, category icons and tile styles become shared components.
- Forecast counts quarterly and yearly payments, and starts from what you usually spend.

Out (not this time):

- Dashboard and Spending, which keep their layouts.
- The smaller tidy-ups to Notes and Reminders.
- Any change to the API, or to how balances, payoff plans and free to spend are worked out.

## How it works

### Every page

- The title matches the sidebar, with no line under it: "Recurring payments" becomes "Recurring".
- Gaps, title sizes and tiles match Spending. On a phone, headings sit inside their tiles.
- A switch sits in the tile it changes. One that changes the whole page sits in the header.
- Charts have an axis, and give the figures on hover or with the arrow keys.

### Recurring

- **Cards:** "Monthly recurring" (number of payments, and the share of your pay), "Still to pay before
  payday", "Biggest month ahead" (the calendar month in the next 12 with the most going out, and the
  quarterly or yearly payments in it) and "Quarterly and yearly" (a year's total, and the next one).
- **Coming up:** "Next 7 days" with its total, beside "Renewals". Up to five of each, or three on a
  phone, soonest first. A renewal that has gone by still comes first. Clicking one opens the payment,
  as now. "View all before payday" and "View all renewals" go to those tabs in the table.
- **By category:** as now, with Spending's icons. Clicking a category filters the payments and moves to
  them; clicking it again clears it.
- **Payments:** the table is unchanged.
- **Phones:** the card that opens Debts stays, under Coming up. It isn't in the drawing, but it's the
  quickest way to Debts from here.

### Accounts

- **Cards, Balances:** "Everything you have" (after debts), "Spending", "Savings" and "Counted in free
  to spend" (the Bank balance on the dashboard).
- **Cards, Before payday:** "Left at payday" (with the days to go), "Balance now", "Goes out" and "On
  payday".
- **Lists:** Spending, Savings and Owed stay separate, laid out as they are now. "Spending" and
  "Savings" no longer repeat under each name, interest sits beside the rate, and an account that will
  go below £0 says "Goes below £0 on Sun 10 Jan" under its name.
- **Before payday:** its lists stay as they are, and each account still opens to its payments. Money
  moving between accounts on payday shows inside each account instead of in a tile of its own.
- The Balances and Before payday switch stays in the header, or at the top on a phone. It still only
  shows with two or more spending accounts.

### Debts

- **Cards:** "Left to pay" (paid off so far, with a bar, and what's been paid off since payday), "Debt-free"
  (as you are now), "Each month" (and how much of it is interest) and "Due before payday" (the total,
  and the next one).
- **Your debts** comes straight after the cards, with the same columns, sorting and menu as now.
- **Payoff plan** sits below, always showing: the chart of what's left each month, this plan against as
  you are now, and the order the debts are cleared with their dates.
- **Pay it off sooner** sits beside it: "Highest rate", "Smallest first" or "Keep as is" in place of
  Avalanche and Snowball, extra each month, what that does, and the same button to apply it.

### Forecast

- **Cards:** "In 12 months", "Free to spend now", "Payday balance" and "Left over each month".
- **Your balance:** 12 or 24 months, against "Recurring only", with a dot where a quarterly or yearly
  payment comes off.
- **Quarterly and yearly payments** come off in the cycle they're due, with their usual rules for
  weekends, endings and accounts kept out of free to spend. Ones due before this payday are already in
  free to spend, so they aren't taken off twice. Yearly money in is added.
- **Monthly spend:** type it, slide it, or choose "Usual", "Recurring only" or "All my pay".
  - "Usual" is what usually leaves free to spend: Spending's usual cycle, plus money moved into savings
    that don't count, less money in, over the same cycles. Without the savings the forecast would be
    too high. A line under the field says what it's made of.
  - The page starts on "Usual". Until there's a full finished cycle, or if past payments can't be read,
    it starts from today's figure (recurring rounded up to the next £500) and "Usual" is left out.
  - When pay isn't monthly, a cycle's figure is scaled to a month.
- **The first month** is the one the next payday is in, as free to spend now runs up to that payday. Before,
  the days between payday and the end of the month counted one month's money too many.
- **Month by month:** Month, Payday, Quarterly and yearly, Change in pounds, and Balance. Before or After
  payday stays. On a phone, six months show at a time, with "Show more months".

## Data and API

No API changes. Forecast reads the `Spending` query, which goes live with the Spending page. The mock app
gains a `design` scenario with several accounts, debts, renewals and quarterly payments.

## Stages

Each stage is its own pull request, in this order. Stage 1 waits for the Spending page and the three
fixes to merge.

1. **Shared pieces and Recurring** (app): move the cards, category list and tile styles out of
   `pages/Spending`, then Recurring.
2. **Accounts** (app).
3. **Debts** (app): share Spending's line chart first, as this is the first page to need it.
4. **Forecast** (app): `forecastModel.ts` first with its tests, then the page.

Each stage removes the components it replaces, and updates the page's loading skeleton and the tour
where it names something that moved.

## Acceptance criteria

- **AC1** All four pages open with four cards at 1920px, purple first, the same height as Spending's, and
  with one purple card at 375px.
- **AC2** Spending looks and works exactly as before once its pieces are shared.
- **AC3** Recurring: the cards' totals match the table, Dashboard and the payments they name.
- **AC4** Recurring: Next 7 days lists every date due from today to six days ahead, with the right total.
- **AC5** Recurring: clicking something coming up opens it, both links go to the right tab, and a category
  filters the list and clears again.
- **AC6** Accounts: separate Spending, Savings and Owed lists, with every action they have today.
- **AC7** Accounts: an account that will go below £0 says so in Balances, and its date matches Before payday.
- **AC8** Accounts: the switch shows only with two or more spending accounts.
- **AC9** Debts: the debts come before the payoff plan on desktop and phones.
- **AC10** Debts: the plan's figures, order and Apply button give the same results as now.
- **AC11** Forecast: each quarterly and yearly payment comes off once, in the right month, in the chart,
  table and cards alike.
- **AC12** Forecast: "Usual" follows the rule above, and the page still works when it isn't known.
- **AC13** Empty, loading and error states work on all four pages.
- **AC14** Everything works by keyboard, charts have their figures as text, and nothing scrolls sideways at
  375, 1024, 1440 or 1920px in either theme.

## QA notes

- No payments, accounts only, one debt, one renewal, nothing due this week, and no payday saved.
- A yearly payment due on payday itself, one that stops before its next date, and one from a kept-out account.
- A debt that never clears at its payment; everything you have below £0; an account already below £0.
- Long names at 375px and amounts over £100,000.

## Real app check

Yes for stage 4, because it changes how money is worked out. The other stages show figures the app already
has, so mock mode and tests cover them.

Budget made 1 January 2027 with £1,000 in the bank, £2,500 pay on the last working day, rent £600 monthly on
the 4th, £50 monthly into savings on the 5th and car insurance £95 yearly on 10 February:

| Figure                       | Expected                                |
| ---------------------------- | --------------------------------------- |
| Free to spend now            | £350.00                                 |
| Starting monthly spend       | £1,000 (no full cycle yet)              |
| Left over each month         | +£1,500.00                              |
| February 2027, before payday | £1,755.00, with car insurance £95.00    |
| In 12 months (January 2028)  | £18,255.00                              |
| December 2028, before payday | £34,660.00 (two car insurance payments) |

Then carry on to 5 March with the Spending page's check. "Usual" should be £716: a £684 usual cycle, plus £50
into savings, less the £18 refund.

## Screenshots

| Shot                    | Route        | Mock scenario | Viewport  | Theme | Steps                 |
| ----------------------- | ------------ | ------------- | --------- | ----- | --------------------- |
| recurring-desktop       | `/recurring` | `design`      | 1920x1080 | dark  |                       |
| recurring-mobile        | `/recurring` | `design`      | mobile    | dark  |                       |
| accounts-desktop        | `/accounts`  | `design`      | 1920x1080 | dark  |                       |
| accounts-before-desktop | `/accounts`  | `design`      | 1920x1080 | dark  | click "Before payday" |
| accounts-mobile         | `/accounts`  | `design`      | mobile    | dark  |                       |
| debts-desktop           | `/debts`     | `design`      | 1920x1080 | dark  |                       |
| debts-mobile            | `/debts`     | `design`      | mobile    | dark  |                       |
| forecast-desktop        | `/forecast`  | `design`      | 1920x1080 | dark  |                       |
| forecast-mobile         | `/forecast`  | `design`      | mobile    | dark  |                       |

Each page also has one light shot at 1920x1080.

## Open questions

None left.

## Decisions

- 2027-01-01: Craig liked the second versions and said to build all four.
- 2027-01-01: Craig approved this spec as written.
- 2027-01-01: Accounts stays as separate lists, Debts puts the debts before the plan, and Recurring keeps
  its quick view of what's coming up.
- 2027-01-01, while building Recurring: Biggest month ahead runs from what's left of this month to the same
  month next year, so a yearly payment that has just gone out still shows. Next year's is left out while
  at least half of its quarterly and yearly money is still to come this month. Next 7 days leaves out overdue
  payments, which lead the table. Picking a category also clears the search and goes back to the All tab,
  so its payments always show. A yearly payment that has gone by unpaid now says "Overdue" wherever its
  renewal shows, where it used to say "Today".
