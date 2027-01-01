import { axisLabel } from '~/lib/charts';
import { cn } from '~/lib/cn';

interface GridlinesProps {
  // The amounts to draw a line at, and the ones at the top and bottom of the chart
  lines: number[];
  max: number;
  min?: number;
  compact: boolean;
}

/* A chart's lines across, each with its amount on the left */
export const Gridlines = ({ lines, max, min = 0, compact }: GridlinesProps) =>
  lines.map(value => (
    <div
      key={value}
      aria-hidden="true"
      style={{ bottom: `${((value - min) / (max - min)) * 100}%` }}
      className="absolute inset-x-0">
      {/* £0 stands out once the chart goes below it */}
      <div className={cn('border-t', min < 0 && !value ? 'border-faint' : 'border-border')} />
      <span
        className={cn(
          'absolute right-full -translate-y-1/2 num text-[11px] font-semibold whitespace-nowrap text-faint',
          compact ? 'mr-2' : 'mr-3'
        )}>
        {axisLabel(value)}
      </span>
    </div>
  ));
