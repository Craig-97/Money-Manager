import { Calendar, CalendarDays, Wallet } from 'lucide-react';
import { FigureGrid, FigureTile, HeroFigure, PhoneFigures } from '~/components/figures';
import { formatShortDate } from '~/lib/dates';
import { clearedText } from '~/lib/debts';
import { formatMoney, plural } from '~/lib/format';
import { Debts } from '../../hooks';

const TITLES = {
  left: 'Left to pay',
  free: 'Debt-free',
  monthly: 'Each month',
  due: 'Due before payday'
};

interface DebtFiguresProps {
  debts: Debts;
  compact: boolean;
}

/*
 * The debts' key figures: what's left and how much is paid off, when they're all cleared as things
 * are, what they cost a month and what's due before payday. On a phone they share one card.
 */
export const DebtFigures = ({ debts: model, compact }: DebtFiguresProps) => {
  const { totals, base, interest, paidThisCycle, dueBeforePayday, dueTotal, today } = model;
  // After payday when there's nothing due before it
  const next = dueBeforePayday[0] ?? model.dueAfterPayday[0];
  const left = formatMoney(totals.left);
  const pill = `${Math.round(totals.paidOffShare * 100)}% paid off`;
  // Everything's already paid off
  const isFree = base.months === 0;
  const free = isFree ? 'Now' : clearedText(base.months, today);
  const freeNote = {
    never: 'Not cleared at these payments',
    now: 'Everything is paid off',
    later: `In ${plural(base.months ?? 0, 'month')}, as you are now`
  }[base.months === null ? 'never' : isFree ? 'now' : 'later'];
  const paidOff = (
    <>
      <span className="num font-bold text-hero-text">{formatMoney(totals.paidOff)}</span> of{' '}
      <span className="num">{formatMoney(totals.started)}</span> paid off
      {paidThisCycle > 0 ? (
        <>
          , <span className="num font-bold text-hero-text">{formatMoney(paidThisCycle)}</span> since
          payday
        </>
      ) : null}
    </>
  );

  if (compact) {
    return (
      <PhoneFigures
        title={TITLES.left}
        figure={left}
        pill={pill}
        progress={totals.paidOffShare}
        others={[
          { title: TITLES.free, figure: free },
          { title: TITLES.monthly, figure: formatMoney(totals.monthly) },
          { title: TITLES.due, figure: formatMoney(dueTotal) }
        ]}>
        {paidOff}
      </PhoneFigures>
    );
  }

  return (
    <FigureGrid>
      <HeroFigure title={TITLES.left} figure={left} pill={pill} progress={totals.paidOffShare}>
        {paidOff}
      </HeroFigure>
      <FigureTile Icon={Calendar} title={TITLES.free} figure={free}>
        {freeNote}
      </FigureTile>
      <FigureTile Icon={Wallet} title={TITLES.monthly} figure={formatMoney(totals.monthly)}>
        {interest > 0 ? (
          <>
            About{' '}
            <span className="num font-bold text-text">
              {formatMoney(interest, { whole: true })}
            </span>{' '}
            {interest > totals.monthly ? 'a month is added in interest' : 'of it is interest'}
          </>
        ) : (
          'None of it is interest'
        )}
      </FigureTile>
      <FigureTile Icon={CalendarDays} title={TITLES.due} figure={formatMoney(dueTotal)}>
        {next ? (
          <>
            {next.dueDate! < today ? 'Overdue' : 'Next'}:{' '}
            <span className="font-bold [overflow-wrap:anywhere] text-text">{next.name}</span>,{' '}
            {formatShortDate(next.dueDate!, today)}
          </>
        ) : (
          'Nothing due'
        )}
      </FigureTile>
    </FigureGrid>
  );
};
