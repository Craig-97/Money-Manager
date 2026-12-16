// Money as the design shows it: pounds with pence, a real minus sign for negative balances, and
// a plus on money coming in.

const pounds = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const wholePounds = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0
});

const plain = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export const MINUS = '−';

interface MoneyOptions {
  // Leave the pence off, e.g. "£328 a day"
  whole?: boolean;
}

/* "£1,234.56", ignoring the sign */
export const formatMoney = (amount: number, { whole = false }: MoneyOptions = {}) =>
  (whole ? wholePounds : pounds).format(Math.abs(amount));

/* "−£12.50" below zero, for balances that can go overdrawn */
export const formatBalance = (amount: number, options?: MoneyOptions) =>
  (amount < 0 ? MINUS : '') + formatMoney(amount, options);

/* "+£10.00" for money in; money out shows without a sign, coloured as an expense */
export const formatPayment = (signedAmount: number) =>
  (signedAmount < 0 ? '' : '+') + formatMoney(signedAmount);

/* "1,234.56", as an amount field's starting text */
export const formatMoneyInput = (amount: number) => plain.format(amount);

const MONEY_INPUT = /^\d+(\.\d{0,2})?$|^\.\d{1,2}$/;

/* What someone typed in an amount field -> pounds to the penny, or null if it isn't an amount */
export const parseMoney = (value: string) => {
  const cleaned = value.replace(/[£,\s]/g, '');
  if (!MONEY_INPUT.test(cleaned)) return null;
  return roundPence(Number(cleaned));
};

// A number with a third decimal place or more, e.g. "5.555": an amount in pounds, but not to the penny
const PAST_PENCE = /^\d*\.\d{3,}$/;

/* Why an amount field's text isn't an amount above £0, for the field's error */
export const amountProblem = (value: string) =>
  PAST_PENCE.test(value.replace(/[£,\s]/g, ''))
    ? 'Amounts go to the penny: use up to two decimal places'
    : 'Enter an amount above £0';

// A minus at the start, before or after the £: a hyphen, as typed and as formatMoneyInput writes
// it, or the real minus sign the app shows
const LEADING_MINUS = /^(\s*£?\s*)[-−]/;

/* What someone typed in a balance field, which can be below £0 -> pounds to the penny, or null */
export const parseBalance = (value: string) => {
  const negative = LEADING_MINUS.test(value);
  const amount = parseMoney(value.replace(LEADING_MINUS, '$1'));
  if (amount === null) return null;
  // "-0" is £0, not −£0
  return negative && amount !== 0 ? -amount : amount;
};

/* Whether a balance as typed is below £0, for the sign button */
export const isOverdrawnInput = (value: string) => LEADING_MINUS.test(value);

/* A balance as typed with its sign flipped, for keypads with no minus key: "50" <-> "-50" */
export const toggleBalanceSign = (value: string) =>
  LEADING_MINUS.test(value) ? value.replace(LEADING_MINUS, '$1') : `-${value.trimStart()}`;

// Money is kept in pounds, so sums are rounded back to whole pence
export const roundPence = (amount: number) => Math.round(amount * 100) / 100;
