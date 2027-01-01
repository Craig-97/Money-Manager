import { formatMoney } from '~/lib/format';
import { Tooltip } from '../../ui';

export interface CategorySlice {
  category: string;
  label: string;
  amount: number;
  // Of the whole bar, 0 to 1
  share: number | null;
  colour: string | null;
}

interface CategoryBarProps {
  'aria-label': string;
  slices: CategorySlice[];
  // What each amount is for, when it isn't clear from the page: "a month"
  per?: string;
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

/* Money out by category as one bar, a slice each. Hovering or focusing a slice names it. */
export const CategoryBar = ({ 'aria-label': label, slices, per }: CategoryBarProps) => (
  <div role="group" aria-label={label} className="group flex h-7 items-center gap-[3px]">
    {slices.map(item => {
      const after = `${per ? ` ${per}` : ''} · ${percent(item.share!)}`;
      return (
        <Tooltip
          key={item.category}
          side="top"
          tone="card"
          label={
            <>
              <span className="font-bold">{item.label}</span>
              <span>
                <span className="num font-bold">{formatMoney(item.amount)}</span>
                {after}
              </span>
            </>
          }>
          <span
            tabIndex={0}
            aria-label={`${item.label}, ${formatMoney(item.amount)}${per ? ` ${per}` : ''}, ${percent(item.share!)}`}
            style={{ flex: `${item.share} 1 0` }}
            className="group/slice flex h-full min-w-1.5 items-center rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent">
            {/* Hovering the bar fades the other slices */}
            <span
              className="block h-3.5 w-full rounded transition-opacity group-hover:opacity-35 group-hover/slice:opacity-100 group-focus-visible/slice:opacity-100"
              style={{ background: item.colour! }}
            />
          </span>
        </Tooltip>
      );
    })}
  </div>
);
