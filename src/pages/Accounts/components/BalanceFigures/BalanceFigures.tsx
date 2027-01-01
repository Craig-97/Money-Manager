import { CreditCard, PiggyBank, Wallet } from 'lucide-react';
import { FigureGrid, FigureTile, HeroFigure, PhoneFigures } from '~/components/figures';
import { formatBalance, formatMoney, plural } from '~/lib/format';
import { Accounts } from '../../hooks';

const TITLES = {
  everything: 'Everything you have',
  spending: 'Spending',
  savings: 'Savings',
  counted: 'Counted in free to spend'
};

interface BalanceFiguresProps {
  accounts: Accounts;
  compact: boolean;
}

/*
 * Balances' key figures: every account less what's left on debts, what's in each kind, and what
 * counts in free to spend, which is the dashboard's bank balance. On a phone they share one card.
 */
export const BalanceFigures = ({ accounts: model, compact }: BalanceFiguresProps) => {
  const { accounts, spending, savings, totals } = model;
  const everything = formatBalance(totals.netWorth);
  const owes = totals.owed > 0;
  const pill = owes ? 'After debts' : undefined;
  const across = (
    <>
      {plural(accounts.length, 'account')}
      {owes ? (
        <>
          , after <span className="num font-bold text-hero-text">{formatMoney(totals.owed)}</span>{' '}
          you owe
        </>
      ) : null}
    </>
  );

  if (compact) {
    return (
      <PhoneFigures
        title={TITLES.everything}
        figure={everything}
        pill={pill}
        others={[
          { title: TITLES.spending, figure: formatBalance(totals.spending) },
          { title: TITLES.savings, figure: formatBalance(totals.savings) },
          { title: TITLES.counted, figure: formatBalance(totals.counted) }
        ]}>
        {across}
      </PhoneFigures>
    );
  }

  return (
    <FigureGrid>
      <HeroFigure title={TITLES.everything} figure={everything} pill={pill}>
        {across}
      </HeroFigure>
      <FigureTile Icon={Wallet} title={TITLES.spending} figure={formatBalance(totals.spending)}>
        {plural(spending.length, 'account')}
      </FigureTile>
      <FigureTile Icon={PiggyBank} title={TITLES.savings} figure={formatBalance(totals.savings)}>
        {savings.length ? plural(savings.length, 'account') : 'None yet'}
      </FigureTile>
      <FigureTile Icon={CreditCard} title={TITLES.counted} figure={formatBalance(totals.counted)}>
        The <span className="font-bold text-text">Bank balance</span> on your dashboard
      </FigureTile>
    </FigureGrid>
  );
};
