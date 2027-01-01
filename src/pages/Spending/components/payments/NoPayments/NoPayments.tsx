import { ReceiptText, SearchX } from 'lucide-react';
import { EmptyList } from '~/components/table';
import { Spending } from '../../../hooks';
import { nothingSpentText } from '../../nothingSpentText';

/* Nothing listed: nothing paid in the cycle, or none that fit the search and category */
export const NoPayments = ({ spending: { cycle, scope } }: { spending: Spending }) =>
  scope === 'cycle' && !cycle.payments.length ? (
    <EmptyList
      Icon={ReceiptText}
      title={nothingSpentText(cycle)}
      text="Payments you mark as paid show here"
    />
  ) : (
    <EmptyList Icon={SearchX} title="No payments match" text="Try another search or category" />
  );
