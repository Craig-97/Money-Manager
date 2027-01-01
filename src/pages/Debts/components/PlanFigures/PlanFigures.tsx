import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { PayoffPlan } from '../../hooks';

/* What the plan costs a month, the interest still to pay and when it clears everything */
export const PlanFigures = ({ plan }: { plan: PayoffPlan }) => {
  const { monthly, monthlySub, interest, saved, freeBy, sooner } = plan.figures;
  const rows = [
    { title: 'Each month', figure: formatMoney(monthly), note: monthlySub },
    { title: 'Interest to pay', figure: formatMoney(interest), note: saved },
    { title: 'Debt-free', figure: freeBy, note: sooner, isMain: true }
  ];

  return (
    <dl
      aria-label="This plan"
      aria-live="polite"
      role="group"
      className="mt-auto flex flex-col gap-3 border-t border-border px-1 pt-4">
      {rows.map(({ title, figure, note, isMain }) => (
        <div key={title} className="flex items-baseline justify-between gap-3">
          <dt className={cn('text-sm', isMain ? 'font-bold' : 'font-medium text-muted')}>
            {title}
          </dt>
          <dd className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
            <span className="text-xs font-semibold text-muted">{note}</span>
            <span className={cn('num font-extrabold', isMain ? 'text-xl' : 'text-[15px]')}>
              {figure}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
};
