import { CalendarClock, CalendarDays, RefreshCw } from 'lucide-react';
import { FigureGrid, FigureTile, HeroFigure, PhoneFigures } from '~/components/figures';
import { ApproximatelyEqual } from '~/components/payments';
import { formatLongMonthYear, formatShortDate } from '~/lib/dates';
import { formatMoney, plural } from '~/lib/format';
import { Recurring } from '../../hooks';
import { namesText, signedTotal } from '../../recurringModel';

const strong = 'font-bold text-text';
const onPurple = 'text-hero-muted';

const TITLES = {
  monthly: 'Monthly recurring',
  stillToPay: 'Still to pay before payday',
  biggest: 'Biggest month ahead',
  yearly: 'Quarterly and yearly'
};

interface KeyFiguresProps {
  recurring: Recurring;
  compact?: boolean;
}

/*
 * What recurring payments come to a month, what's left before payday, the month that will cost the
 * most, and a year of the quarterly and yearly ones. On a phone they share one card.
 */
export const KeyFigures = ({ recurring, compact = false }: KeyFiguresProps) => {
  const { totals, payShare, biggestMonth, nextYearly, cycle, today } = recurring;
  const monthly = signedTotal(totals.monthly);
  const stillToPay = signedTotal(totals.stillToPay);
  const biggest = formatMoney(biggestMonth?.amount ?? 0);
  const yearly = signedTotal(-totals.annual);

  const aboutMonthly = (
    <>
      {plural(totals.count, 'payment')}
      {payShare === null ? null : (
        <>
          {' '}
          · <span className="num font-bold text-hero-text">{payShare}%</span> of your pay
        </>
      )}
    </>
  );

  if (compact) {
    return (
      <PhoneFigures
        title={TITLES.monthly}
        figure={monthly}
        mark={<ApproximatelyEqual averaged={totals.averaged} hint={false} className={onPurple} />}
        others={[
          { title: TITLES.stillToPay, figure: stillToPay },
          { title: TITLES.biggest, figure: biggest },
          { title: TITLES.yearly, figure: yearly, unit: '/yr' }
        ]}>
        {aboutMonthly}
      </PhoneFigures>
    );
  }

  return (
    <FigureGrid>
      <HeroFigure
        title={TITLES.monthly}
        figure={monthly}
        mark={
          totals.averaged.length ? (
            <ApproximatelyEqual averaged={totals.averaged} className={onPurple} />
          ) : null
        }
        unit="/mo">
        {aboutMonthly}
      </HeroFigure>
      <FigureTile Icon={CalendarDays} title={TITLES.stillToPay} figure={stillToPay}>
        {plural(totals.inCycle, 'payment')} by {formatShortDate(cycle.end, today)}
      </FigureTile>
      <FigureTile Icon={CalendarClock} title={TITLES.biggest} figure={biggest}>
        {biggestMonth ? (
          <>
            <span className={strong}>{formatLongMonthYear(biggestMonth.month)}</span>
            {biggestMonth.yearly.length ? `, with ${namesText(biggestMonth.yearly)}` : null}
          </>
        ) : (
          'Nothing set to go out'
        )}
      </FigureTile>
      <FigureTile Icon={RefreshCw} title={TITLES.yearly} figure={yearly} unit="/yr">
        {nextYearly ? (
          <>
            {nextYearly.dueDate! < today ? 'Overdue' : 'Next'}:{' '}
            <span className={strong}>{nextYearly.name}</span>,{' '}
            {formatShortDate(nextYearly.dueDate!, today)}
          </>
        ) : (
          'None set'
        )}
      </FigureTile>
    </FigureGrid>
  );
};
