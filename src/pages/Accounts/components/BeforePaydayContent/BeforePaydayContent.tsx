import { InfoNote } from '~/components/feedback';
import { MEDIA } from '~/constants';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { formatBalance } from '~/lib/format';
import { Accounts } from '../../hooks';
import { AccountBeforeRow } from '../AccountBeforeRow';
import { AccountGroup } from '../AccountGroup';
import { BeforePaydayFigures } from '../BeforePaydayFigures';
import { SavingsBeforeRow } from '../SavingsBeforeRow';

/*
 * The Before payday view: what's left at payday across the accounts to spend from, then each of
 * them in a row that opens to its payments, and savings with what's paid in. Money moving on payday
 * itself is listed in its accounts. The same order on desktop and mobile.
 */
export const BeforePaydayContent = ({
  accounts: model,
  isDesktop
}: {
  accounts: Accounts;
  isDesktop: boolean;
}) => {
  const { beforePayday, today, several } = model;
  const { spending, savings } = beforePayday;
  // Below the wide breakpoint the sum's three columns would squeeze the name to a letter a line.
  // Money coming in adds a fourth, which needs more room; every row then switches together.
  const fourColumns = spending.some(row => row.comesIn > 0);
  const across = useMediaQuery(fourColumns ? MEDIA.extraWide : MEDIA.wide);
  const savingsAtPayday = savings.reduce((total, row) => total + row.left, 0);

  return (
    <>
      <BeforePaydayFigures accounts={model} compact={!isDesktop} />

      <AccountGroup
        id="before-spending"
        title="Spending"
        compact={!isDesktop}
        aside={
          isDesktop ? (
            <span className="text-[13px] font-semibold">Open one to see what goes out of it</span>
          ) : (
            <>
              <span className="num">{formatBalance(beforePayday.left)}</span> left
            </>
          )
        }>
        {spending.map(row => (
          <AccountBeforeRow
            key={row.account.id}
            row={row}
            today={today}
            several={several}
            across={isDesktop && across}
          />
        ))}
      </AccountGroup>

      {savings.length ? (
        <AccountGroup
          id="before-savings"
          title="Savings"
          compact={!isDesktop}
          aside={
            <>
              <span className="num">{formatBalance(savingsAtPayday)}</span> at payday
            </>
          }>
          {savings.map(row => (
            <SavingsBeforeRow key={row.account.id} row={row} today={today} isDesktop={isDesktop} />
          ))}
        </AccountGroup>
      ) : null}

      <InfoNote>
        <b>Moving money between your accounts.</b> When both accounts count in free to spend, a
        transfer doesn’t change free to spend and is left out of your monthly totals.
        {isDesktop ? ' Money paid into savings that don’t count comes off like any payment.' : ''}
      </InfoNote>
    </>
  );
};
