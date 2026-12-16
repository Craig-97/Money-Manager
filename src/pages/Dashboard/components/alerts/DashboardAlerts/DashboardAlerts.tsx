import { AlertStack } from '~/components/alerts';
import { useSavingIds } from '~/hooks/useSavingIds';
import { rateEndHeading, renewalHeading } from '~/lib/payments';
import { usePaymentDialogStore } from '~/state/paymentDialog';
import { Dashboard } from '../../../hooks';
import { DueTodayAlert } from '../DueTodayAlert';
import { OverdueAlert } from '../OverdueAlert';
import { RateEndsAlert } from '../RateEndsAlert';
import { RenewalAlert } from '../RenewalAlert';

/*
 * The dashboard's alerts, one at a time: overdue payments first, then due today, then renewals and
 * rate endings
 */
export const DashboardAlerts = ({ dashboard }: { dashboard: Dashboard }) => {
  const { alerts, index, go, later, clear } = dashboard.alerts;
  const openEdit = usePaymentDialogStore(s => s.openEdit);
  const { today } = dashboard;
  // The payments being marked paid, by id rather than a flag, so paging to another alert while one
  // saves doesn't show that one saving too, and paying it as well doesn't end either early
  const paying = useSavingIds();
  const pay = (payment: (typeof alerts)[number]['payment']) =>
    paying.save(payment.id, () => dashboard.actions.pay([payment]));

  const toAlert = (item: (typeof alerts)[number]) => {
    switch (item.kind) {
      case 'overdue':
        return {
          key: `overdue:${item.payment.id}`,
          label: `${item.payment.name} is overdue`,
          content: (
            <OverdueAlert
              payment={item.payment}
              due={item.due}
              today={today}
              onLater={() => later(item)}
              onPay={() => void pay(item.payment)}
              paying={paying.isSaving(item.payment.id)}
            />
          )
        };
      case 'due':
        return {
          key: `due:${item.payment.id}`,
          label: 'Due today',
          content: (
            <DueTodayAlert
              payment={item.payment}
              onLater={() => later(item)}
              onPay={() => void pay(item.payment)}
              paying={paying.isSaving(item.payment.id)}
              onClear={() => clear(item)}
            />
          )
        };
      case 'rateEnds':
        return {
          key: `rateEnds:${item.payment.id}`,
          label: rateEndHeading(item.payment, item.rateEnd),
          content: (
            <RateEndsAlert
              payment={item.payment}
              rateEnd={item.rateEnd}
              onLater={() => later(item)}
              onUpdate={() => openEdit('recurring', { paymentId: item.payment.id })}
              onClear={() => clear(item)}
            />
          )
        };
      case 'renewal':
        return {
          key: `renewal:${item.payment.id}`,
          label: renewalHeading(item.payment, { renewal: item.renewal, today }),
          content: (
            <RenewalAlert
              payment={item.payment}
              renewal={item.renewal}
              today={today}
              onLater={() => later(item)}
              onUpdate={() => openEdit('recurring', { paymentId: item.payment.id })}
              onClear={() => clear(item)}
            />
          )
        };
    }
  };

  // The alerts sit in the page's 28px gap on desktop; the margin brings the gap below them down to
  // the 16px between the tiles
  return <AlertStack index={index} onGo={go} alerts={alerts.map(toAlert)} className="md:-mb-3" />;
};
