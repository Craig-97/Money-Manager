import { ReactNode } from 'react';
import { NextChangeTag } from '~/components/payments';
import { tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatShortDate, inDays } from '~/lib/dates';
import { formatMoney, plural } from '~/lib/format';
import { isInTotals, nextChangeLine, notInTotals } from '~/lib/payments';
import { Recurring } from '../../hooks';
import { DueItem, signedTotal } from '../../recurringModel';
import { ComingUpRow } from '../ComingUpRow';

interface ListProps {
  id: string;
  title: string;
  // Beside the title
  note: ReactNode;
  // Said when there's nothing to list
  empty: string;
  viewAll: { label: string; onClick: () => void } | null;
  // Its rows
  children: ReactNode[];
}

const List = ({ id, title, note, empty, viewAll, children }: ListProps) => (
  <section aria-labelledby={id} className="flex min-w-0 flex-col">
    <div className="flex min-h-9 items-baseline justify-between gap-3 px-1 text-[13px] font-semibold text-muted">
      <h3 id={id}>{title}</h3>
      <p className="text-right text-xs">{note}</p>
    </div>
    {children.length ? (
      <ul className="flex flex-col">{children}</ul>
    ) : (
      <p className="px-1 pt-1 pb-3 text-[13px] font-medium text-muted">{empty}</p>
    )}
    {viewAll ? (
      <button
        type="button"
        onClick={viewAll.onClick}
        className="mt-auto inline-flex h-11 cursor-pointer items-center self-start rounded-full px-3 text-[13px] font-bold text-accent-text hover:bg-hover">
        {viewAll.label}
      </button>
    ) : null}
  </section>
);

// Red and green are left to the payments themselves; here money in only needs telling apart
const amountColour = ({ payment }: DueItem) => {
  if (!isInTotals(payment)) return 'text-muted';
  return payment.type === 'INCOME' ? 'text-income' : undefined;
};

interface ComingUpTileProps {
  recurring: Recurring;
  compact?: boolean;
}

/* What's due this week beside the renewals, a few of each, with the rest in the payments below */
export const ComingUpTile = ({ recurring, compact = false }: ComingUpTileProps) => {
  const { week, renewals, counts, today, showTab } = recurring;
  const size = compact ? 3 : 5;

  return (
    <section
      aria-labelledby="coming-up-title"
      className={cn(tileClasses(compact), '@container gap-2')}>
      <h2 id="coming-up-title" className={cn(tileTitle(compact), 'px-1')}>
        Coming up
      </h2>
      <div className="grid flex-1 gap-3 @min-[34rem]:grid-cols-2 @min-[34rem]:gap-0 [&>*+*]:border-t [&>*+*]:border-border [&>*+*]:pt-3 @min-[34rem]:[&>*+*]:border-t-0 @min-[34rem]:[&>*+*]:border-l @min-[34rem]:[&>*+*]:pt-0 @min-[34rem]:[&>*+*]:pl-5 @min-[34rem]:[&>*:first-child]:pr-5">
        <List
          id="next-seven-days"
          title="Next 7 days"
          note={
            week.items.length ? (
              <>
                {plural(week.items.length, 'payment')} ·{' '}
                <span className="num text-[13px] font-bold text-text">
                  {signedTotal(week.total)}
                </span>
              </>
            ) : null
          }
          empty="Nothing due this week."
          viewAll={
            counts.cycle
              ? { label: 'View all before payday', onClick: () => showTab('cycle') }
              : null
          }>
          {week.items.slice(0, size).map(item => (
            <ComingUpRow
              key={`${item.payment.id}-${item.date.getTime()}`}
              payment={item.payment}
              line={`${formatShortDate(item.date, today)} · ${inDays(item.days)}${notInTotals(item.payment)}`}>
              <span className={cn('num text-sm font-bold', amountColour(item))}>
                {item.payment.type === 'INCOME' ? '+' : ''}
                {formatMoney(item.amount)}
              </span>
            </ComingUpRow>
          ))}
        </List>
        <List
          id="renewals"
          title="Renewals"
          note={renewals.length > size ? `Soonest ${size} of ${renewals.length}` : null}
          empty="No renewals set. Choose Renews when you add or edit a policy or contract."
          viewAll={
            renewals.length
              ? { label: 'View all renewals', onClick: () => showTab('renewals') }
              : null
          }>
          {renewals.slice(0, size).map(({ payment, next }) => (
            <ComingUpRow
              key={payment.id}
              payment={payment}
              line={nextChangeLine(payment, { next, today, money: formatMoney(payment.amount) })}>
              <NextChangeTag next={next} today={today} form="when" />
            </ComingUpRow>
          ))}
        </List>
      </div>
    </section>
  );
};
