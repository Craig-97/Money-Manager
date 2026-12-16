import { describe, expect, it } from 'vitest';
import { debtFields, paidOffRow, parseApr, sameDebt } from './debtFields';
import { recurringValues } from './paymentTestValues';
import { TODAY } from '~/test/dates';

describe('parseApr', () => {
  it('reads a rate from 0 to 100, with or without a % sign', () => {
    expect(parseApr('24.9')).toBe(24.9);
    expect(parseApr('0')).toBe(0);
    expect(parseApr('6.95%')).toBe(6.95);
    expect(parseApr('100')).toBe(100);
  });

  it("isn't a rate when it's empty, over 100 or not a number", () => {
    expect(parseApr('')).toBeNull();
    expect(parseApr('100.5')).toBeNull();
    expect(parseApr('-3')).toBeNull();
    expect(parseApr('abc')).toBeNull();
  });
});

describe('paidOffRow', () => {
  const paidOffText = (...args: Parameters<typeof paidOffRow>) => paidOffRow(...args).value;
  const figures = { balance: 800, apr: 0, amount: 100, frequency: 'MONTHLY' as const };

  it('gives the month it would be paid off, and at what', () => {
    expect(paidOffText(figures, TODAY)).toBe('About Jun 2027 at £100 a month');
  });

  it('says how often for other schedules', () => {
    expect(paidOffText({ ...figures, amount: 12.5, frequency: 'WEEKLY' }, TODAY)).toMatch(
      /at £12\.50 a week$/
    );
  });

  it('waits for what it needs', () => {
    expect(paidOffText({ ...figures, balance: null }, TODAY)).toBe(
      'Shown once you add the balance'
    );
    expect(paidOffText({ ...figures, apr: null }, TODAY)).toBe('Shown once you add the APR');
    expect(paidOffText({ ...figures, amount: null }, TODAY)).toBe('Shown once you add the amount');
  });

  it('says when it is already paid off', () => {
    expect(paidOffText({ ...figures, balance: 0 }, TODAY)).toBe('Already paid off');
  });
});

describe('debtFields', () => {
  const debt = recurringValues({ tracked: true, balance: '1,200', apr: '19.9', started: '' });

  it('is null when it is not a debt or the figures are not filled in', () => {
    expect(debtFields(recurringValues({ balance: '5', apr: '5' }))).toBeNull();
    expect(debtFields({ ...debt, balance: '' })).toBeNull();
    expect(debtFields({ ...debt, apr: '101' })).toBeNull();
  });

  it('gives the figures, with no starting balance as null', () => {
    expect(debtFields(debt)).toEqual({ balance: 1200, apr: 19.9, startingBalance: null });
    expect(debtFields({ ...debt, started: '2,000' })?.startingBalance).toBe(2000);
  });

  it('leaves out an empty rate end, which keeps a saved one', () => {
    expect(debtFields(debt)).not.toHaveProperty('rateEndsOn');
    expect(debtFields({ ...debt, rateEnds: '2027-03-01' })?.rateEndsOn).toBe('2027-03-01');
  });

  it('clears a saved rate end that has been emptied, given what the form started with', () => {
    const before = { ...debt, rateEnds: '2027-03-01' };
    expect(debtFields(debt, before)?.rateEndsOn).toBeNull();
    expect(debtFields(debt, debt)).not.toHaveProperty('rateEndsOn');
  });
});

describe('sameDebt', () => {
  const debt = recurringValues({ tracked: true, balance: '100', apr: '10' });

  it('is the same when the figures are', () => {
    expect(sameDebt(debt, { ...debt, name: 'Other' })).toBe(true);
    expect(sameDebt(recurringValues(), recurringValues({ name: 'Other' }))).toBe(true);
  });

  it('sees a changed figure, or one being switched on', () => {
    expect(sameDebt(debt, { ...debt, apr: '12' })).toBe(false);
    expect(sameDebt(debt, { ...debt, tracked: false })).toBe(false);
  });
});
