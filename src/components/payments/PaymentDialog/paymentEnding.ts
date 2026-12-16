import {
  fromTimingChoice,
  RATE_ENDS_USUAL_DAYS,
  TimingChoice,
  toRateEndsChoice
} from '~/lib/payments';
import { Ends, PaymentFormValues } from './paymentFormValues';

/*
 * The recurring fields once the rules apply: yearly payments renew with each payment, so for them
 * Renews is Keeps going, and their renewal reminder counts back from each payment. A debt ends when
 * it's paid off, so it keeps going with no renewal.
 */
export const recurringEnding = (values: PaymentFormValues) => {
  const yearly = values.frequency === 'ANNUALLY';
  if (values.tracked) return { yearly, ends: 'keep' as Ends, reminds: false };
  const ends: Ends = yearly && values.ends === 'renew' ? 'keep' : values.ends;
  return { yearly, ends, reminds: ends === 'renew' || (ends === 'keep' && yearly) };
};

/*
 * The choice for the reminder before it renews, or for a debt before its rate ends, which is
 * 3 months before unless chosen. 3 months is only for a rate end, so a payment that isn't a debt
 * goes back to the usual timing.
 */
export const reminderChoice = (values: PaymentFormValues): TimingChoice => {
  if (values.tracked) return toRateEndsChoice(values.reminder);
  return values.reminder === `${RATE_ENDS_USUAL_DAYS}` ? 'usual' : values.reminder;
};

/* A recurring payment's ending and reminders as the API takes them */
export const endingFields = (values: PaymentFormValues) => {
  const { ends } = recurringEnding(values);
  // Without a rate end a debt has nothing to remind about
  const choice = values.tracked && !values.rateEnds ? 'usual' : reminderChoice(values);
  return {
    lastPaymentDate: ends === 'stop' ? values.end : null,
    renewalDate: ends === 'renew' ? values.renewal : null,
    dueReminder: fromTimingChoice(values.dueReminder),
    renewalReminder: fromTimingChoice(choice)
  };
};

export const sameEnding = (a: PaymentFormValues, b: PaymentFormValues) =>
  JSON.stringify(endingFields(a)) === JSON.stringify(endingFields(b));
