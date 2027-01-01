import { PaydayFieldsFragment } from '~/graphql/generated';
import { getPayCycle } from '~/lib/payday';
import { useBankHolidays } from '../useBankHolidays';
import { useToday } from '../useToday';

// Used when a budget has no payday saved: paid on the last working day of the month
const DEFAULT_PAYDAY = { frequency: 'MONTHLY', type: 'LAST_DAY' } as const;

/* Today and the pay cycle it falls in, from the budget's payday */
export const usePayCycle = (payday: PaydayFieldsFragment | null | undefined) => {
  const { holidays, loaded: holidaysLoaded } = useBankHolidays(payday?.bankHolidayRegion);
  const today = useToday();
  const schedule = payday ?? DEFAULT_PAYDAY;

  return {
    today,
    // When pay comes in, with the usual guess until that's saved
    schedule,
    holidays,
    // Until then a payday next to a bank holiday can be a day or more out
    holidaysLoaded,
    cycle: getPayCycle(schedule, { holidays, today })
  };
};
