import { ChevronRight } from 'lucide-react';
import { DebtsIcon } from '~/components/icons';
import { PageLink } from '~/components/ui';
import { ROUTES } from '~/constants';
import { formatMoney, plural } from '~/lib/format';
import { Accounts } from '../../hooks';

/* What's left on the debts, by name, opening the Debts page */
export const OwedRow = ({ accounts: { debts, totals } }: { accounts: Accounts }) => (
  <PageLink
    page="debts"
    to={ROUTES.debts}
    className="flex min-h-16 items-center gap-3.5 rounded-2xl px-2 text-text no-underline transition-colors hover:bg-hover">
    <span
      aria-hidden="true"
      className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2">
      <DebtsIcon size={17} />
    </span>
    <span className="flex min-w-0 grow flex-col gap-0.5">
      <span className="text-[15px] font-bold">{plural(debts.length, 'debt')}</span>
      <span className="text-xs font-semibold [overflow-wrap:anywhere] text-muted">
        {debts.map(debt => debt.name).join(', ')}
      </span>
    </span>
    <span className="shrink-0 num text-[15px] font-extrabold text-expense md:text-[17px]">
      −{formatMoney(totals.owed)}
    </span>
    <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
  </PageLink>
);
