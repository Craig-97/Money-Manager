import { belowZeroOn } from '~/lib/accounts';
import { formatShortDate, isSameDay } from '~/lib/dates';
import { formatBalance } from '~/lib/format';

interface BelowZeroTextProps {
  // The first day the account is below £0
  from: Date;
  lowest: { amount: number; date: Date };
  today: Date;
}

/*
 * "Goes below £0 on Fri 23 Oct (−£40.00)", or when more goes out after that day, "Goes below £0 on
 * Mon 5 Oct, down to −£90.00 on Tue 20 Oct".
 */
export const BelowZeroText = ({ from, lowest, today }: BelowZeroTextProps) => {
  const amount = formatBalance(lowest.amount);
  const start = belowZeroOn(from, today);

  return isSameDay(from, lowest.date) ? (
    <>
      {start} <span className="whitespace-nowrap">({amount})</span>
    </>
  ) : (
    <>
      {start}, down to <span className="whitespace-nowrap">{amount}</span> on{' '}
      {formatShortDate(lowest.date, today)}
    </>
  );
};
