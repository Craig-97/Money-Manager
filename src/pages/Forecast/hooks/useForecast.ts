import { useState } from 'react';
import { Budget } from '~/hooks/useBudget';
import { usePayCycle } from '~/hooks/usePayCycle';
import { useTablePaging } from '~/hooks/useTablePaging';
import { roundPence } from '~/lib/format';
import { cyclesPerMonth } from '~/lib/payday';
import { forFreeToSpend, summarise, toPayments } from '~/lib/payments';
import { SpendingCycle, usualMonth } from '~/lib/spending';
import {
  defaultSpend,
  forecastMonths,
  project,
  SpendChoice,
  spendLimit,
  TABLE_MONTHS,
  usualText
} from '../forecastModel';

const ROWS_PER_PAGE = [6, 12, 24];
// How many months a phone lists before "Show more months", and how many more each time
const PHONE_ROWS = 6;

// The month table's title, which turning its page brings back into view
export const MONTHS_TITLE_ID = 'months-title';

/*
 * The forecast from the budget: today's figures and where they're heading at a monthly spend. That
 * starts from the usual one, worked out from the pay cycles; null when they couldn't be read.
 */
export const useForecast = (budget: Budget, cycles: readonly SpendingCycle[] | null) => {
  const { today, cycle, schedule, holidays } = usePayCycle(budget.payday);
  // Only what changes the bank balance: not moves within it, nor payments from accounts kept out
  const payments = forFreeToSpend(toPayments(budget, { today, holidays }));
  const income = budget.monthlyIncome;
  const summary = summarise({
    payments,
    bankBalance: budget.bankBalance,
    monthlyIncome: income,
    cycle,
    today
  });
  const recurring = summary.monthlyRecurring;
  const usual = cycles && usualMonth(cycles, { perMonth: cyclesPerMonth(schedule.frequency) });

  // An amount typed or slid to, or one of the choices, which then follows its figure
  const [picked, setPicked] = useState<number | SpendChoice | null>(null);
  const [afterPayday, setAfterPayday] = useState(false);
  const [phoneRows, setPhoneRows] = useState(PHONE_ROWS);

  const choices: { value: SpendChoice; label: string; amount: number }[] = [
    ...(usual
      ? [{ value: 'usual' as const, label: 'Usual', amount: Math.round(usual.amount) }]
      : []),
    { value: 'recurring', label: 'Recurring only', amount: Math.max(0, Math.round(recurring)) },
    { value: 'income', label: 'All my pay', amount: Math.round(income) }
  ];
  const wanted = picked ?? 'usual';
  const chosen = choices.find(({ value, amount }) => value === wanted || amount === wanted);
  // Spending more than comes in is allowed, to see how quickly the balance runs down
  const spend = typeof wanted === 'number' ? wanted : (chosen?.amount ?? defaultSpend(recurring));

  const months = forecastMonths({ today, cycle, payday: schedule, holidays, payments });
  const projection = project(months, { start: summary.freeToSpend, income, spend, recurring });
  const rows = months.slice(0, TABLE_MONTHS).map((month, index) => {
    const before = projection.atSpend[index];
    return {
      ...month,
      // The one before the next payday, which is what's free to spend now
      isNow: !index,
      balance: roundPence(before + (afterPayday ? income : 0)),
      // On the month before, which the first has none of
      change: index ? roundPence(before - projection.atSpend[index - 1]) : null
    };
  });
  const table = useTablePaging(rows, { sizes: ROWS_PER_PAGE, headingId: MONTHS_TITLE_ID });

  return {
    today,
    cycle,
    bankBalance: budget.bankBalance,
    summary,
    income,
    usualNote: usualText(usual, { isRead: !!cycles }),
    spend,
    spendMax: spendLimit({ income, recurring, spend }),
    choices,
    // The choice that's showing, when it's one of them
    choice: chosen?.value ?? null,
    // A new spend goes back to the first page of the table
    setSpend: (next: number | SpendChoice) => {
      setPicked(next);
      table.reset();
    },
    months,
    projection,
    afterPayday,
    // Before or after payday goes back to the first page of the table too
    setAfterPayday: (after: boolean) => {
      setAfterPayday(after);
      table.reset();
    },
    // The desktop table's page of months
    table,
    // The phone's list, as far as it's showing
    phoneMonths: rows.slice(0, phoneRows),
    showMore: phoneRows < rows.length ? () => setPhoneRows(phoneRows + PHONE_ROWS) : null
  };
};

export type Forecast = ReturnType<typeof useForecast>;
export type MonthRow = Forecast['phoneMonths'][number];
