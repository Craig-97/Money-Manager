import { InterestFrequency } from '~/graphql/generated';
import {
  estimatedPending,
  FREQUENCY_NAMES,
  interestPerPayment,
  nextInterestPayment,
  nextMonthlyInterest
} from '~/lib/accounts';
import { addDays, formatShortDate, parseIsoDate, toIsoDate } from '~/lib/dates';
import { formatMoney, formatMoneyInput, parseMoney } from '~/lib/format';
import {
  AmountInput,
  DatePicker,
  FieldError,
  FieldHint,
  Label,
  Select,
  TextInput
} from '../../form';
import { InterestDraft, InterestDraftErrors } from '../accountDraft';

// A select can't hold an empty value, so not said yet has one of its own
const NOT_SET = 'NOT_SET';
type FrequencyChoice = InterestFrequency | typeof NOT_SET;

const OPTIONS: { value: FrequencyChoice; label: string }[] = [
  { value: NOT_SET, label: 'Not set' },
  ...(Object.keys(FREQUENCY_NAMES) as InterestFrequency[]).map(value => ({
    value,
    label: FREQUENCY_NAMES[value]
  }))
];

// After the first payment, which is what's pending plus the days to it, a whole one each time
const EACH: Record<Exclude<InterestFrequency, 'MATURITY'>, string> = {
  MONTHLY: 'each month',
  QUARTERLY: 'every 3 months',
  YEARLY: 'each year'
};

interface InterestFieldsProps {
  draft: InterestDraft;
  set: (fields: Partial<InterestDraft>) => void;
  errors: InterestDraftErrors;
  // What the estimate is worked out on
  balance: number | null;
  today: Date;
  // What the app has built up so far, for an account already counting it: a blank Pending
  // interest keeps it. Without it a blank one is estimated from the last payment.
  builtUp?: number | null;
}

// The one sentence wherever interest is set up
const HOW_IT_WORKS =
  'Worked out on each day’s balance and added on the day it’s paid. If your bank pays a different amount, update the balance.';

const PENDING_HINT =
  'What your bank shows as earned but not paid yet. Left blank, the app works it out.';

/*
 * A savings account's interest: its rate (AER), how often it's paid, then the day of the month or
 * the next date. Three across on desktop; on a phone the day or date goes under the other two.
 * Once it's said when it's paid, what's pending so far, on its own row. With those, what the next
 * payment should be: what's pending, then each day's interest up to it, as the app will add it.
 */
export const InterestFields = ({
  draft,
  set,
  errors,
  balance,
  today,
  builtUp = null
}: InterestFieldsProps) => {
  const frequency = draft.frequency || null;
  const rate = Number(draft.rate.replace(/[%\s]/g, ''));
  const day = Number(draft.day.trim());
  const next =
    frequency === 'MONTHLY'
      ? Number.isInteger(day) && day >= 1 && day <= 31
        ? nextMonthlyInterest(day, today)
        : null
      : parseIsoDate(draft.nextDate);
  // What a blank Pending interest stands for
  const worked =
    builtUp ??
    (frequency && next && Number.isFinite(rate) && balance !== null
      ? estimatedPending(
          {
            balance,
            interest: { rate, frequency, nextDate: next, day: frequency === 'MONTHLY' ? day : null }
          },
          today
        )
      : null);
  const pending = draft.pending.trim() ? parseMoney(draft.pending) : (worked ?? 0);
  const estimateText = () => {
    if (!frequency || !draft.rate.trim() || !Number.isFinite(rate)) return null;
    if (balance === null || !next || pending === null) return null;
    // Counted from today, from what's pending
    const interest = { rate, frequency, nextDate: next, accrued: pending, accruedTo: today };
    const first = `About ${formatMoney(nextInterestPayment({ balance, interest })!)} on ${formatShortDate(next, today)}`;
    if (frequency === 'MATURITY') return `${first}, when it matures.`;
    return `${first}, then about ${formatMoney(interestPerPayment(balance, { rate, frequency }))} ${EACH[frequency]}.`;
  };
  const estimate = estimateText();
  const whenField =
    frequency === 'MONTHLY' ? (
      <div>
        <Label tone="muted" htmlFor="account-interest-day">
          Day of the month
        </Label>
        <TextInput
          id="account-interest-day"
          inputMode="numeric"
          value={draft.day}
          onChange={event => set({ day: event.target.value })}
          placeholder="e.g. 3"
          autoComplete="off"
          className="font-extrabold"
          invalid={!!errors.day}
          aria-describedby={errors.day ? 'account-interest-day-error' : undefined}
        />
        {errors.day ? <FieldError id="account-interest-day-error">{errors.day}</FieldError> : null}
      </div>
    ) : frequency ? (
      <div>
        <Label tone="muted" htmlFor="account-interest-date">
          {frequency === 'MATURITY' ? 'Matures on' : 'Next paid on'}
        </Label>
        <DatePicker
          id="account-interest-date"
          value={draft.nextDate}
          onChange={nextDate => set({ nextDate })}
          min={toIsoDate(addDays(today, 1))}
          invalid={!!errors.nextDate}
          aria-describedby={errors.nextDate ? 'account-interest-date-error' : undefined}
        />
        {errors.nextDate ? (
          <FieldError id="account-interest-date-error">{errors.nextDate}</FieldError>
        ) : null}
      </div>
    ) : null;

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.3fr)_minmax(0,1fr)] md:items-start md:gap-3.5">
        <div>
          <Label tone="muted" htmlFor="account-rate">
            Rate (AER)
          </Label>
          <TextInput
            id="account-rate"
            inputMode="decimal"
            value={draft.rate}
            onChange={event => set({ rate: event.target.value })}
            placeholder="0.0"
            autoComplete="off"
            className="font-extrabold"
            suffix={<span className="pr-1 font-bold text-muted">%</span>}
            invalid={!!errors.rate}
            aria-describedby={errors.rate ? 'account-rate-error' : undefined}
          />
          {errors.rate ? <FieldError id="account-rate-error">{errors.rate}</FieldError> : null}
        </div>
        <div>
          <Label tone="muted" htmlFor="account-interest-paid">
            Paid
          </Label>
          <Select
            id="account-interest-paid"
            value={draft.frequency || NOT_SET}
            onValueChange={choice => set({ frequency: choice === NOT_SET ? '' : choice })}
            options={OPTIONS}
          />
        </div>
        {whenField ? <div className="max-md:col-span-1">{whenField}</div> : null}
      </div>
      {frequency ? (
        <div>
          <Label tone="muted" htmlFor="account-interest-pending">
            Pending interest
          </Label>
          <AmountInput
            id="account-interest-pending"
            value={draft.pending}
            onChange={event => set({ pending: event.target.value })}
            placeholder={worked === null ? '0.00' : formatMoneyInput(worked)}
            invalid={!!errors.pending}
            aria-describedby={
              errors.pending ? 'account-interest-pending-error' : 'account-interest-pending-help'
            }
          />
          {errors.pending ? (
            <FieldError id="account-interest-pending-error">{errors.pending}</FieldError>
          ) : (
            <FieldHint id="account-interest-pending-help">{PENDING_HINT}</FieldHint>
          )}
        </div>
      ) : null}
      <FieldHint className="mt-0">
        {estimate ? (
          <>
            <span className="font-bold text-text">{estimate}</span> {HOW_IT_WORKS}
          </>
        ) : frequency ? (
          'Say when it’s paid to see what it should be.'
        ) : (
          `Optional. Say when it’s paid. ${HOW_IT_WORKS}`
        )}
      </FieldHint>
    </div>
  );
};
