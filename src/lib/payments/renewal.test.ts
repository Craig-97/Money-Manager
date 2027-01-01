import { describe, expect, it } from 'vitest';
import { RecurringPayment } from './payments';
import {
  addYear,
  Renewal,
  renewalNote,
  renewalOf,
  renewalDay,
  renewalHeading,
  renewalTag,
  renewalWhen
} from './renewal';
import { recurringPayment } from '~/test/builders';
import { day, TODAY } from '~/test/dates';

// Home insurance, renewing on 2 Feb with a 30-day reminder
const payment = (overrides: Partial<RecurringPayment> = {}) =>
  recurringPayment({
    id: 'home',
    name: 'Home insurance',
    amount: 21,
    category: 'FINANCES',
    firstPaymentDate: day('2025-02-20'),
    dueDate: day('2026-10-20'),
    renewalDate: day('2027-02-02'),
    renewalReminder: { off: false, days: 30 },
    ...overrides
  });

const renewal = (days: number, extra: Partial<Renewal> = {}): Renewal => ({
  date: day('2026-10-02'),
  days,
  soon: false,
  passed: false,
  ...extra
});

describe('renewalOf', () => {
  it('reads a renewal date, coming up once inside its reminder', () => {
    expect(renewalOf(payment(), TODAY)).toMatchObject({ days: 123, soon: false, passed: false });
    expect(renewalOf(payment({ renewalDate: day('2026-10-24') }), TODAY)).toMatchObject({
      days: 22,
      soon: true,
      passed: false
    });
  });

  it('never counts as coming up with the reminder off', () => {
    expect(
      renewalOf(payment({ renewalDate: day('2026-10-03'), renewalReminderDays: 0 }), TODAY)
    ).toMatchObject({ soon: false });
  });

  it('has gone by once the date passes without a new one', () => {
    expect(renewalOf(payment({ renewalDate: day('2026-09-28') }), TODAY)).toMatchObject({
      days: -4,
      passed: true,
      soon: false
    });
  });

  it('renews a yearly payment with each payment, whether or not it has a reminder', () => {
    const yearly = payment({
      frequency: 'ANNUALLY',
      renewalDate: null,
      dueDate: day('2026-10-24')
    });
    expect(renewalOf(yearly, TODAY)).toMatchObject({ date: day('2026-10-24'), soon: true });
    // The reminder only decides when it shows as coming up
    expect(renewalOf({ ...yearly, renewalReminderDays: 0 }, TODAY)).toMatchObject({
      date: day('2026-10-24'),
      soon: false
    });
  });

  it("doesn't renew a yearly payment that stops", () => {
    const stopping = payment({
      frequency: 'ANNUALLY',
      renewalDate: null,
      dueDate: day('2026-10-24'),
      lastPaymentDate: day('2027-10-24')
    });
    expect(renewalOf(stopping, TODAY)).toBeNull();
  });

  it('has none for a payment without a renewal or that has ended', () => {
    expect(renewalOf(payment({ renewalDate: null }), TODAY)).toBeNull();
    expect(renewalOf(payment({ dueDate: null }), TODAY)).toBeNull();
  });
});

describe('renewal labels', () => {
  it('says when it renews', () => {
    expect(renewalTag(renewal(22, { soon: true }), TODAY)).toBe('Renews in 22 days');
    expect(renewalTag(renewal(1, { soon: true }), TODAY)).toBe('Renews tomorrow');
    expect(renewalTag({ ...renewal(123), date: day('2027-02-02') }, TODAY)).toBe(
      'Renews 2 Feb 2027'
    );
    expect(renewalTag({ ...renewal(30), date: day('2026-11-01') }, TODAY)).toBe('Renews 1 Nov');
    expect(renewalTag(renewal(-4, { passed: true }), TODAY)).toBe('Needs renewing');
  });

  it('says when it renews without "Renews" for the Renewal column', () => {
    expect(renewalDay(renewal(22, { soon: true }), TODAY)).toBe('In 22 days');
    expect(renewalDay(renewal(0, { soon: true }), TODAY)).toBe('Today');
    expect(renewalDay({ ...renewal(30), date: day('2026-11-01') }, TODAY)).toBe('1 Nov');
    expect(renewalDay(renewal(-4, { passed: true }), TODAY)).toBe('Needs renewing');
  });

  it('says how far off it is in days, weeks, months or years', () => {
    expect(renewalWhen(renewal(22))).toBe('22 days');
    expect(renewalWhen(renewal(123))).toBe('18 weeks');
    expect(renewalWhen(renewal(300))).toBe('10 months');
    expect(renewalWhen(renewal(800))).toBe('2 years');
  });

  it('notes a renewal by the category only while it needs a look', () => {
    expect(renewalNote(payment(), TODAY)).toBeNull();
    expect(renewalNote(payment({ renewalDate: day('2026-10-24') }), TODAY)).toBe(
      'Renews in 22 days'
    );
  });
});

describe('a yearly payment gone by unpaid', () => {
  const late = renewal(-3, { soon: true });

  it('says it is overdue wherever its renewal shows', () => {
    expect(renewalWhen(late)).toBe('Overdue');
    expect(renewalDay(late, TODAY)).toBe('Overdue');
    expect(renewalTag(late, TODAY)).toBe('Overdue');
    expect(renewalHeading(payment(), { renewal: late, today: TODAY })).toBe(
      'Home insurance is overdue'
    );
  });
});

describe('addYear', () => {
  it('moves 29 February to the 28th', () => {
    expect(addYear(day('2028-02-29'))).toEqual(day('2029-02-28'));
    expect(addYear(day('2026-10-02'))).toEqual(day('2027-10-02'));
  });
});
