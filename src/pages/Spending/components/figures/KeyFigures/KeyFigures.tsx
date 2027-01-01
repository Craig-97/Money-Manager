import { Repeat, ShoppingBag } from 'lucide-react';
import { FigureGrid, FigureTile, HeroFigure } from '~/components/figures';
import { formatMoney, plural } from '~/lib/format';
import { Spending } from '../../../hooks';
import { Compared } from '../Compared';
import { UsualCycle } from '../UsualCycle';

const strong = 'num font-bold text-text';

/* Desktop: what was spent, how it splits, and what a cycle usually comes to */
export const KeyFigures = ({ spending }: { spending: Spending }) => {
  const { cycle, total, change, oneOff, oneOffChange, recurring, recurringCount } = spending;

  return (
    <FigureGrid>
      <HeroFigure title={cycle.current ? 'Spent so far' : 'Spent'} figure={formatMoney(total)}>
        <Compared spending={spending} change={change} className="num font-bold text-hero-text" />
      </HeroFigure>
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
    </FigureGrid>
  );
};
