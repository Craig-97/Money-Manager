import { BudgetError } from '~/components/feedback';
import { PageHeader } from '~/components/layout';
import { useBudget } from '~/hooks/useBudget';
import { useSpendingCycles } from '~/hooks/useSpendingCycles';
import { ForecastContent, ForecastSkeleton } from './components';

/* Where the balance is heading over the next two years */
export const Forecast = () => {
  const { budget, error, retry } = useBudget();
  // The forecast starts from what's usually spent, and works without it if that can't be read
  const { cycles, loading } = useSpendingCycles();

  return (
    <>
      <PageHeader title="Forecast" />
      {budget && !loading ? (
        <ForecastContent budget={budget} cycles={cycles} />
      ) : error ? (
        <BudgetError onRetry={retry} />
      ) : (
        <ForecastSkeleton />
      )}
    </>
  );
};
