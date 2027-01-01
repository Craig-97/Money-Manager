import { formatDayMonth } from '~/lib/dates';
import { Spending } from '../../../hooks';
import { Change } from '../Change';

interface ComparedProps {
  spending: Spending;
  // The figure's own change, or null when there's no cycle to compare with
  change: number | null;
  className: string;
}

/*
 * A figure against the cycle before, by the same point while the cycle isn't over. The cycle
 * history starts in says where its payments start instead.
 */
export const Compared = ({ spending: { cycle }, change, className }: ComparedProps) => {
  if (cycle.recordedFrom) return <>Payments since {formatDayMonth(cycle.recordedFrom)}</>;
  if (change === null) return null;
  return (
    <Change
      change={change}
      against={cycle.current ? 'last cycle at this point' : 'the cycle before'}
      className={className}
    />
  );
};
