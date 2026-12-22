import { describe, expect, it } from 'vitest';
import { toIsoDate } from '~/lib/dates';
import {
  axisLabel,
  chartScale,
  defaultSpend,
  impactText,
  monthRows,
  project,
  spendHelper,
  spendLimit
} from './forecastModel';
import { TODAY } from '~/test/dates';

describe('project', () => {
  // The design's example: £9,165 free now, £3,600 income, £770 recurring, spending £1,000
  const projection = project({ start: 9165, income: 3600, spend: 1000, recurring: 770 });

  it('adds what is left after spending to the balance each month', () => {
    expect(projection.net).toBe(2600);
    expect(projection.atSpend[1]).toBe(11765);
    expect(projection.inAYear).toBe(9165 + 2600 * 12);
    expect(projection.recurringOnly[12]).toBe(9165 + 2830 * 12);
  });

  it('gives growth as a share of what is free now', () => {
    expect(projection.growthPercent).toBeCloseTo(28.37, 2);
    expect(project({ start: 0, income: 1, spend: 0, recurring: 0 }).growthPercent).toBeNull();
  });
});

describe('chartScale', () => {
  it('uses round steps with at most six gridlines', () => {
    expect(chartScale([9165, 40365])).toEqual({
      min: 0,
      max: 50000,
      lines: [0, 10000, 20000, 30000, 40000, 50000]
    });
  });

  it('goes below zero for a balance heading overdrawn', () => {
    const { min, lines } = chartScale([500, -1800]);
    expect(min).toBeLessThan(0);
    expect(lines).toContain(0);
  });

  it('labels the axis in thousands', () => {
    expect(axisLabel(0)).toBe('£0');
    expect(axisLabel(20000)).toBe('£20k');
    expect(axisLabel(-5000)).toBe('−£5k');
  });
});

describe('spend text', () => {
  it('compares the spend with recurring payments', () => {
    expect(spendHelper(1000, 770)).toBe('you’d spend £230 more each month.');
    expect(impactText(1000, 770)).toContain('£2,760 lower after 12 months');
    expect(impactText(770, 770)).toBe(
      'You’re spending exactly your recurring payments, so both lines match.'
    );
  });

  it('starts the slider at the next £500 above recurring payments', () => {
    expect(defaultSpend(770)).toBe(1000);
    expect(defaultSpend(0)).toBe(500);
    expect(defaultSpend(3200)).toBe(3500);
  });

  it('lets the slider go past the income', () => {
    expect(spendLimit({ income: 3600, recurring: 770, spend: 1000 })).toBe(7500);
    expect(spendLimit({ income: 0, recurring: 0, spend: 0 })).toBe(1000);
    expect(spendLimit({ income: 3600, recurring: 770, spend: 9200 })).toBe(9500);
  });
});

describe('monthRows', () => {
  const rows = monthRows({
    today: TODAY,
    start: 9165,
    net: 2600,
    income: 3600,
    afterPayday: false,
    payday: { frequency: 'MONTHLY', type: 'LAST_WEEKDAY', weekday: 'FRIDAY' },
    holidays: new Set(['2026-12-25'])
  });

  it('lists 24 months from this one, with each month’s payday', () => {
    expect(rows).toHaveLength(24);
    expect(rows[0]).toMatchObject({
      month: 'October 2026',
      isNow: true,
      balance: 9165,
      change: null
    });
    expect(toIsoDate(rows[0].payday!)).toBe('2026-10-30');
    expect(rows[1].balance).toBe(11765);
  });

  it('flags a payday moved by a bank holiday', () => {
    const december = rows[2];
    expect(toIsoDate(december.payday!)).toBe('2026-12-24');
    expect(toIsoDate(december.movedFrom!)).toBe('2026-12-25');
    expect(rows[0].movedFrom).toBeNull();
    expect(december.movedBy).toBe('bank holiday');
  });

  it('flags a payday the user moved, apart from bank holidays', () => {
    const moved = monthRows({
      today: TODAY,
      start: 9165,
      net: 2600,
      income: 3600,
      afterPayday: false,
      payday: {
        frequency: 'MONTHLY',
        type: 'LAST_WEEKDAY',
        weekday: 'FRIDAY',
        overrides: [{ for: '2026-12-24', date: '2026-12-17' }]
      },
      holidays: new Set(['2026-12-25'])
    });
    expect(toIsoDate(moved[2].payday!)).toBe('2026-12-17');
    expect(toIsoDate(moved[2].movedFrom!)).toBe('2026-12-24');
    expect(moved[2].movedBy).toBe('you');
    expect(moved[1].movedBy).toBeNull();
  });

  it('has no payday in a month a new schedule skips, and still flags bank holidays after it', () => {
    const changed = monthRows({
      today: new Date(2026, 11, 22),
      start: 9165,
      net: 2600,
      income: 3600,
      afterPayday: false,
      payday: {
        frequency: 'MONTHLY',
        type: 'SET_DAY',
        dayOfMonth: 15,
        scheduleChange: { on: '2026-12-22', lastPayday: '2026-11-27' }
      },
      holidays: new Set(['2027-01-15'])
    });
    expect(changed[0].payday).toBeNull();
    expect(toIsoDate(changed[1].payday!)).toBe('2027-01-14');
    expect(toIsoDate(changed[1].movedFrom!)).toBe('2027-01-15');
    expect(changed[2]).toMatchObject({ movedFrom: null, movedBy: null });
  });

  it("doesn't flag the old schedule's last payday", () => {
    const [december] = monthRows({
      today: new Date(2026, 11, 10),
      start: 9165,
      net: 2600,
      income: 3600,
      afterPayday: false,
      payday: {
        frequency: 'MONTHLY',
        type: 'SET_DAY',
        dayOfMonth: 4,
        scheduleChange: { on: '2026-12-10', lastPayday: '2026-12-01' }
      },
      holidays: new Set()
    });
    expect(toIsoDate(december.payday!)).toBe('2026-12-01');
    expect(december.movedFrom).toBeNull();
  });
});
