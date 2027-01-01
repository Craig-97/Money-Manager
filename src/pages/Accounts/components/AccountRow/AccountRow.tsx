import { AccountIcon, PendingInterestTag } from '~/components/accounts';
import { Switch } from '~/components/ui';
import {
  Account,
  accountMeta,
  belowZeroOn,
  interestLine,
  isStale,
  updatedText
} from '~/lib/accounts';
import { cn } from '~/lib/cn';
import { formatBalance } from '~/lib/format';
import { useAccountViewStore } from '~/state/accountView';
import { AccountMenu } from '../AccountMenu';
import { PaidIntoTag } from '../PaidIntoTag';

interface AccountRowProps {
  account: Account;
  today: Date;
  // More than one account to spend from: say which one pay lands in
  several: boolean;
  // The first day before payday that it goes below £0, if one does
  belowFrom: Date | null;
  onCounts: (counts: boolean) => void;
}

/*
 * Desktop: one account. Its name opens its view; the switch counts it in free to spend, which
 * where pay lands always is. How old the balance is sits under the name below 1200px.
 */
export const AccountRow = ({ account, today, several, belowFrom, onCounts }: AccountRowProps) => {
  const openView = useAccountViewStore(s => s.openFor);
  const stale = isStale(account, today);
  const interest = interestLine(account, today);
  const meta = accountMeta(account, { several });
  const updated = (
    <span
      className={cn(
        'inline-flex h-[26px] items-center rounded-full border px-2.5 text-xs font-bold whitespace-nowrap',
        stale ? 'border-transparent bg-warn-bg text-warn' : 'border-border bg-surface-2 text-muted'
      )}>
      {updatedText(account, today)}
    </span>
  );

  return (
    <div className="grid min-h-[72px] grid-cols-[minmax(0,1fr)_minmax(120px,auto)_150px_44px] items-center gap-x-4 rounded-2xl px-2 py-2 transition-colors hover:bg-hover min-[75rem]:grid-cols-[minmax(0,1fr)_auto_minmax(130px,auto)_150px_44px]">
      <div className="flex min-w-0 items-center gap-3.5">
        <AccountIcon account={account} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => openView(account.id)}
              className="-my-[11px] block max-w-full cursor-pointer rounded-lg py-[11px] text-left text-[15px] leading-[22px] font-bold [overflow-wrap:anywhere] hover:text-accent-text hover:underline hover:underline-offset-3">
              {account.name}
            </button>
            {several && account.paidInto ? <PaidIntoTag /> : null}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-muted empty:hidden">
            {meta ? <p>{meta}</p> : null}
            {belowFrom ? (
              <p className="font-bold text-warn">{belowZeroOn(belowFrom, today)}</p>
            ) : null}
            {interest?.tone === 'earning' ? (
              <PendingInterestTag
                text={interest.short}
                since={interest.since}
                added={interest.added}
                today={today}
              />
            ) : interest ? (
              <p className="font-bold text-warn">{interest.short}</p>
            ) : null}
          </div>
          <div className="mt-1.5 min-[75rem]:hidden">{updated}</div>
        </div>
      </div>
      <div className="hidden min-[75rem]:block">{updated}</div>
      <span
        className={cn(
          'text-right num text-[17px] font-extrabold whitespace-nowrap',
          // Below £0 is red, as it is before payday
          account.balance < 0 && 'text-expense'
        )}>
        {formatBalance(account.balance)}
      </span>
      <span className="flex items-center justify-end gap-2.5">
        {account.paidInto ? (
          <span className="text-xs font-semibold text-muted">Always counts</span>
        ) : (
          <>
            <span className="text-xs font-semibold text-muted">
              {account.counts ? 'Counts' : 'Kept out'}
            </span>
            <Switch
              checked={account.counts}
              onCheckedChange={onCounts}
              aria-label={`Count ${account.name} in free to spend`}
            />
          </>
        )}
      </span>
      <span className="flex justify-end">
        <AccountMenu account={account} several={several} onCounts={onCounts} />
      </span>
    </div>
  );
};
