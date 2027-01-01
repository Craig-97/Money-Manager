import { SpendingQuery } from '~/graphql/generated';
import { toCycles } from '~/lib/spending';
import { day } from './dates';

type ApiCycle = NonNullable<SpendingQuery['budget']>['payCycles'][number];
type ApiPayment = ApiCycle['payments'][number];

let id = 0;
/* A one-off paid on a day, as the API sends it */
export const paid = (date: string, fields: Partial<ApiPayment> = {}): ApiPayment => ({
  __typename: 'PaidPayment',
  id: String(++id),
  kind: 'PAID',
  recurringPaymentId: null,
  name: 'Tesco',
  category: 'GROCERIES',
  type: 'EXPENSE',
  date,
  amount: 10,
  estimated: false,
  frequency: null,
  iconUrl: null,
  account: null,
  keptOut: false,
  paysInto: null,
  ...fields
});
/* A recurring payment paid on a day */
export const recurring = (date: string, fields: Partial<ApiPayment> = {}) =>
  paid(date, {
    recurringPaymentId: 'r',
    frequency: 'MONTHLY',
    category: 'BILLS',
    name: 'Rent',
    ...fields
  });

/* A pay cycle, still going unless it's given an end */
export const cycle = (start: string, fields: Partial<ApiCycle> = {}): ApiCycle => ({
  __typename: 'PayCycle',
  start,
  end: null,
  recordedFrom: null,
  payments: [],
  ...fields
});

const ACCOUNTS = [
  { id: 'isa', name: 'Cash ISA', counts: false, kind: 'SAVINGS' as const },
  { id: 'joint', name: 'Joint bills', counts: true, kind: 'SPENDING' as const },
  { id: 'work', name: 'Work card', counts: false, kind: 'SPENDING' as const }
];

/* The cycles as the app uses them, from the API's: newest first */
export const cyclesOf = (payCycles: ApiCycle[], payday = '2027-03-31') =>
  toCycles(payCycles, { accounts: ACCOUNTS, payday: day(payday) });
