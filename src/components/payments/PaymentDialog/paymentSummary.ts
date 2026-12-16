import { NonWorkingDay } from '~/graphql/generated';
import { addDays, formatShortDate, formatShortDay, parseIsoDate } from '~/lib/dates';
import { parseMoney } from '~/lib/format';
import {
  DateMove,
  daysBeforeText,
  fromTimingChoice,
  goesOutOn,
  movedHow,
  nextOccurrence,
  nonWorkingReason,
  reminderDays,
  ReminderSettings,
  scheduleText,
  TimingChoice
} from '~/lib/payments';
import { paidOffRow, parseApr } from './debtFields';
import { recurringEnding } from './paymentEnding';
import { PaymentFormValues } from './paymentFormValues';

export interface SummaryRow {
  label: string;
  value: string;
}

/*
 * A recurring payment's schedule as short rows: Repeats, Next due, then Renews or Last payment,
 * and the reminder. A message instead while there's nothing to show yet.
 */
export const scheduleSummary = (
  values: PaymentFormValues,
  {
    today,
    settings,
    move,
    renewalPassed = false
  }: { today: Date; settings: ReminderSettings; move?: DateMove; renewalPassed?: boolean }
): { rows: SummaryRow[]; message?: string } => {
  const first = parseIsoDate(values.first);
  const { yearly, ends, reminds } = recurringEnding(values);
  const reminder = reminderDays(fromTimingChoice(values.reminder), settings.renewalDays);
  const end = ends === 'stop' ? parseIsoDate(values.end) : undefined;
  if (!first) return { rows: [], message: 'Choose a first payment date to see the schedule' };
  if (ends === 'stop' && !end) return { rows: [], message: 'Choose a last payment date' };
  if (end && end < first) {
    return { rows: [], message: 'The last payment must be on or after the first' };
  }

  const next = nextOccurrence(
    { firstPaymentDate: first, frequency: values.frequency, move },
    today
  );
  const noneLeft = !next || (!!end && end < next);
  const rows: SummaryRow[] = [
    { label: 'Repeats', value: scheduleText(first, { frequency: values.frequency }) },
    {
      label: 'Next due',
      value: noneLeft
        ? 'No payments left'
        : next.getTime() === today.getTime()
          ? 'Today'
          : formatShortDate(next, today)
    }
  ];
  const renewal = parseIsoDate(values.renewal);
  if (ends === 'renew' && renewal && !renewalPassed) {
    rows.push({ label: 'Renews', value: formatShortDay(renewal, { withYear: true }) });
  }
  if (end) {
    rows.push({
      label: 'Last payment',
      value: formatShortDay(end, { withYear: true }) + (noneLeft ? '' : ' · then stops')
    });
  }
  // A yearly payment renews with each payment, so its reminder counts back from the next one
  const renewsOn = yearly ? next : ends === 'renew' ? renewal : undefined;
  if (reminds && renewsOn && !renewalPassed) {
    rows.push({
      label: 'Reminder',
      value:
        reminder === null
          ? 'Off'
          : `${formatShortDate(addDays(renewsOn, -reminder), today)} · ${daysBeforeText(reminder).toLowerCase()}`
    });
  }
  return { rows };
};

/* A debt's summary also says when it'd be paid off */
export const withPaidOff = (
  summary: ReturnType<typeof scheduleSummary>,
  { values, today }: { values: PaymentFormValues; today: Date }
) =>
  values.tracked && !summary.message
    ? {
        rows: [
          ...summary.rows,
          paidOffRow(
            {
              balance: parseMoney(values.balance),
              apr: parseApr(values.apr),
              amount: parseMoney(values.amount),
              frequency: values.frequency
            },
            today
          )
        ]
      }
    : summary;

/*
 * The line under the Ends choice, only when it says something the choice doesn't: a yearly payment
 * that keeps going renews with each payment
 */
export const endsHint = (values: PaymentFormValues, today: Date) => {
  const { yearly, ends } = recurringEnding(values);
  if (!yearly || ends !== 'keep') return null;
  const first = parseIsoDate(values.first);
  const next =
    first && nextOccurrence({ firstPaymentDate: first, frequency: values.frequency }, today);
  return next
    ? `Renews with each payment · next on ${formatShortDay(next, { withYear: true })}`
    : null;
};

/* The schedule summary as one line: "Next due Sat 24 Oct · renews 24 Oct 2027". Repeats is in its
   own field and the reminder is under More options, so they're left out. */
export const summaryLine = (summary: { rows: SummaryRow[]; message?: string }) =>
  summary.message ??
  summary.rows
    .filter(row => row.label !== 'Repeats' && row.label !== 'Reminder')
    .map((row, index) => {
      if (row.value === 'No payments left') return row.value;
      // Mid-sentence, so lower case, except a date: "paid off about May 2028", "renews Sat 24 Oct"
      const value =
        /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(
          row.value
        )
          ? row.value
          : row.value[0].toLowerCase() + row.value.slice(1);
      // A row that says it all has no label
      if (!row.label) return value;
      return `${index === 0 ? row.label : row.label.toLowerCase()} ${value}`;
    })
    .join(' · ');

/* A reminder's timing in the More options line: "remind 1 day before", "no reminder" */
export const reminderText = (choice: TimingChoice, usual: number) => {
  const days = reminderDays(fromTimingChoice(choice), usual);
  return days === null ? 'no reminder' : `remind ${daysBeforeText(days).toLowerCase()}`;
};

// What More options' line says for a payment with its own choice for weekends and bank holidays
export const NON_WORKING_DAY_SUMMARY: Record<NonWorkingDay, string> = {
  NEXT: 'weekends move to the next working day',
  BEFORE: 'weekends move to the working day before',
  ON_DAY: 'goes out at weekends'
};

// Far enough ahead to find a weekend for any schedule but a yearly one that keeps missing them
const LOOK_AHEAD = 24;

/*
 * Under the weekends field: what the next date on a weekend or bank holiday does with the choice,
 * "Sat 24 Oct is a Saturday, so it goes out the next working day, Mon 26 Oct."
 */
export const nonWorkingDayHint = (
  values: PaymentFormValues,
  { today, move }: { today: Date; move: DateMove }
) => {
  const first = parseIsoDate(values.first);
  if (!first) return 'Choose a first payment date to see which dates move';
  const { ends } = recurringEnding(values);
  const end = ends === 'stop' ? parseIsoDate(values.end) : null;
  const schedule = { firstPaymentDate: first, frequency: values.frequency, lastPaymentDate: end };
  let date = nextOccurrence(schedule, today);
  for (let i = 0; date && i < LOOK_AHEAD; i++) {
    if (goesOutOn(date, { ...move, rule: 'NEXT' }).getTime() !== date.getTime()) {
      const reason = `${formatShortDate(date, today)} is ${nonWorkingReason(date, move.holidays)}`;
      return move.rule === 'ON_DAY'
        ? `${reason}. It still goes out that day.`
        : `${reason}, so it goes out ${movedHow(move.rule)}, ${formatShortDate(goesOutOn(date, move), today)}.`;
    }
    date = nextOccurrence(schedule, addDays(date, 1));
  }
  return 'None of its next dates fall on a weekend or bank holiday.';
};
