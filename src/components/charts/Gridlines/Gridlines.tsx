import { axisLabel } from '~/lib/charts';
import { cn } from '~/lib/cn';

interface GridlinesProps {
  // The amounts to draw a line at, and the one at the top of the chart
  lines: number[];
  max: number;
  compact: boolean;
}

/* A chart's lines across, each with its amount on the left */
export const Gridlines = ({ lines, max, compact }: GridlinesProps) =>
  lines.map(value => (
    <div
      key={value}
      aria-hidden="true"
      style={{ bottom: `${(value / max) * 100}%` }}
      className="absolute inset-x-0">
      <div className="border-t border-border" />
      <span
        className={cn(
          'absolute -translate-y-1/2 text-right num text-[11px] font-semibold text-faint',
          compact ? '-left-10 w-8' : '-left-12 w-9'
        )}>
        {axisLabel(value)}
      </span>
    </div>
  ));
