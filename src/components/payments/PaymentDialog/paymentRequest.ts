import {
  CreateOneOffPaymentInput,
  CreateRecurringPaymentInput,
  NonWorkingDay,
  OneOffPaymentInput,
  RecurringPaymentInput,
  UpdateOneOffPaymentInput,
  UpdateRecurringPaymentInput
} from '~/graphql/generated';
import { fromTimingChoice, Payment } from '~/lib/payments';
import { debtFields } from './debtFields';
import { accountChoices, FormAccount } from './paymentAccounts';
import { paysIntoOf } from './paymentChanges';
import { endingFields } from './paymentEnding';
import { PaymentFormValues } from './paymentFormValues';

/* A payment as setup keeps it until the budget is made */
export type DraftPayment =
  | { kind: 'recurring'; input: RecurringPaymentInput }
  | { kind: 'oneOff'; input: OneOffPaymentInput };

/* What the request is built from. The amount and logo have been checked by the form already. */
export interface RequestSource {
  values: PaymentFormValues;
  accounts: readonly FormAccount[];
  amount: number;
  iconUrl: string | null;
}

const commonOf = ({ values, amount }: RequestSource) => ({
  name: values.name.trim(),
  amount,
  type: values.type
});

// With more than one to spend from, saving says which account, so it's no longer unchosen
const chosenAccount = ({ values, accounts }: RequestSource) => {
  const { several, from } = accountChoices(values, accounts);
  return several && from ? from.id : null;
};

// Sent when it differs from what's saved
const accountField = (source: RequestSource, saved: string | null) => {
  const account = chosenAccount(source);
  return account && account !== saved ? { account } : {};
};

// Sent when it changes; null goes back to the budget's choice
const nonWorkingDayField = (values: PaymentFormValues, saved: NonWorkingDay | null) => {
  const chosen = values.nonWorkingDay === 'usual' ? null : values.nonWorkingDay;
  return chosen !== saved ? { nonWorkingDay: chosen } : {};
};

// Sent when it changes; null shows the letter again
const iconUrlField = ({ iconUrl }: RequestSource, saved: string | null) =>
  iconUrl !== saved ? { iconUrl } : {};

/* A new recurring payment's schedule, which a new payment always sends */
const scheduleOf = (values: PaymentFormValues) => ({
  frequency: values.frequency,
  firstPaymentDate: values.first
});

const oneOffFields = (source: RequestSource) => ({
  ...commonOf(source),
  dueDate: source.values.paid ? source.values.paidOn : source.values.date,
  category: source.values.category,
  dueReminder: fromTimingChoice(source.values.dueReminder)
});

/* Setup's payment as the API would take it, with no budget yet */
export const draftPayment = (kind: 'recurring' | 'oneOff', source: RequestSource): DraftPayment => {
  const { values, accounts } = source;
  const account = chosenAccount(source);
  if (kind === 'oneOff') {
    return { kind, input: { ...oneOffFields(source), ...(account ? { account } : {}) } };
  }
  const paysInto = paysIntoOf(values, accounts);
  return {
    kind,
    input: {
      ...commonOf(source),
      ...scheduleOf(values),
      ...endingFields(values),
      category: values.category,
      ...(account ? { account } : {}),
      ...(paysInto ? { paysInto } : {}),
      ...nonWorkingDayField(values, null),
      ...(values.tracked ? { debt: debtFields(values) } : {})
    }
  };
};

/*
 * A changed recurring payment. The schedule is only sent if it changed, as a new schedule starts
 * the payment unpaid again; the ending can always go, as a new last payment keeps what's been paid.
 */
export const updateRecurringInput = (
  source: RequestSource,
  { payment, before }: { payment: Payment; before: PaymentFormValues }
): UpdateRecurringPaymentInput => {
  const { values, accounts } = source;
  const scheduleChanged = before.frequency !== values.frequency || before.first !== values.first;
  return {
    ...commonOf(source),
    category: values.category,
    ...endingFields(values),
    ...(scheduleChanged ? scheduleOf(values) : {}),
    ...accountField(source, payment.account),
    // Sent when it changes; null stops it
    ...(paysIntoOf(values, accounts) !== paysIntoOf(before, accounts)
      ? { paysInto: paysIntoOf(values, accounts) }
      : {}),
    ...nonWorkingDayField(values, payment.kind === 'recurring' ? payment.nonWorkingDay : null),
    ...iconUrlField(source, payment.iconUrl),
    // Sent when it's a debt, and as null to stop tracking one
    ...(values.tracked
      ? { debt: debtFields(values, before) }
      : before.tracked
        ? { debt: null }
        : {})
  };
};

export const createRecurringInput = (
  source: RequestSource,
  budgetId: string
): CreateRecurringPaymentInput => {
  const { values, accounts } = source;
  return {
    ...commonOf(source),
    ...scheduleOf(values),
    ...endingFields(values),
    category: values.category,
    budgetId,
    ...accountField(source, null),
    ...(paysIntoOf(values, accounts) ? { paysInto: paysIntoOf(values, accounts) } : {}),
    ...nonWorkingDayField(values, null),
    ...iconUrlField(source, null),
    ...(values.tracked ? { debt: debtFields(values) } : {})
  };
};

export const updateOneOffInput = (
  source: RequestSource,
  payment: Payment
): UpdateOneOffPaymentInput => ({
  ...oneOffFields(source),
  ...accountField(source, payment.account),
  ...iconUrlField(source, payment.iconUrl)
});

export const createOneOffInput = (
  source: RequestSource,
  { budgetId, id, changeBalance }: { budgetId: string; id: string; changeBalance: boolean }
): CreateOneOffPaymentInput => ({
  ...oneOffFields(source),
  ...accountField(source, null),
  ...iconUrlField(source, null),
  ...(source.values.paid ? { paid: true, changeBalance } : {}),
  budgetId,
  id
});
