import { describe, expect, it } from 'vitest';
import { endingFields, recurringEnding, reminderChoice, sameEnding } from './paymentEnding';
import { recurringValues } from './paymentTestValues';

describe('recurringEnding', () => {
  it('keeps what was chosen for a monthly payment', () => {
    expect(recurringEnding(recurringValues({ ends: 'renew' }))).toEqual({
      yearly: false,
      ends: 'renew',
      reminds: true
    });
    expect(recurringEnding(recurringValues({ ends: 'stop' })).reminds).toBe(false);
  });

  it('makes Renews into Keeps going for a yearly payment, which renews with each payment', () => {
    expect(recurringEnding(recurringValues({ frequency: 'ANNUALLY', ends: 'renew' }))).toEqual({
      yearly: true,
      ends: 'keep',
      reminds: true
    });
  });

  it('never ends or reminds for a debt', () => {
    const debt = recurringValues({ tracked: true, ends: 'stop', frequency: 'ANNUALLY' });
    expect(recurringEnding(debt)).toEqual({ yearly: true, ends: 'keep', reminds: false });
  });
});

describe('reminderChoice', () => {
  it('goes back to the usual timing for a payment when 3 months was left from a debt', () => {
    expect(reminderChoice(recurringValues({ reminder: '90' }))).toBe('usual');
    expect(reminderChoice(recurringValues({ reminder: '14' }))).toBe('14');
  });

  it('is 3 months before the rate ends for a debt on the usual timing', () => {
    expect(reminderChoice(recurringValues({ tracked: true, reminder: 'usual' }))).toBe('90');
  });
});

describe('endingFields', () => {
  it('sends only the date that applies', () => {
    const stop = recurringValues({ ends: 'stop', end: '2027-01-05', renewal: '2027-06-01' });
    expect(endingFields(stop)).toMatchObject({ lastPaymentDate: '2027-01-05', renewalDate: null });
    const renew = recurringValues({ ends: 'renew', end: '2027-01-05', renewal: '2027-06-01' });
    expect(endingFields(renew)).toMatchObject({ lastPaymentDate: null, renewalDate: '2027-06-01' });
  });

  it('has no reminder for a debt without a rate end', () => {
    const debt = recurringValues({ tracked: true, reminder: '30', rateEnds: '' });
    expect(endingFields(debt).renewalReminder).toEqual({ off: false, days: null });
    expect(endingFields({ ...debt, rateEnds: '2027-03-01' }).renewalReminder).toEqual({
      off: false,
      days: 30
    });
  });
});

describe('sameEnding', () => {
  it('ignores a change that the rules undo', () => {
    const keep = recurringValues({ frequency: 'ANNUALLY', ends: 'keep' });
    expect(sameEnding(keep, { ...keep, ends: 'renew' })).toBe(true);
  });

  it('sees a different last payment', () => {
    const stop = recurringValues({ ends: 'stop', end: '2027-01-05' });
    expect(sameEnding(stop, { ...stop, end: '2027-02-05' })).toBe(false);
  });
});
