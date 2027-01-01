import { Button, ChipGroup, SegmentedControl, tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { EXTRA_OPTIONS, STRATEGIES, STRATEGY_OPTIONS } from '../../debtsModel';
import { PayoffPlan } from '../../hooks';
import { PlanFigures } from '../PlanFigures';

/*
 * Try a different order, or a little extra each month, against how things are now. Nothing changes
 * until the extra is applied.
 */
export const PaySoonerTile = ({ plan, compact }: { plan: PayoffPlan; compact: boolean }) => (
  <section aria-labelledby="sooner-title" className={cn(tileClasses(compact), 'gap-4')}>
    <div className="px-1">
      <h2 id="sooner-title" className={tileTitle(compact)}>
        Pay it off sooner
      </h2>
      <p className="mt-0.5 text-xs font-semibold text-muted">Nothing changes until you apply it</p>
    </div>
    <div className="flex flex-col gap-2 px-1">
      <p id="plan-strategy" className="text-[13px] font-semibold text-muted">
        When one is cleared, its payment goes to
      </p>
      <SegmentedControl
        aria-labelledby="plan-strategy"
        value={plan.strategy}
        onValueChange={plan.setStrategy}
        options={STRATEGY_OPTIONS}
        fullWidth
        className="[&>button]:px-1.5"
      />
      <p aria-live="polite" className="text-xs font-medium text-muted">
        {STRATEGIES[plan.strategy].blurb}
      </p>
    </div>
    <div className="flex flex-col gap-2 px-1">
      <p id="plan-extra" className="text-[13px] font-semibold text-muted">
        Pay extra each month
      </p>
      <ChipGroup
        type="single"
        aria-labelledby="plan-extra"
        value={String(plan.extra)}
        onValueChange={value => plan.setExtra(Number(value))}
        options={EXTRA_OPTIONS}
        columns={compact ? 2 : undefined}
      />
    </div>
    <PlanFigures plan={plan} />
    {plan.applyLabel ? (
      <Button variant="accent" size="lg" onClick={plan.apply} loading={plan.applying}>
        {plan.applyLabel}
      </Button>
    ) : null}
  </section>
);
