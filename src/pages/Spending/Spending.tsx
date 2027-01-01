import { BudgetError } from '~/components/feedback';
import { PageHeader } from '~/components/layout';
import { useSpendingCycles } from '~/hooks/useSpendingCycles';
import { SpendingContent, SpendingSkeleton } from './components';

/* What went out in each pay cycle, by category, and the payments themselves */
export const Spending = () => {
  const { cycles, today, error, retry } = useSpendingCycles();
  if (cycles) return <SpendingContent cycles={cycles} today={today} />;

  return (
    <>
      <PageHeader title="Spending" />
      {error ? <BudgetError onRetry={retry} /> : <SpendingSkeleton />}
    </>
  );
};
