import { CalendarDays, CreditCard, TrendingUp } from 'lucide-react';
import { FigureGrid, FigureTile, HeroFigure, PhoneFigures } from '~/components/figures';
import { formatLongMonthYear, formatShortDate } from '~/lib/dates';
import { formatBalance, formatMoney, plural } from '~/lib/format';
import { signedMoney, YEAR } from '../../forecastModel';
import { Forecast } from '../../hooks';

const TITLES = {
  year: 'In 12 months',
  now: 'Free to spend now',
  payday: 'Payday balance',
  left: 'Left over each month'
};

interface ForecastFiguresProps {
  forecast: Forecast;
  compact: boolean;
}

/*
 * The forecast's key figures: the balance in a year, what's free to spend now and once paid, and
 * what each month adds. On a phone they share one card.
 */
export const ForecastFigures = ({ forecast, compact }: ForecastFiguresProps) => {
  const { summary, projection, months, cycle, today, bankBalance } = forecast;
  const { net, yearly } = projection;
  const year = {
    title: TITLES.year,
    figure: formatBalance(projection.inAYear),
    pill: signedMoney(projection.savedInAYear, { whole: true }),
    children: `By ${formatLongMonthYear(months[YEAR].month)}, before payday`
  };
  const now = formatBalance(summary.freeToSpend);
  const payday = formatBalance(summary.onPayday);

  if (compact) {
    return (
      <PhoneFigures
        {...year}
        others={[
          { title: TITLES.now, figure: now },
          { title: TITLES.payday, figure: payday },
          { title: TITLES.left, figure: signedMoney(net) }
        ]}
      />
    );
  }

  return (
    <FigureGrid>
      <HeroFigure {...year} />
      <FigureTile Icon={CreditCard} title={TITLES.now} figure={now}>
        <span className="num font-bold text-text">{formatBalance(bankBalance)}</span> bank balance
      </FigureTile>
      <FigureTile Icon={CalendarDays} title={TITLES.payday} figure={payday}>
        {formatShortDate(cycle.end, today)}, in {plural(summary.daysToPayday, 'day')}
      </FigureTile>
      <FigureTile
        Icon={TrendingUp}
        title={TITLES.left}
        figure={signedMoney(net)}
        tone={net < 0 ? 'expense' : 'income'}>
        {yearly ? (
          <>
            {yearly < 0 ? 'Before' : 'Plus'}{' '}
            <span className="num font-bold text-text">{formatMoney(yearly)}</span> a year in yearly
            payments
          </>
        ) : (
          'After what you spend'
        )}
      </FigureTile>
    </FigureGrid>
  );
};
