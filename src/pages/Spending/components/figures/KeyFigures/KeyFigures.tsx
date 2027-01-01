import { Repeat, ShoppingBag } from 'lucide-react';
import { HeroTile } from '~/components/ui';
import { formatMoney, plural } from '~/lib/format';
import { Spending } from '../../../hooks';
import { Compared } from '../Compared';
import { FigureTile } from '../FigureTile';
import { UsualCycle } from '../UsualCycle';

const strong = 'num font-bold text-text';

/* Desktop: what was spent, how it splits, and what a cycle usually comes to */
export const KeyFigures = ({ spending }: { spending: Spending }) => {
  const { cycle, total, change, oneOff, oneOffChange, recurring, recurringCount } = spending;

  return (
    <section
      aria-label="Key figures"
      className="grid gap-4 min-[35rem]:grid-cols-2 min-[68.8125rem]:grid-cols-4">
      <HeroTile size="sm" as="section" className="min-w-0 gap-3 border border-hero-bg">
        <h2 className="relative flex h-8 items-center text-[13px] font-semibold text-hero-muted">
          {cycle.current ? 'Spent so far' : 'Spent'}
        </h2>
        <p className="relative num text-[32px] leading-none font-extrabold">{formatMoney(total)}</p>
        <p className="relative mt-auto text-[13px] font-medium text-hero-muted">
          <Compared spending={spending} change={change} className="num font-bold text-hero-text" />
        </p>
      </HeroTile>
      <FigureTile Icon={ShoppingBag} title="One-off" figure={formatMoney(oneOff)}>
        <Compared spending={spending} change={oneOffChange} className={strong} />
      </FigureTile>
      <FigureTile Icon={Repeat} title="Recurring" figure={formatMoney(recurring)}>
        {spending.yearly ? (
          <>
            Includes <span className={strong}>{formatMoney(spending.yearly)}</span>{' '}
            {spending.yearlyOnly ? 'yearly' : 'quarterly or yearly'}
          </>
        ) : (
          plural(recurringCount, 'payment')
        )}
      </FigureTile>
      <UsualCycle spending={spending} />
    </section>
  );
};
