import { parseMoney } from '~/lib/format';
import { sameDebt } from './debtFields';
import { accountChoices, FormAccount } from './paymentAccounts';
import { sameEnding } from './paymentEnding';
import { PaymentFormValues } from './paymentFormValues';

// Only an expense that isn't a debt can move money into another account
export const paysIntoOf = (values: PaymentFormValues, accounts: readonly FormAccount[]) =>
  accountChoices(values, accounts).into?.id ?? null;
export const fromOf = (values: PaymentFormValues, accounts: readonly FormAccount[]) =>
  accountChoices(values, accounts).from?.id ?? null;

/* Whether the form still holds what the payment already has */
export const isUnchanged = (
  values: PaymentFormValues,
  { before, accounts }: { before: PaymentFormValues; accounts: readonly FormAccount[] }
) =>
  values.name.trim() === before.name &&
  paysIntoOf(values, accounts) === paysIntoOf(before, accounts) &&
  fromOf(values, accounts) === fromOf(before, accounts) &&
  parseMoney(values.amount) === parseMoney(before.amount) &&
  values.type === before.type &&
  values.category === before.category &&
  values.date === before.date &&
  values.dueReminder === before.dueReminder &&
  values.nonWorkingDay === before.nonWorkingDay &&
  values.logo.trim() === before.logo &&
  values.frequency === before.frequency &&
  values.first === before.first &&
  sameEnding(values, before) &&
  values.tracked === before.tracked &&
  sameDebt(values, before);

export const sameSchedule = (values: PaymentFormValues, before: PaymentFormValues) =>
  values.frequency === before.frequency &&
  values.first === before.first &&
  sameEnding(values, before);
