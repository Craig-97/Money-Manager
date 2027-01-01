import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { PayoffPlan } from '../../hooks';

/* What the plan costs a month, the interest still to pay and when it clears everything */
export const PlanFigures = ({ plan }: { plan: PayoffPlan }) => {
  const { base, plan: payoff, monthly, monthlySub, interest, saved, freeBy, sooner } = plan.figures;
  // Interest on debts that never clear has no total to give, or to compare with
  const interestRow =
    payoff.months === null
      ? { figure: 'Keeps adding up', note: null }
      : { figure: formatMoney(interest), note: base.months === null ? null : saved };
  const rows = [
    { title: 'Each month', figure: formatMoney(monthly), note: monthlySub },
    { title: 'Interest to pay', ...interestRow },
    { title: 'Debt-free', figure: freeBy, note: sooner, isMain: true }
  ];

  return (
    <div
      role="group"
      aria-label="This plan"
      aria-live="polite"
      className="mt-auto border-t border-border px-1 pt-4">
      <dl className="flex flex-col gap-3">
        {rows.map(({ title, figure, note, isMain }) => (
          <div key={title} className="flex items-baseline justify-between gap-3">
            <dt className={cn('shrink-0 text-sm', isMain ? 'font-bold' : 'font-medium text-muted')}>
              {title}
            </dt>
            <dd className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
              {note ? <span className="text-xs font-semibold text-muted">{note}</span> : null}
              <span className={cn('num font-extrabold', isMain ? 'text-xl' : 'text-[15px]')}>
                {figure}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
