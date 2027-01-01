import { ChevronRight } from 'lucide-react';
import { PageLink } from '~/components/ui';
import { ROUTES } from '~/constants';
import { Account } from '~/lib/accounts';
import { formatBalance, formatMoney } from '~/lib/format';
import { Accounts } from '../../hooks';
import { AccountGroup } from '../AccountGroup';
import { AccountRow } from '../AccountRow';
import { BalanceFigures } from '../BalanceFigures';
import { MobileAccountRow } from '../MobileAccountRow';
import { NoSavings } from '../NoSavings';
import { OwedRow } from '../OwedRow';

/*
 * The Balances view: everything you have and what counts in free to spend, then the accounts to
 * spend from, savings and what's owed, each in a list of its own.
 */
export const BalancesContent = ({
  accounts: model,
  isDesktop
}: {
  accounts: Accounts;
  isDesktop: boolean;
}) => {
  const { today, spending, savings, debts, totals, several } = model;

  const rowFor = (account: Account) => {
    const shared = { account, today, several, belowFrom: model.belowFromOf(account) };
    return isDesktop ? (
      <AccountRow
        key={account.id}
        {...shared}
        onCounts={counts => model.setCounts(account, counts)}
      />
    ) : (
      <MobileAccountRow key={account.id} {...shared} />
    );
  };

  return (
    <>
      <BalanceFigures accounts={model} compact={!isDesktop} />

      <AccountGroup
        id="accounts-spending"
        title="Spending"
        compact={!isDesktop}
        aside={<span className="num">{formatBalance(totals.spending)}</span>}>
        {spending.map(rowFor)}
      </AccountGroup>

      <AccountGroup
        id="accounts-savings"
        title="Savings"
        compact={!isDesktop}
        aside={
          savings.length ? <span className="num">{formatBalance(totals.savings)}</span> : null
        }>
        {savings.length ? savings.map(rowFor) : <NoSavings />}
      </AccountGroup>

      {debts.length ? (
        <AccountGroup
          id="accounts-owed"
          title="Owed"
          compact={!isDesktop}
          aside={
            isDesktop ? (
              <PageLink
                page="debts"
                to={ROUTES.debts}
                className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-bold text-accent-text no-underline hover:bg-hover">
                Open Debts
                <ChevronRight size={15} aria-hidden="true" />
              </PageLink>
            ) : (
              <span className="num">−{formatMoney(totals.owed)}</span>
            )
          }>
          <OwedRow accounts={model} />
        </AccountGroup>
      ) : null}
    </>
  );
};
