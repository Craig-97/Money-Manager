import { Plus, Repeat, SearchX } from 'lucide-react';
import { EmptyList } from '~/components/table';
import { Button } from '~/components/ui';
import { usePaymentDialogStore } from '~/state/paymentDialog';

/*
 * Nothing listed: no recurring payments at all, or none that fit the search, category and tab.
 */
export const NoMatches = ({ none }: { none: boolean }) => {
  const openAdd = usePaymentDialogStore(s => s.openAdd);

  return none ? (
    <EmptyList
      Icon={Repeat}
      title="No recurring payments yet"
      text="Bills and subscriptions that repeat will show here">
      <Button variant="accent" onClick={() => openAdd('recurring')}>
        <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
        Add recurring payment
      </Button>
    </EmptyList>
  ) : (
    <EmptyList Icon={SearchX} title="No payments match" text="Try another search or category" />
  );
};
