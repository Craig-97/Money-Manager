import { Fragment } from 'react';
import { AccountBeforePayday } from '~/lib/accounts';
import { cn } from '~/lib/cn';
import { formatBalance, formatMoney } from '~/lib/format';

/* The sum's parts in order. Money coming in is only there when some is, as most accounts have none. */
const sumParts = ({ account, comesIn, goesOut, left }: AccountBeforePayday) => [
  {
    sign: null,
    label: 'Balance',
    value: formatBalance(account.balance),
    below: account.balance < 0
  },
  ...(comesIn > 0
    ? [{ sign: '+', label: 'Comes in', value: formatMoney(comesIn), below: false }]
    : []),
  { sign: '−', label: 'Goes out', value: formatMoney(goesOut), below: false },
  { sign: '=', label: 'Left', value: formatBalance(left), below: left < 0 }
];

/*
 * An account's sum before payday: its balance, plus what comes in, less what goes out, leaving
 * what's left. Across a wide row as columns; otherwise in boxes under the name. An overdrawn
 * balance is red, as Left is when it's below £0.
 */
export const AccountBeforeSum = ({
  row,
  across
}: {
  row: AccountBeforePayday;
  across: boolean;
}) => {
  const parts = sumParts(row);
  const amountClasses = (below: boolean) =>
    cn('num font-extrabold whitespace-nowrap', below && 'text-expense');

  if (across)
    return parts.map(({ sign, label, value, below }) => (
      <Fragment key={label}>
        {sign ? (
          <span aria-hidden="true" className="w-3.5 shrink-0 text-center font-bold text-muted">
            {sign}
          </span>
        ) : null}
        <span className="flex w-28 shrink-0 flex-col items-end gap-0.5">
          <span className={cn('text-xs', sign === '=' ? 'text-accent-text' : 'text-muted')}>
            {sign === '=' ? 'Left at payday' : label}
          </span>
          <span className={cn(amountClasses(below), 'text-base')}>{value}</span>
        </span>
      </Fragment>
    ));

  return (
    // Four boxes don't fit across a phone, so they go two by two
    <span
      className={cn(
        'grid gap-1.5',
        parts.length > 3 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-3'
      )}>
      {parts.map(({ sign, label, value, below }) => (
        <span
          key={label}
          className={cn(
            'flex min-w-0 flex-col gap-1 rounded-2xl px-2.5 py-2',
            sign === '=' ? 'bg-accent-soft' : 'border border-border bg-surface-2'
          )}>
          <span
            className={cn(
              'text-[11px] font-bold',
              sign === '=' ? 'text-accent-text' : 'text-muted'
            )}>
            {sign ? `${sign} ${label}` : label}
          </span>
          <span className={cn(amountClasses(below), 'text-[13px]')}>{value}</span>
        </span>
      ))}
    </span>
  );
};
