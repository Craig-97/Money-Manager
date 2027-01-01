import { ArrowDown, CalendarDays, Wallet } from 'lucide-react';
import { FigureGrid, FigureTile, HeroFigure, PhoneFigures } from '~/components/figures';
import { daysBetween, formatShortDate } from '~/lib/dates';
import { formatBalance, formatMoney, plural } from '~/lib/format';
import { Accounts } from '../../hooks';

const TITLES = {
  left: 'Left at payday',
  now: 'Balance now',
  comesIn: 'Comes in',
  goesOut: 'Goes out',
  onPayday: 'On payday'
};

interface BeforePaydayFiguresProps {
  accounts: Accounts;
  compact: boolean;
}

/*
 * Before payday's key figures, for the accounts to spend from that count in free to spend: what
 * they have left once their own payments go out, what that starts from, and the pay that follows.
 * Money moving between them doesn't change it. On a phone they share one card.
 */
export const BeforePaydayFigures = ({ accounts: model, compact }: BeforePaydayFiguresProps) => {
  const { beforePayday, paidInto, cycle, today } = model;
  const { now, comesIn, goesOut, monthlyIncome, counted } = beforePayday;
  const payday = formatShortDate(cycle.end, today);
  const left = formatBalance(beforePayday.left);
  const pill = plural(Math.max(0, daysBetween(today, cycle.end)), 'day');
  const across = `Across ${plural(counted.length, 'spending account')}, by ${payday}`;
  const pay = monthlyIncome > 0 ? `+${formatMoney(monthlyIncome)}` : formatMoney(0);

  if (compact) {
    return (
      <PhoneFigures
        title={TITLES.left}
        figure={left}
        pill={pill}
        others={[
          { title: TITLES.now, figure: formatBalance(now) },
          ...(comesIn > 0 ? [{ title: TITLES.comesIn, figure: `+${formatMoney(comesIn)}` }] : []),
          { title: TITLES.goesOut, figure: `−${formatMoney(goesOut)}` },
          { title: TITLES.onPayday, figure: pay }
        ]}>
        {across}
      </PhoneFigures>
    );
  }

  return (
    <FigureGrid>
      <HeroFigure title={TITLES.left} figure={left} pill={pill}>
        {across}
      </HeroFigure>
      <FigureTile Icon={Wallet} title={TITLES.now} figure={formatBalance(now)}>
        {comesIn > 0 ? (
          <>
            Plus <span className="num font-bold text-text">{formatMoney(comesIn)}</span> coming in
          </>
        ) : (
          'In the same accounts today'
        )}
      </FigureTile>
      <FigureTile Icon={ArrowDown} title={TITLES.goesOut} figure={formatMoney(goesOut)}>
        Before {payday}
      </FigureTile>
      <FigureTile Icon={CalendarDays} title={TITLES.onPayday} figure={pay}>
        {monthlyIncome > 0 && paidInto ? (
          <>
            Pay into <span className="font-bold text-text">{paidInto.name}</span>
          </>
        ) : (
          'No pay set'
        )}
      </FigureTile>
    </FigureGrid>
  );
};
