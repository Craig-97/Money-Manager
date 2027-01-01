import { PaymentIcon, summaryCardClasses } from '~/components/payments';
import { Modal, Switch } from '~/components/ui';
import { formatShortDate } from '~/lib/dates';
import { plural } from '~/lib/format';
import { categoryLabel, categoryOptions } from '~/lib/payments';
import { ChangeCategory } from '../../../hooks';
import { CategoryChoices } from '../CategoryChoices';
import { PaidAmount } from '../PaidAmount';

interface ChangeCategoryDialogProps {
  change: ChangeCategory;
  today: Date;
}

/*
 * Another category for a payment already paid: a dialog on desktop, a sheet on a phone. Picking
 * one saves it.
 */
export const ChangeCategoryDialog = ({ change, today }: ChangeCategoryDialogProps) => {
  const { payment, others } = change;
  if (!payment) return null;
  const recurring = payment.kind === 'recurring';

  return (
    <Modal
      open={change.open}
      onOpenChange={next => (next ? undefined : change.close())}
      title="Change category">
      <div className={summaryCardClasses}>
        <PaymentIcon
          payment={payment}
          grey={payment.counts === 'saved'}
          className="size-[38px] rounded-xl text-sm"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{payment.name}</p>
          <p className="mt-0.5 text-xs font-semibold text-muted">
            {recurring ? 'Recurring' : 'One-off'} · {formatShortDate(payment.date, today)}
          </p>
        </div>
        <PaidAmount payment={payment} />
      </div>

      {recurring ? (
        <p className="text-[13px] font-semibold [overflow-wrap:anywhere] text-muted">
          Changes every {payment.name} payment, past and future.
        </p>
      ) : null}
      {others ? (
        <div className="flex items-center gap-3 rounded-[18px] border border-border bg-surface-2 py-3 pr-3.5 pl-4">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span id="change-others" className="text-sm font-bold">
              Change the others too
            </span>
            <span
              id="change-others-which"
              className="text-xs leading-[1.4] font-semibold [overflow-wrap:anywhere] text-muted">
              {plural(others, 'more payment')} called {payment.name} in{' '}
              {categoryLabel(payment.category)}
            </span>
          </span>
          <Switch
            checked={change.withOthers}
            onCheckedChange={change.setWithOthers}
            aria-labelledby="change-others"
            aria-describedby="change-others-which"
          />
        </div>
      ) : null}

      <CategoryChoices
        options={categoryOptions(payment.type, payment.category)}
        value={change.category}
        onPick={change.pick}
      />
    </Modal>
  );
};
