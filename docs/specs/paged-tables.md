# Paged desktop tables

Status: Built
Branch: `feature/paged-tables` (app) · no API changes

## Why

On desktop the payment and debt tables grow without limit, so a long list means scrolling past
dozens of rows to reach the footer's total and everything under the table. Paging keeps each table
a predictable height, with one compact pager that looks and works the same on every table.

## Scope

In:

- One shared `TablePager` in the footer row of the desktop tables: Dashboard (Upcoming, Recurring,
  One-off), Recurring, Debts and Forecast (replacing its "Rows per page" footer).
- Page-aware select all on the Dashboard and Recurring tables (option A).
- Forecast's phone list shows all 24 months with no pager.
- A mock scenario with long lists, so paging can be seen and tested.

Out (not this time):

- Phone lists: they keep scrolling, with no pager.
- The Recurring "By category" legend keeps its own lighter `Pager variant="legend"`.
- Dialogs that page by year (`PaymentsDialog`, `BalanceChangesDialog`).

## How it works

Design reference: the "B · Paged payment tables" page of the Money Manager directions canvas
(boards N-Paging-Footer, N-Paging-Dashboard, N-Paging-Forecast, N-Paging-Forecast-Mobile and
N-Paging-Debts).

**The pager.** In the table's footer row, on the left, where the count label sits today:

`‹ ›  1–10 of 34 recurring  10 ⌄`

- ‹ and › are 36px round outline buttons (the `IconButton` outline look at a smaller size), named
  "Previous payments" / "Next payments" ("months", "debts" on those tables), disabled at the ends.
- The range names what it counts, read politely to screen readers as it changes:
  - Dashboard: "before payday" (Upcoming, no payday date), "recurring", "one-off"
  - Recurring: "before payday" (This cycle), "renewing" (Renewals), "recurring" (All)
  - Forecast: "months" · Debts: "debts"
- Then a 36px pill select for rows per page, showing just the number, named "Rows per page, 10",
  its menu opening upward. Sizes: 10 / 25 / 50 for payments and debts, 6 / 12 / 24 for Forecast.
  No "Rows per page" text, no divider.
- The footer's total stays on the right and still totals every listed row, not just the page.
- With everything fitting on one page at the smallest size (10 or fewer payments or debts) there
  is no pager: the footer reads as it does today.
- Turning the page scrolls the table's title back into view when it has scrolled above the
  window, smoothly unless reduced motion is on. A new rows-per-page goes back to page 1.

**When it resets.** A new tab, search or category goes back to page 1 and clears ticks (as ticks
clear today). A new sort goes back to page 1 and keeps ticks. On Forecast a new spend or timing
goes back to page 1.

**Select all (Dashboard and Recurring), when the table pages:**

- The header box ticks or unticks the current page. With some of the page ticked it shows mixed.
- Once a whole page is ticked, the bulk bar offers "Select all 34 payments" on the right, before
  Clear. After that the count reads "All 34 selected" and the button becomes "Select this page
  only".
- Ticks on other pages stay ticked, and the bar says so: "3 selected · 2 on other pages", so
  nothing is acted on unseen. Mark as paid and Delete act on every ticked payment.
- Unticking the header box clears this page's ticks, or everything once all are ticked.
- With one page, select all works as today.

**Phone.** The phone lists are unchanged and show everything. Forecast's phone list drops its
pager and shows all 24 months.

## Data and API

None on the API. App only:

- `pageOf` also returns the total, so the pager can hide itself.
- New `useTablePaging` hook (page, rows per page, reset, scroll to the title).
- New `many` mock scenario in `src/dev/mockClient.ts`: enough recurring and one-off payments for
  every Dashboard and Recurring tab to page, and 12 debts.

## Stages

1. **Paging pieces** (app): `pageOf` gains `total`; `useTablePaging` in `src/hooks/`;
   `TablePager` in `src/components/paging/` (not `ui`, which mustn't import `form`) built on `IconButton` and `Select` (a small size for
   each, and `Select` gains a side for its menu); the `many` mock scenario. Unit tests.
2. **Forecast** (app): `useForecast` uses `useTablePaging`; `MonthTable` desktop footer becomes
   `TablePager` with "months"; the compact list shows every month with no pager.
3. **Debts** (app): `useDebts` pages `sorted` (sort resets the page); `DebtsTable` footer shows
   `TablePager` with "debts" when it pages.
4. **Dashboard and Recurring** (app): their hooks page `listed`, resetting as above;
   `DashboardTable` and `RecurringTable` render the page and pass it to `PaymentTableHead`, whose
   select all and `BulkActions` follow option A; footers show `TablePager` when paged.

## Acceptance criteria

- **AC1** With more than 10 rows, the Dashboard, Recurring and Debts tables show 10 rows and a
  footer pager reading "‹ › 1–10 of N <noun> 10 ⌄"; with 10 or fewer, no pager and the footer as
  today.
- **AC2** › and ‹ move a page; ‹ is disabled on the first page and › on the last; the range updates
  ("11–20 of N …").
- **AC3** Choosing 25 or 50 shows that many rows and goes back to page 1; the menu opens upward
  and the trigger is named "Rows per page, 25".
- **AC4** Footer totals and counts cover every listed row, whatever page shows.
- **AC5** A new tab, search or category returns to page 1 and clears ticks; a new sort returns to
  page 1 and keeps ticks.
- **AC6** The header box ticks only the current page; then "Select all N payments" ticks every
  listed payment, the bar reads "All N selected", and "Select this page only" goes back to the
  page.
- **AC7** Ticks on another page stay; the bar shows "· K on other pages"; Mark as paid and Delete
  act on every ticked payment.
- **AC8** Turning the page with the title scrolled out of view brings the title back into view.
- **AC9** Forecast desktop shows "‹ › 1–6 of 24 months 6 ⌄" in place of "Rows per page", with
  6 / 12 / 24; a new spend or timing returns to page 1.
- **AC10** At 375px no pager shows anywhere; Forecast lists all 24 months.
- **AC11** The By category legend's pager is unchanged.

## QA notes

- Deleting or paying the last rows of the last page moves back to the last page that has rows.
- 11 rows: the pager shows, page 2 has one row ("11–11 of 11").
- Keyboard: Tab reaches ‹, › and the select; the select opens with Enter/Space and arrows.
- Light theme and 1024px wide (the narrow desktop layout).
- Tick some rows, sort, and check the ticks and bar count survive.

## Screenshots

| Shot                   | Route      | Mock scenario | Viewport | Theme | Steps                         |
| ---------------------- | ---------- | ------------- | -------- | ----- | ----------------------------- |
| dashboard-paged        | /dashboard | many          | desktop  | dark  | full page                     |
| dashboard-select-all   | /dashboard | many          | desktop  | dark  | tick the header box           |
| recurring-paged        | /recurring | many          | desktop  | dark  | full page                     |
| recurring-page-2-light | /recurring | many          | desktop  | light | click Next payments           |
| recurring-rows-menu    | /recurring | many          | desktop  | dark  | open the rows-per-page select |
| debts-paged            | /debts     | many          | desktop  | dark  | full page                     |
| debts-unpaged          | /debts     | debts         | desktop  | dark  | full page                     |
| forecast-paged         | /forecast  | (default)     | desktop  | dark  | full page                     |
| forecast-mobile        | /forecast  | (default)     | mobile   | dark  | full page                     |
| dashboard-mobile       | /dashboard | many          | mobile   | dark  | full page                     |

## Open questions

None.

## Decisions

- 2026-12-17: Pager design, sizes, select all (option A), reset rules, phone scrolling and the
  legend left as is were settled on the design canvas with the user.
- 2026-12-17: The user skipped the spec approval checkpoint for this run.
- 2026-12-17: The Upcoming range drops the payday date ("1–10 of 34 before payday"). When there's
  no pager the footer label stays as today, date included (my call: the user asked to drop the
  date from the pager row; flag at the PR checkpoint).
- 2026-12-17: The user asked for Forecast's month rows to match the other tables: no line
  between rows, 66px rounded rows 2px apart, one line under the headings, and the same footer
  spacing.
