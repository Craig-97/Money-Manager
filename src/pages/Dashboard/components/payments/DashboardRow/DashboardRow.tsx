import { Repeat } from 'lucide-react';
import { DebtLeft } from '~/components/debts';
import {
  DueCell,
  greenTagClasses,
  KindTag,
  PaymentRowEnd,
  PaymentRowStart,
  redTagClasses,
  StatusTag
} from '~/components/payments';
import { TableRow } from '~/components/table';
import { MEDIA } from '~/constants';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { isDebt } from '~/lib/debts';
import {
  categoryLabel,
  dueInfo,
  intoText,
  NOT_COUNTED_YET,
  Payment,
  renewalNote,
  scheduleText
} from '~/lib/payments';
import { Dashboard } from '../../../hooks';
import { dashboardColumns } from '../dashboardColumns';
import { isNotCountedYet } from '../paymentText';

interface RowProps {
  payment: Payment;
  dashboard: Dashboard;
}

export const DashboardRow = ({ payment, dashboard }: RowProps) => {
  const { tab, today, cycle, selection, actions } = dashboard;
  const notes = dashboard.notesFor(payment.id);
  const due = dueInfo(payment, { today, cycle });
  const category = categoryLabel(payment.category);
  // Upcoming and One-off have a category column, until it drops below 1101px
  const hasCategoryColumn = useMediaQuery(MEDIA.wide) && tab !== 'recurring';
  // Under the name: where it goes ("Into Joint bills") or its category, unless that has a column,
  // then a renewal coming up: "Insurance · Renews in 22 days"
  const details = [
    intoText(payment) ?? (hasCategoryColumn ? null : category),
    renewalNote(payment, today),
    tab === 'upcoming' && isNotCountedYet(payment, cycle) ? NOT_COUNTED_YET : null
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <TableRow columns={dashboardColumns} selected={selection.selected.has(payment.id)}>
      <PaymentRowStart
        payment={payment}
        checkboxId={`payment-${tab}-${payment.id}`}
        selection={selection}
        notes={notes}
        timesDue={tab === 'upcoming' ? { cycle, today } : null}>
        {/* A debt says what's left, as on Recurring */}
        {isDebt(payment) ? (
          <DebtLeft debt={payment} className="mt-[5px] text-xs font-medium text-muted" />
        ) : details ? (
          <p className="mt-0.5 text-xs font-medium text-muted">{details}</p>
        ) : null}
      </PaymentRowStart>

      {tab === 'upcoming' ? (
        <>
          <span role="cell">
            <KindTag payment={payment} />
          </span>
          <span role="cell" className="hidden text-sm font-medium text-muted wide:block">
            {category}
          </span>
          <span role="cell">
            <DueCell due={due} />
          </span>
        </>
      ) : null}

      {tab === 'recurring' && payment.kind === 'recurring' ? (
        <>
          <span role="cell" className="flex items-center gap-2 text-sm font-semibold">
            <Repeat size={15} className="shrink-0 text-muted" aria-hidden="true" />
            {scheduleText(payment.firstPaymentDate, { frequency: payment.frequency })}
          </span>
          <span role="cell" className="hidden wide:block">
            <DueCell due={due} />
          </span>
          <span role="cell">
            <StatusTag payment={payment} cycle={cycle} />
          </span>
        </>
      ) : null}

      {tab === 'oneOff' ? (
        <>
          <span role="cell">
            <span className={payment.type === 'INCOME' ? greenTagClasses : redTagClasses}>
              {payment.type === 'INCOME' ? 'Income' : 'Expense'}
            </span>
          </span>
          <span role="cell" className="hidden text-sm font-medium text-muted wide:block">
            {category}
          </span>
          <span role="cell">
            <DueCell due={due} />
          </span>
        </>
      ) : null}

      <PaymentRowEnd
        payment={payment}
        cycle={cycle}
        today={today}
        actions={actions}
        noteCount={notes.length}
      />
    </TableRow>
  );
};
