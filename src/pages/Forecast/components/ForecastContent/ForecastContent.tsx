import { MEDIA } from '~/constants';
import { Budget } from '~/hooks/useBudget';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { SpendingCycle } from '~/lib/spending';
import { useForecast } from '../../hooks';
import { BalanceTile } from '../BalanceTile';
import { ForecastFigures } from '../ForecastFigures';
import { MobileMonths } from '../MobileMonths';
import { MonthsTable } from '../MonthsTable';
import { SpendTile } from '../SpendTile';

interface ForecastContentProps {
  budget: Budget;
  // Null when past payments couldn't be read
  cycles: readonly SpendingCycle[] | null;
}

/*
 * The page once everything has loaded: the key figures, the balance ahead beside the spend to try,
 * then month by month. The same order on desktop and mobile.
 */
export const ForecastContent = ({ budget, cycles }: ForecastContentProps) => {
  const forecast = useForecast(budget, cycles);
  const compact = !useMediaQuery(MEDIA.desktop);

  return (
    <section aria-label="Forecast" className="flex flex-col gap-3.5 md:gap-4">
      <ForecastFigures forecast={forecast} compact={compact} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 md:gap-4 min-[75rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <BalanceTile forecast={forecast} compact={compact} />
        <SpendTile forecast={forecast} compact={compact} />
      </div>
      {compact ? <MobileMonths forecast={forecast} /> : <MonthsTable forecast={forecast} />}
    </section>
  );
};
