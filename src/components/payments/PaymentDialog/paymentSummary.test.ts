import { describe, expect, it } from 'vitest';
import {
  endsHint,
  nonWorkingDayHint,
  reminderText,
  scheduleSummary,
  summaryLine,
  withPaidOff
} from './paymentSummary';
import { recurringValues } from './paymentTestValues';
import { TODAY } from '~/test/dates';

const settings = { paymentDays: 1, renewalDays: 14, payday: true };

describe('scheduleSummary', () => {
  it('says what is missing before it shows rows', () => {
    expect(
      scheduleSummary(recurringValues({ first: '' }), { today: TODAY, settings }).message
    ).toBe('Choose a first payment date to see the schedule');
    expect(
      scheduleSummary(recurringValues({ ends: 'stop', end: '' }), { today: TODAY, settings })
        .message
    ).toBe('Choose a last payment date');
    expect(
      scheduleSummary(recurringValues({ ends: 'stop', end: '2026-10-01' }), {
        today: TODAY,
        settings
      }).message
    ).toBe('The last payment must be on or after the first');
  });

  it('gives Repeats and Next due, and a last payment', () => {
    const { rows } = scheduleSummary(recurringValues({ ends: 'stop', end: '2027-01-05' }), {
      today: TODAY,
      settings
    });
    expect(rows.map(row => row.label)).toEqual(['Repeats', 'Next due', 'Last payment']);
    expect(rows[1].value).toBe('Mon 5 Oct');
    expect(rows[2].value).toMatch(/then stops$/);
  });

  it('says when no payments are left', () => {
    const { rows } = scheduleSummary(
      recurringValues({ first: '2026-08-01', ends: 'stop', end: '2026-09-01' }),
      { today: TODAY, settings }
    );
    expect(rows[1].value).toBe('No payments left');
  });

  it('counts the renewal reminder back from the renewal', () => {
    const { rows } = scheduleSummary(recurringValues({ ends: 'renew', renewal: '2027-03-01' }), {
      today: TODAY,
      settings
    });
    expect(rows.map(row => row.label)).toEqual(['Repeats', 'Next due', 'Renews', 'Reminder']);
  });
});

describe('summaryLine', () => {
  it('is the message when there is one', () => {
    expect(summaryLine({ rows: [], message: 'Choose a last payment date' })).toBe(
      'Choose a last payment date'
    );
  });

  it('leaves out Repeats and Reminder, and lower-cases mid-sentence words but not dates', () => {
    const line = summaryLine({
      rows: [
        { label: 'Repeats', value: 'Monthly' },
        { label: 'Next due', value: 'Mon 5 Oct' },
        { label: 'Renews', value: 'Mon 1 Mar 2027' },
        { label: 'Reminder', value: 'Off' }
      ]
    });
    expect(line).toBe('Next due Mon 5 Oct · renews Mon 1 Mar 2027');
  });
});

describe('withPaidOff', () => {
  it('adds when a debt would be paid off', () => {
    const values = recurringValues({ tracked: true, balance: '500', apr: '10', amount: '100' });
    const summary = withPaidOff(scheduleSummary(values, { today: TODAY, settings }), {
      values,
      today: TODAY
    });
    expect(summary.rows.at(-1)?.label).toBe('Paid off');
  });

  it('leaves a payment that is not a debt as it was', () => {
    const values = recurringValues();
    const summary = scheduleSummary(values, { today: TODAY, settings });
    expect(withPaidOff(summary, { values, today: TODAY })).toBe(summary);
  });
});

describe('endsHint', () => {
  it('only speaks for a yearly payment that keeps going', () => {
    expect(endsHint(recurringValues(), TODAY)).toBeNull();
    expect(endsHint(recurringValues({ frequency: 'ANNUALLY' }), TODAY)).toMatch(
      /^Renews with each payment · next on /
    );
  });
});

describe('reminderText', () => {
  it('says when, or that there is none', () => {
    expect(reminderText('off', 1)).toBe('no reminder');
    expect(reminderText('usual', 1)).toBe('remind 1 day before');
  });
});

describe('nonWorkingDayHint', () => {
  const move = { rule: 'NEXT' as const, holidays: new Set<string>() };

  it('asks for a first date before it can say', () => {
    expect(nonWorkingDayHint(recurringValues({ first: '' }), { today: TODAY, move })).toMatch(
      /^Choose a first payment date/
    );
  });

  it('explains the next date on a weekend', () => {
    // Sat 3 Oct 2026
    const hint = nonWorkingDayHint(recurringValues({ first: '2026-10-03' }), {
      today: TODAY,
      move
    });
    expect(hint).toMatch(/is a Saturday, so it goes out/);
    const still = nonWorkingDayHint(recurringValues({ first: '2026-10-03' }), {
      today: TODAY,
      move: { ...move, rule: 'ON_DAY' }
    });
    expect(still).toMatch(/It still goes out that day\.$/);
  });
});
