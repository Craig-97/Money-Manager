import { AlertTriangle } from 'lucide-react';
import { AccountBeforePayday } from '~/lib/accounts';
import { formatShortDate, isSameDay } from '~/lib/dates';
import { formatBalance } from '~/lib/format';
import { BelowZeroText } from '../BelowZeroText';

/*
 * The warning at the top of an account's list when it's already below £0, or would go below
 * before payday. Nothing when it stays above.
 */
export const BeforePaydayWarning = ({ row, today }: { row: AccountBeforePayday; today: Date }) => {
  const { account, lowest, belowFrom } = row;

  const warningOf = () => {
    if (account.balance < 0)
      return {
        headline: (
          <>
            Already below £0{' '}
            <span className="whitespace-nowrap">({formatBalance(account.balance)})</span>
          </>
        ),
        // And going further down before payday
        rest:
          lowest && lowest.amount < account.balance
            ? `Move money in to cover it before ${formatShortDate(lowest.date, today)}, when it goes down to ${formatBalance(lowest.amount)}.`
            : 'Move money in to cover it.'
      };
    if (belowFrom && lowest) {
      // With two dates in the headline, it says which one
      const before = isSameDay(belowFrom, lowest.date) ? 'then' : formatShortDate(belowFrom, today);
      return {
        headline: <BelowZeroText from={belowFrom} lowest={lowest} today={today} />,
        rest: `Move money in ${isSameDay(belowFrom, today) ? 'today' : `before ${before}`}.`
      };
    }
    return null;
  };
  const warning = warningOf();
  if (!warning) return null;

  return (
    <p className="mb-1 flex items-start gap-2.5 rounded-2xl bg-warn-bg px-3.5 py-3 text-[13px] leading-[1.45] font-semibold text-warn">
      <AlertTriangle size={16} className="mt-px shrink-0" aria-hidden="true" />
      <span>
        <b>{warning.headline}.</b> {warning.rest}
      </span>
    </p>
  );
};
