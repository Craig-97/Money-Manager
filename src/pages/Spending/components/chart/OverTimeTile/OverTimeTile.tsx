import { useState } from 'react';
import { SegmentedControl } from '~/components/ui';
import { cn } from '~/lib/cn';
import { Spending } from '../../../hooks';
import { RECENT_CYCLES } from '../../../spendingModel';
import { tileClasses, tileTitle } from '../../tileClasses';
import { CyclesChart } from '../CyclesChart';
import { DayByDayChart } from '../DayByDayChart';

const VIEWS = [
  { value: 'days' as const, label: 'Day by day' },
  { value: 'cycles' as const, label: `Last ${RECENT_CYCLES} cycles` }
];

interface OverTimeTileProps {
  spending: Spending;
  compact?: boolean;
}

/* Spending day by day or cycle by cycle, and what was paid that isn't counted as spent */
export const OverTimeTile = ({ spending, compact = false }: OverTimeTileProps) => {
  const [view, setView] = useState<'days' | 'cycles'>('days');

  return (
    <section aria-labelledby="spending-over-time" className={cn(tileClasses(compact), 'gap-4')}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h2 id="spending-over-time" className={tileTitle(compact)}>
          Over time
        </h2>
        <SegmentedControl
          aria-label="Show spending"
          value={view}
          onValueChange={setView}
          options={VIEWS}
        />
      </div>
      {/* A new cycle starts from its own latest day */}
      {view === 'days' ? (
        <DayByDayChart key={spending.cycle.start.getTime()} spending={spending} compact={compact} />
      ) : (
        <CyclesChart spending={spending} compact={compact} />
      )}
      {spending.notCounted ? (
        <p className="border-t border-border px-1 pt-3 text-xs font-semibold text-muted">
          Not counted: {spending.notCounted}
        </p>
      ) : null}
    </section>
  );
};
