import { Tile } from '~/components/ui';
import { MEDIA } from '~/constants';
import { Budget } from '~/hooks/useBudget';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useDebts, usePayoffPlan } from '../../hooks';
import { DebtFigures } from '../DebtFigures';
import { DebtsTable } from '../DebtsTable';
import { MobileDebtList } from '../MobileDebtList';
import { NoDebts } from '../NoDebts';
import { PayoffPlanTile } from '../PayoffPlanTile';
import { PaySoonerTile } from '../PaySoonerTile';

/*
 * The page once the budget has loaded: the key figures, every debt, then the payoff plan beside
 * what to try to clear them sooner. The same order on desktop and mobile.
 */
export const DebtsContent = ({ budget }: { budget: Budget }) => {
  const debts = useDebts(budget);
  const plan = usePayoffPlan(debts);
  const compact = !useMediaQuery(MEDIA.desktop);

  if (!debts.debts.length) {
    return (
      <Tile flat aria-label="Your debts">
        <NoDebts />
      </Tile>
    );
  }

  return (
    <section aria-label="Debts" className="flex flex-col gap-3.5 md:gap-4">
      <DebtFigures debts={debts} compact={compact} />
      {compact ? <MobileDebtList debts={debts} /> : <DebtsTable debts={debts} />}
      {/* Once every debt is paid off there's nothing to plan. Side by side, the tiles are tall enough
          for the button to apply it, so the chart keeps its size when that shows. */}
      {debts.totals.left > 0 ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 md:gap-4 min-[75rem]:min-h-[570px] min-[75rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[90rem]:min-h-[500px]">
          <PayoffPlanTile debts={debts} plan={plan} compact={compact} />
          <PaySoonerTile plan={plan} compact={compact} />
        </div>
      ) : null}
    </section>
  );
};
