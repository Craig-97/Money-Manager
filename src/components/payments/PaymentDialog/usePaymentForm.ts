import { useState } from 'react';
import { ServerError } from '@apollo/client/errors';
import { useMutation } from '@apollo/client/react';
import { addOneOffPayment, addRecurringPayment } from '~/graphql/cache';
import {
  CreateOneOffPaymentDocument,
  CreateRecurringPaymentDocument,
  PaymentCategory,
  PaymentType,
  UpdateOneOffPaymentDocument,
  UpdateRecurringPaymentDocument
} from '~/graphql/generated';
import { parseIsoDate } from '~/lib/dates';
import { getErrorCode } from '~/lib/errors';
import { amountProblem, parseMoney } from '~/lib/format';
import { LOGO_INVALID, logoIconUrl, logoSummary, readLogoInput } from '~/lib/icons';
import {
  addYear,
  balanceNote,
  categoriesFor,
  DateMove,
  daysBeforeText,
  fromTimingChoice,
  newPaymentId,
  nextOccurrence,
  NON_WORKING_DAY_LABELS,
  NON_WORKING_DAYS,
  occurrencesBetween,
  Payment,
  PAYMENT_REMINDER_DAYS,
  PaymentKind,
  RATE_ENDS_USUAL_DAYS,
  rateEndsTimingOptions,
  reminderDays,
  ReminderSettings,
  RENEWAL_REMINDER_DAYS,
  signed,
  timingOptions
} from '~/lib/payments';
import { showErrorToast, showToast } from '~/state/toast';
import { balanceCorrection } from './balanceCorrection';
import { parseApr } from './debtFields';
import { isPaidOnOk, paidPayment } from './paidPayment';
import { accountChoices, FormAccount } from './paymentAccounts';
import { isUnchanged, sameSchedule } from './paymentChanges';
import { recurringEnding, reminderChoice } from './paymentEnding';
import { initialValues, iso, PaymentFormValues, PaymentRole } from './paymentFormValues';
import {
  createOneOffInput,
  createRecurringInput,
  draftPayment,
  DraftPayment,
  RequestSource,
  updateOneOffInput,
  updateRecurringInput
} from './paymentRequest';
import {
  endsHint,
  NON_WORKING_DAY_SUMMARY,
  nonWorkingDayHint,
  reminderText,
  scheduleSummary,
  summaryLine,
  withPaidOff
} from './paymentSummary';

export type { Ends, PaymentRole } from './paymentFormValues';
export type { DraftPayment } from './paymentRequest';

type TouchedField = 'name' | 'amount' | 'category' | 'balance' | 'apr' | 'started' | 'logo';
const UNTOUCHED: Record<TouchedField, boolean> = {
  name: false,
  amount: false,
  category: false,
  balance: false,
  apr: false,
  started: false,
  logo: false
};

interface Options {
  kind: PaymentKind;
  // Opened from Debts, so it's always a debt
  asDebt?: boolean;
  budgetId: string;
  payment: Payment | undefined;
  today: Date;
  // The budget's usual reminder timing, for payments that follow it
  settings: ReminderSettings;
  // The budget's accounts, for which one it goes out of and moving money between them
  accounts: readonly FormAccount[];
  onSaved: () => void;
  // Changes when the dialog switches to another payment or kind, which starts the form afresh
  formKey: string;
  // Setup: hands over the payment as the API would take it instead of saving it, returning a
  // message when its name is already used
  draft?: (payment: DraftPayment) => string | undefined;
  // A new payment's name, category and type to start with, e.g. from a suggestion
  start?: { name: string; category: PaymentCategory; type?: PaymentType };
  // A new recurring payment that moves money into this account, from the account's view
  into?: string;
  // The budget's choice for dates on a weekend or bank holiday, and the holidays. Left out (in
  // setup) there's no choice to make.
  usualMove?: DateMove;
}

/* The add or edit payment form: its values, what's wrong with them, and saving */
export const usePaymentForm = ({
  kind,
  asDebt = false,
  budgetId,
  payment,
  today,
  settings,
  accounts,
  onSaved,
  formKey,
  draft,
  start,
  into,
  usualMove
}: Options) => {
  // Most one-offs are logged once they've been paid, so that's where a new one starts. Setup asks
  // for the balance as it is now, so anything already paid is in it.
  const canBePaid = kind === 'oneOff' && !payment && !draft;
  const startValues = () => {
    const values = {
      ...initialValues({ payment, today, asDebt }),
      paid: canBePaid,
      ...(payment || !start ? {} : start)
    };
    if (payment || !into || kind !== 'recurring') return values;
    const target = accounts.find(account => account.id === into);
    return {
      ...values,
      paysInto: into,
      category: target?.kind === 'SAVINGS' ? 'SAVINGS' : values.category
    };
  };
  // Editing, More options starts open when something in it isn't the default, so a value that's
  // been set is never folded away. A logo shows on the payment already, so it alone doesn't.
  const moreStartsOpen = (start: PaymentFormValues) => {
    if (!payment) return false;
    const { several, paidInto } = accountChoices(start, accounts);
    const ending = recurringEnding(start);
    return (
      (several && !!start.account && start.account !== paidInto?.id) ||
      start.dueReminder !== 'usual' ||
      (kind === 'recurring' && start.nonWorkingDay !== 'usual') ||
      (kind === 'recurring' && ending.reminds && start.reminder !== 'usual') ||
      (start.tracked && !!start.rateEnds && reminderChoice(start) !== `${RATE_ENDS_USUAL_DAYS}`)
    );
  };
  const [values, setValues] = useState(startValues);
  const [moreOpen, setMoreOpen] = useState(() => moreStartsOpen(values));
  const [touched, setTouched] = useState(UNTOUCHED);
  const [nameTaken, setNameTaken] = useState<string>();
  const [saving, setSaving] = useState(false);
  // A new one-off's id, the same if saving is tried again, so it can't be added twice
  const [newId, setNewId] = useState(newPaymentId);

  // A different payment or kind: start again from its values (React's "reset state on a prop
  // change" pattern, without an effect)
  const [currentKey, setCurrentKey] = useState(formKey);
  if (formKey !== currentKey) {
    const fresh = startValues();
    setCurrentKey(formKey);
    setValues(fresh);
    setMoreOpen(moreStartsOpen(fresh));
    setTouched(UNTOUCHED);
    setNameTaken(undefined);
    setNewId(newPaymentId());
  }

  const [createRecurring] = useMutation(CreateRecurringPaymentDocument);
  const [updateRecurring] = useMutation(UpdateRecurringPaymentDocument);
  const [createOneOff] = useMutation(CreateOneOffPaymentDocument);
  const [updateOneOff] = useMutation(UpdateOneOffPaymentDocument);

  const set = <K extends keyof PaymentFormValues>(key: K, value: PaymentFormValues[K]) => {
    if (key === 'name') setNameTaken(undefined);
    setNewId(newPaymentId());
    setValues(current => {
      const next = { ...current, [key]: value };
      // Choosing an ending suggests a date: a last payment a year after the next payment, a
      // renewal a year from today
      if (key === 'ends' && value === 'stop' && !current.end) {
        const first = parseIsoDate(current.first);
        const upcoming =
          first && nextOccurrence({ firstPaymentDate: first, frequency: current.frequency }, today);
        if (upcoming) next.end = iso(addYear(upcoming));
      }
      if (key === 'ends' && value === 'renew' && !current.renewal) {
        next.renewal = iso(addYear(today));
      }
      // A debt is always money out. One with no category chosen yet belongs in Finances.
      if (key === 'tracked' && value) {
        next.type = 'EXPENSE';
        if (!current.category) next.category = 'FINANCES';
      }
      // Not a debt after all: that wasn't picked, so it's asked for again
      if (key === 'tracked' && !value && current.tracked && !payment) {
        if (current.category === 'FINANCES') next.category = '';
      }
      // Money in and out have their own categories, so one that doesn't suit the new type goes
      if (key === 'type' && next.category && !categoriesFor(next.type).includes(next.category)) {
        next.category = '';
      }
      return next;
    });
  };

  const choices = accountChoices(values, accounts);
  const role: PaymentRole = values.tracked ? 'debt' : choices.into ? 'move' : 'payment';

  // Picking what it is sets the debt and money-moving fields together, so only one is on
  const setRole = (next: PaymentRole) => {
    set('tracked', next === 'debt');
    set('paysInto', next === 'move' ? (choices.into?.id ?? choices.targets[0]?.id ?? '') : '');
  };

  const amount = parseMoney(values.amount);
  const paid = values.paid ? paidPayment(values, { accounts, today, amount }) : null;
  const first = parseIsoDate(values.first);
  const end = parseIsoDate(values.end);
  const renewal = parseIsoDate(values.renewal);
  const ending = recurringEnding(values);
  const { ends } = ending;
  const { category } = values;
  const nameOk = values.name.trim().length > 0;
  const amountOk = amount !== null && amount > 0;
  const endBad = ends === 'stop' && !!first && !!end && end < first;
  const renewalBad = ends === 'renew' && !!first && !!renewal && renewal <= first;
  const balance = parseMoney(values.balance);
  const apr = parseApr(values.apr);
  // A new debt owes something; an existing one may have just been paid off
  const balanceOk = balance !== null && (balance > 0 || !!payment);
  const aprOk = apr !== null;
  const startedOk = !values.started.trim() || parseMoney(values.started) !== null;
  const debtOk = kind !== 'recurring' || !values.tracked || (balanceOk && aprOk && startedOk);
  const logo = readLogoInput(values.logo);
  const logoOk = logo.kind !== 'invalid';
  const iconUrl = logoIconUrl(logo);
  const datesOk =
    kind === 'oneOff'
      ? values.paid
        ? isPaidOnOk(values.paidOn, today)
        : !!parseIsoDate(values.date)
      : !!first &&
        (ends !== 'stop' || (!!end && !endBad)) &&
        (ends !== 'renew' || (!!renewal && !renewalBad));

  // The saved renewal has gone by and hasn't been moved on yet, so the form asks about the next one
  const savedRenewal = payment?.kind === 'recurring' ? payment.renewalDate : null;
  const savedPassed = !!savedRenewal && savedRenewal < today;
  const renewalPassed = ends === 'renew' && savedPassed && values.renewal === iso(savedRenewal);

  // The saved rate end has gone by and hasn't been moved on yet, so the form asks about the new one
  const savedRateEnd = payment?.kind === 'recurring' ? (payment.debt?.rateEndsOn ?? null) : null;
  const rateEndPassed =
    values.tracked &&
    !!savedRateEnd &&
    savedRateEnd < today &&
    values.rateEnds === iso(savedRateEnd);
  const rateEnd = parseIsoDate(values.rateEnds);

  const errors = {
    name: nameTaken ?? (touched.name && !nameOk ? 'Enter a name' : undefined),
    amount: touched.amount && !amountOk ? amountProblem(values.amount) : undefined,
    category: touched.category && !category ? 'Choose a category' : undefined,
    end: endBad ? 'Choose a date on or after the first payment' : undefined,
    renewal: renewalBad ? 'Choose a date after the first payment' : undefined,
    balance: touched.balance && !balanceOk ? 'Enter what you owe now' : undefined,
    apr: touched.apr && !aprOk ? 'Enter a rate from 0 to 100%' : undefined,
    started: touched.started && !startedOk ? 'Enter an amount, or leave it empty' : undefined,
    logo: touched.logo && !logoOk ? LOGO_INVALID : undefined
  };

  // Set next renewal: the same day a year on, or as many years on as it takes to reach today
  const setNextRenewal = () => {
    if (!renewal) return;
    let next = addYear(renewal);
    while (next < today) next = addYear(next);
    setValues(current => ({ ...current, renewal: iso(next) }));
  };

  // No longer renews: it stops instead, after the last payment on or before the renewal
  const stopAtRenewal = () => {
    const lastBefore =
      first && renewal
        ? occurrencesBetween(
            { firstPaymentDate: first, frequency: values.frequency },
            { from: first, to: renewal }
          ).at(-1)
        : undefined;
    setValues(current => ({
      ...current,
      ends: 'stop',
      end: lastBefore ? iso(lastBefore) : current.end
    }));
  };

  // Set new rate end: the same day a year on, or as many years on as it takes to reach today
  const setNextRateEnd = () => {
    if (!rateEnd) return;
    let next = addYear(rateEnd);
    while (next < today) next = addYear(next);
    setValues(current => ({ ...current, rateEnds: iso(next) }));
  };

  const save = async () => {
    if (!nameOk || !amountOk || !category || !datesOk || !debtOk || !logoOk) {
      setTouched({
        name: true,
        amount: true,
        category: true,
        balance: true,
        apr: true,
        started: true,
        logo: true
      });
      return;
    }
    const name = values.name.trim();
    // Editing without changing anything just closes
    const before = payment ? initialValues({ payment, today, asDebt }) : null;
    if (before && isUnchanged(values, { before, accounts })) {
      onSaved();
      return;
    }
    const source: RequestSource = { values, accounts, amount: amount!, category, iconUrl };
    if (draft) {
      const taken = draft(draftPayment(kind, source));
      if (taken) setNameTaken(taken);
      else onSaved();
      return;
    }
    setSaving(true);
    // What saving did to the balance, when it's a one-off that's been paid
    let moved = 0;
    try {
      if (kind === 'recurring') {
        if (payment && before) {
          await updateRecurring({
            variables: { id: payment.id, input: updateRecurringInput(source, { payment, before }) }
          });
        } else {
          await createRecurring({
            variables: { input: createRecurringInput(source, budgetId) },
            update: (cache, { data }) => {
              if (data)
                addRecurringPayment(cache, {
                  budget: budgetId,
                  payment: data.createRecurringPayment.recurringPayment!
                });
            }
          });
        }
      } else if (payment) {
        const { data } = await updateOneOff({
          variables: { id: payment.id, input: updateOneOffInput(source, payment) }
        });
        moved = data?.updateOneOffPayment.balanceChange ?? 0;
      } else {
        await createOneOff({
          variables: {
            input: createOneOffInput(source, {
              budgetId,
              id: newId,
              changeBalance: !!paid?.changesBalance
            })
          },
          update: (cache, { data }) => {
            if (data)
              addOneOffPayment(cache, {
                budget: budgetId,
                payment: data.createOneOffPayment.oneOffPayment!
              });
          }
        });
        if (paid?.changesBalance) moved = signed(amount!, values.type);
      }
      showToast({ message: `${payment ? 'Saved' : 'Added'} ${name}${balanceNote(moved)}` });
      onSaved();
    } catch (error) {
      const code = getErrorCode(error) as string | undefined;
      const failed = `Couldn't ${payment ? 'save' : 'add'} ${name}.`;
      if (code === 'PAYMENT_EXISTS' || code === 'RECURRING_PAYMENT_EXISTS') {
        setNameTaken(`You already have a payment called ${name}`);
      } else if (code === 'INTERNAL_SERVER_ERROR' || ServerError.is(error)) {
        // The API broke, or something in front of it answered because it's down. Its own message
        // doesn't say what failed, or that it's nothing they typed
        showToast({ message: `${failed} Something went wrong on our side, so try again later.` });
      } else {
        showErrorToast(error, { fallback: `${failed} Check your connection and try again.` });
      }
    } finally {
      setSaving(false);
    }
  };

  // When its weekend dates go out, with the choice made here
  const move =
    kind === 'recurring' && usualMove
      ? {
          ...usualMove,
          rule: values.nonWorkingDay === 'usual' ? usualMove.rule : values.nonWorkingDay
        }
      : undefined;

  // What's under More options, in one line: where it goes out of or into, then the reminders. A
  // debt with a rate end reminds before it, in place of a renewal.
  const remindsRateEnd =
    kind === 'recurring' && values.tracked && !!values.rateEnds && !rateEndPassed;
  const reminds = remindsRateEnd || (kind === 'recurring' && ending.reminds && !renewalPassed);
  const renewalDays = reminderDays(
    fromTimingChoice(reminderChoice(values)),
    remindsRateEnd ? RATE_ENDS_USUAL_DAYS : settings.renewalDays
  );
  // "no renewal reminder", or "3 days before it renews"
  const renewalSummary =
    renewalDays === null
      ? `no ${remindsRateEnd ? 'rate end' : 'renewal'} reminder`
      : `${daysBeforeText(renewalDays).toLowerCase()} ${remindsRateEnd ? 'the rate ends' : 'it renews'}`;
  const moreSummary = [
    choices.several && choices.from
      ? `${values.type === 'INCOME' ? 'Into' : 'From'} ${choices.from.name}`
      : null,
    values.paid ? null : reminderText(values.dueReminder, settings.paymentDays),
    reminds ? renewalSummary : null,
    move && values.nonWorkingDay !== 'usual' ? NON_WORKING_DAY_SUMMARY[values.nonWorkingDay] : null,
    // Nothing else is under it for one that's been paid from the only account
    logoSummary(logo) ?? (values.paid && !choices.several ? 'add a logo' : null)
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    // A new one-off can be one that's been paid already, and what that does to the balance
    canBePaid,
    paid,
    // What saving changes to one that's been paid does to the balances
    correction: balanceCorrection(values, { payment, accounts, amount }),
    values,
    set,
    role,
    setRole,
    touch: (field: TouchedField) => setTouched(current => ({ ...current, [field]: true })),
    errors,
    // A category still to choose doesn't stop it: saving says so, as nothing else would
    canSave: nameOk && amountOk && datesOk && debtOk && !nameTaken,
    // Setup doesn't ask for a logo; it's added from Edit later
    showLogo: !draft,
    saving,
    save: () => void save(),
    // The schedule in one line; where money moves to is in its own field above it
    summary: summaryLine(
      withPaidOff(scheduleSummary(values, { today, settings, move, renewalPassed }), {
        values,
        today
      })
    ),
    more: { open: moreOpen, setOpen: setMoreOpen, summary: moreSummary, reminds },
    // Editing, the title's status line already says when it's next due, so the summary only shows
    // once the schedule changes. A debt's always shows, for when it'd be paid off.
    showSummary:
      !payment ||
      values.tracked ||
      !sameSchedule(values, initialValues({ payment, today, asDebt })),
    // When a date on a weekend or bank holiday goes out: offered for recurring payments, saying
    // what the budget's choice is, and what it does to the next such date
    nonWorkingDay:
      move && usualMove
        ? {
            options: [
              {
                value: 'usual' as const,
                label: `Usual · ${NON_WORKING_DAY_LABELS[usualMove.rule].toLowerCase()}`
              },
              ...NON_WORKING_DAYS.map(rule => ({
                value: rule,
                label: NON_WORKING_DAY_LABELS[rule]
              }))
            ],
            hint: nonWorkingDayHint(values, { today, move })
          }
        : null,
    // The choices for each reminder, saying what the usual timing is
    reminderOptions: {
      due: timingOptions({ days: PAYMENT_REMINDER_DAYS, usual: settings.paymentDays }),
      // Before it renews, or before a debt's rate ends, which is 3 months before unless chosen
      renewal: remindsRateEnd
        ? rateEndsTimingOptions
        : timingOptions({ days: RENEWAL_REMINDER_DAYS, usual: settings.renewalDays })
    },
    renewalReminder: {
      label: remindsRateEnd ? 'Remind me before the rate ends' : 'Remind me before it renews',
      value: reminderChoice(values)
    },
    // Opened from Debts: always a debt, so there's no switch to stop tracking it
    asDebt,
    accounts,
    // Which account it goes out of, and where money can move to
    choices,
    endsHint: endsHint(values, today),
    ending,
    renewalPassed,
    // A rate end that has gone by without a new one, and the choices it prompts
    rateEndPassed: rateEndPassed && rateEnd ? rateEnd : null,
    setNextRateEnd,
    noRateEnd: () => setValues(current => ({ ...current, rateEnds: '' })),
    // Moved on from a renewal that had gone by, so the price may have changed with it
    renewalMoved: ends === 'renew' && savedPassed && values.renewal !== iso(savedRenewal),
    setNextRenewal,
    stopAtRenewal
  };
};

export type PaymentForm = ReturnType<typeof usePaymentForm>;
