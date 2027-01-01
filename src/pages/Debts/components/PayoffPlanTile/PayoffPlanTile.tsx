import { LineChart } from '~/components/charts';
import { tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { planChart } from '../../debtsModel';
import { Debts, PayoffPlan } from '../../hooks';
import { PayoffOrder } from '../PayoffOrder';

interface PayoffPlanTileProps {
  debts: Debts;
  plan: PayoffPlan;
  compact: boolean;
}

/* What's left each month with the plan, against as things are, and the order the debts are cleared */
export const PayoffPlanTile = ({ debts, plan, compact }: PayoffPlanTileProps) => {
  const chart = planChart(plan.figures, { today: debts.today, compact });

  return (
    <section aria-labelledby="plan-title" className={cn(tileClasses(compact), 'gap-4')}>
      <div className="px-1">
        <h2 id="plan-title" className={tileTitle(compact)}>
          Payoff plan
        </h2>
        <p className="mt-0.5 text-xs font-semibold text-muted">What&rsquo;s left each month</p>
        <p className="sr-only">{chart.summary}</p>
      </div>
      {/* A different plan starts from its own month */}
      <LineChart
        key={`${plan.strategy}-${plan.extra}`}
        label="What’s left each month"
        line={{ name: 'This plan', amounts: chart.plan }}
        against={{ name: 'As you are now', amounts: chart.base }}
        start={Math.min(12, chart.plan.length - 1)}
        page={12}
        titleOf={chart.titleOf}
        ticks={chart.ticks}
        compact={compact}
      />
      <PayoffOrder plan={plan} />
    </section>
  );
};
