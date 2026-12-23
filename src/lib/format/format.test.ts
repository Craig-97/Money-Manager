import { describe, expect, it } from 'vitest';
import { formatLongDate } from '../dates';
import { getInitials } from './initials';
import { joinNames } from './joinNames';
import {
  amountProblem,
  formatBalance,
  formatMoney,
  formatMoneyInput,
  formatPayment,
  isOverdrawnInput,
  parseBalance,
  parseMoney,
  toggleBalanceSign
} from './money';
import { ordinal } from './ordinal';
import { plural } from './plural';

describe('getInitials', () => {
  it('takes the first letter of each name', () => {
    expect(getInitials('Test', 'Account')).toBe('TA');
    expect(getInitials(' craig ', 'baxter')).toBe('CB');
  });

  it('skips missing names', () => {
    expect(getInitials(undefined, null)).toBe('');
    expect(getInitials('Test', undefined)).toBe('T');
  });
});

describe('ordinal', () => {
  it('adds the suffix, with 11th to 13th as teens', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 31].map(ordinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '11th',
      '12th',
      '13th',
      '21st',
      '22nd',
      '23rd',
      '31st'
    ]);
  });
});

describe('formatLongDate', () => {
  // Built from local parts: the app formats in the browser's own time zone, so the test must not
  // depend on the machine's
  const date = new Date(2026, 9, 2, 12);

  it('formats like the design header', () => {
    expect(formatLongDate(date)).toBe('Friday 2 October 2026');
    expect(formatLongDate(date, { withYear: false })).toBe('Friday 2 October');
  });

  it('uses the local date late in the evening', () => {
    expect(formatLongDate(new Date(2026, 9, 2, 23, 30))).toBe('Friday 2 October 2026');
    expect(formatLongDate(new Date(2026, 9, 3, 0, 30))).toBe('Saturday 3 October 2026');
  });
});

describe('money', () => {
  it('formats amounts the way the design shows them', () => {
    expect(formatMoney(-1234.5)).toBe('£1,234.50');
    expect(formatMoney(328.4, { whole: true })).toBe('£328');
    expect(formatBalance(-12.5)).toBe('−£12.50');
    expect(formatPayment(10)).toBe('+£10.00');
    expect(formatPayment(-750)).toBe('£750.00');
    expect(formatPayment(0)).toBe('£0.00');
  });

  it('says why an amount field is wrong', () => {
    expect(amountProblem('5.555')).toBe('Amounts go to the penny: use up to two decimal places');
    expect(amountProblem('£1,000.999')).toBe(
      'Amounts go to the penny: use up to two decimal places'
    );
    expect(amountProblem('.001')).toBe('Amounts go to the penny: use up to two decimal places');
    expect(amountProblem('0')).toBe('Enter an amount above £0');
    expect(amountProblem('')).toBe('Enter an amount above £0');
    expect(amountProblem('abc')).toBe('Enter an amount above £0');
  });

  it('reads amounts typed into a field', () => {
    expect(parseMoney('£1,234.56')).toBe(1234.56);
    expect(parseMoney(' 20 ')).toBe(20);
    expect(parseMoney('.5')).toBe(0.5);
    expect(parseMoney('12.345')).toBeNull();
    // The API takes whole pence only, so a third decimal place is never sent
    expect(parseMoney('0.001')).toBeNull();
    expect(parseMoney('1.005')).toBeNull();
    expect(parseMoney('£1,000.999')).toBeNull();
    expect(parseMoney('1.01')).toBe(1.01);
    expect(parseMoney('1.10')).toBe(1.1);
    expect(parseMoney('abc')).toBeNull();
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('-50')).toBeNull();
  });

  it('reads balances below £0, however the minus is typed', () => {
    expect(parseBalance('-50')).toBe(-50);
    expect(parseBalance('−50')).toBe(-50);
    expect(parseBalance('-£1,234.56')).toBe(-1234.56);
    expect(parseBalance('£-12.5')).toBe(-12.5);
    expect(parseBalance(' − 20 ')).toBe(-20);
    expect(parseBalance('1,250.00')).toBe(1250);
    expect(parseBalance('-0')).toBe(0);
    expect(Object.is(parseBalance('-0'), -0)).toBe(false);
    expect(parseBalance('-')).toBeNull();
    expect(parseBalance('--50')).toBeNull();
    expect(parseBalance('50-')).toBeNull();
    expect(parseBalance('abc')).toBeNull();
  });

  it('reads back a balance below £0 as its field starts it', () => {
    expect(parseBalance(formatMoneyInput(-50))).toBe(-50);
    expect(parseBalance(formatMoneyInput(-1234.5))).toBe(-1234.5);
  });

  it('flips the sign of a balance as typed', () => {
    expect(toggleBalanceSign('50')).toBe('-50');
    expect(toggleBalanceSign('-50')).toBe('50');
    expect(toggleBalanceSign('−50')).toBe('50');
    expect(toggleBalanceSign('')).toBe('-');
    expect(isOverdrawnInput('-50')).toBe(true);
    expect(isOverdrawnInput('£−5')).toBe(true);
    expect(isOverdrawnInput('50')).toBe(false);
  });
});

describe('plural', () => {
  it('adds an s for any count but one', () => {
    expect(plural(1, 'month')).toBe('1 month');
    expect(plural(0, 'note')).toBe('0 notes');
    expect(plural(3, 'recurring payment')).toBe('3 recurring payments');
  });
});

describe('joinNames', () => {
  it('lists names as a sentence would', () => {
    expect(joinNames([])).toBe('');
    expect(joinNames(['Netflix'])).toBe('Netflix');
    expect(joinNames(['Netflix', 'Gym'])).toBe('Netflix and Gym');
    expect(joinNames(['Netflix', 'Gym', 'Phone'])).toBe('Netflix, Gym and Phone');
  });
});
