import { describe, expect, it } from 'vitest';
import { toPayments } from '~/lib/payments';
import { overridePreview } from './dashboardModel';
import { oneOffFields } from '~/test/builders';
import { apiDate, day, TODAY } from '~/test/dates';

describe('moving a payday', () => {
  const preview = (type: 'EXPENSE' | 'INCOME') =>
    overridePreview({
      payments: toPayments(
        {
          recurringPayments: [],
          oneOffPayments: [
            oneOffFields({ name: 'Gift', amount: 100, dueDate: apiDate('2026-10-28'), type })
          ]
        },
        { today: TODAY, holidays: new Set() }
      ),
      bankBalance: 1000,
      monthlyIncome: 2000,
      cycle: {
        start: day('2026-09-25'),
        end: day('2026-10-30'),
        endUsual: day('2026-10-30'),
        isPayday: false
      },
      today: TODAY,
      picked: day('2026-10-26')
    });

  it('keeps a one-off counted when payday moves in front of it', () => {
    expect(preview('EXPENSE')).toMatchObject({
      freeBefore: 900,
      freeAfter: 900,
      leaving: ['Gift']
    });
  });

  it('stops counting a one-off bringing money in when payday moves in front of it', () => {
    expect(preview('INCOME')).toMatchObject({
      freeBefore: 1100,
      freeAfter: 1000,
      leaving: ['Gift']
    });
  });
});
