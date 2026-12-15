import { useState } from 'react';
import { AlertStack } from '~/components/alerts';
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
  // The payment being marked paid, by id rather than a flag, so paging to another alert while it
  // saves doesn't show that one saving too
  const [paying, setPaying] = useState<string | null>(null);
  const pay = async (payment: (typeof alerts)[number]['payment']) => {
    setPaying(payment.id);
    await dashboard.actions.pay([payment]);
    setPaying(null);
  };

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
              paying={paying === item.payment.id}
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
              paying={paying === item.payment.id}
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
