import { AccountIcon } from '~/components/accounts';
import { AccountBeforePayday } from '~/lib/accounts';
import { cn } from '~/lib/cn';
import { formatShortDate } from '~/lib/dates';
import { formatBalance, formatMoney } from '~/lib/format';

interface SavingsBeforeRowProps {
  row: AccountBeforePayday;
  today: Date;
  isDesktop: boolean;
}

type Movement = AccountBeforePayday['movements'][number];

const paidInText = ({ payment, other }: Movement) =>
  `${payment.name}${other ? ` from ${other.name}` : ''}`;

/* One savings account before payday: what's paid into it by then, and what it comes to */
export const SavingsBeforeRow = ({ row, today, isDesktop }: SavingsBeforeRowProps) => {
  const paidIn = [
    ...row.movements
      .filter(item => item.amount > 0)
      .map(item => `${paidInText(item)} on ${formatShortDate(item.date, today)}`),
    // Counted in the next cycle, so it isn't in the figures here
    ...row.onPayday
      .filter(item => item.amount > 0)
      .map(item => `${paidInText(item)} on payday (+${formatMoney(item.amount)}), next cycle`)
  ];
  const change = row.comesIn ? `+${formatMoney(row.comesIn)}` : '';

  return (
    <div
      className={cn(
        'flex min-h-[72px] items-center',
        isDesktop ? 'gap-3.5 px-2' : 'gap-3 px-2.5 py-2'
      )}>
      <AccountIcon account={row.account} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-bold [overflow-wrap:anywhere]">{row.account.name}</span>
        <span className="text-xs leading-[1.35] font-semibold [overflow-wrap:anywhere] text-muted">
          {paidIn.join(', ') || 'Nothing moves before payday'}
        </span>
      </span>
      {isDesktop ? (
        <>
          <span className="w-[130px] shrink-0 text-right num text-[15px] font-extrabold text-income">
            {change}
          </span>
          <span className="flex w-[170px] shrink-0 flex-col items-end gap-0.5">
            <span className="num text-[17px] font-extrabold whitespace-nowrap">
              {formatBalance(row.left)}
            </span>
            <span className="text-xs font-semibold text-muted">at payday</span>
          </span>
        </>
      ) : (
        <span className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="num text-[15px] font-extrabold whitespace-nowrap">
            {formatBalance(row.left)}
          </span>
          {change ? <span className="num text-xs font-bold text-income">{change}</span> : null}
        </span>
      )}
    </div>
  );
};
