import { SegmentedControl } from '~/components/ui';
import { MEDIA } from '~/constants';
import { Budget } from '~/hooks/useBudget';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { ACCOUNTS_VIEWS, AccountsViewState, useAccounts } from '../../hooks';
import { AccountAlerts } from '../AccountAlerts';
import { BalancesContent } from '../BalancesContent';
import { BeforePaydayContent } from '../BeforePaydayContent';

/*
 * The page once the budget has loaded: Balances, or with more than one account to spend from,
 * Before payday too. Only one layout is rendered. The desktop header holds the view switch; on a
 * phone it sits at the top of the page.
 */
export const AccountsContent = ({
  budget,
  views
}: {
  budget: Budget;
  views: AccountsViewState;
}) => {
  const model = useAccounts(budget);
  const isDesktop = useMediaQuery(MEDIA.desktop);
  const View = views.view === 'before' ? BeforePaydayContent : BalancesContent;

  return (
    <section aria-label="Accounts" className="flex flex-col gap-3.5 md:gap-4">
      {views.several && !isDesktop ? (
        <SegmentedControl
          aria-label="Accounts view"
          value={views.view}
          onValueChange={views.setView}
          options={ACCOUNTS_VIEWS}
          fullWidth
        />
      ) : null}
      <AccountAlerts />
      <View accounts={model} isDesktop={isDesktop} />
    </section>
  );
};
