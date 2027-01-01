import { ArrowDown, ArrowUp } from 'lucide-react';
import { formatMoney } from '~/lib/format';
import { CategorySpend } from '../../../spendingModel';

/* How a category moved since the cycle before: up or down by how much, "New" or "Same" */
export const CategoryChange = ({ change, isNew }: Pick<CategorySpend, 'change' | 'isNew'>) => {
  if (change === null) return null;
  if (isNew) return 'New';
  if (!change) return 'Same';
  const Arrow = change > 0 ? ArrowUp : ArrowDown;
  return (
    <span className="inline-flex items-center gap-0.5">
      <Arrow size={12} strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{change > 0 ? 'up' : 'down'} </span>
      <span className="num">{formatMoney(Math.abs(change))}</span>
    </span>
  );
};
