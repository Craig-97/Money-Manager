import { Calendar, Plus } from 'lucide-react';
import { EmptyList } from '~/components/table';
import { Button } from '~/components/ui';
import { PaymentTab } from '../../../dashboardModel';
import { EMPTY_TEXT } from '../paymentText';

export const EmptyPayments = ({ tab, onAdd }: { tab: PaymentTab; onAdd: () => void }) => (
  <EmptyList Icon={Calendar} title={EMPTY_TEXT[tab].title} text={EMPTY_TEXT[tab].body}>
    <Button variant="accent" onClick={onAdd}>
      <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
      {EMPTY_TEXT[tab].button}
    </Button>
  </EmptyList>
);
