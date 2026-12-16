import { describe, expect, it } from 'vitest';
import { scheduledFor } from './recurrence';
import { day } from '~/test/dates';

// Monthly on the 25th, moved to the next working day
const schedule = {
  firstPaymentDate: day('2026-01-25'),
  frequency: 'MONTHLY' as const,
  move: { rule: 'NEXT' as const, holidays: new Set<string>() }
};

describe('scheduledFor', () => {
  it('gives the date a payment moved off a weekend was scheduled for', () => {
    // Sun 25 Oct 2026 goes out on Mon 26 Oct
    expect(scheduledFor(schedule, day('2026-10-26'))).toEqual(day('2026-10-25'));
  });

  it('gives back a date that wasn’t moved, or isn’t one of the payment’s', () => {
    expect(scheduledFor(schedule, day('2026-09-25'))).toEqual(day('2026-09-25'));
    expect(scheduledFor(schedule, day('2026-09-28'))).toEqual(day('2026-09-28'));
  });
});
