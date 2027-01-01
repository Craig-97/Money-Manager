import { Plus, ReceiptText } from 'lucide-react';
import { PageHeader } from '~/components/layout';
import { MobilePaymentFilters } from '~/components/payments';
import { EmptyList } from '~/components/table';
import { Button, Tile } from '~/components/ui';
import { MEDIA } from '~/constants';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { usePaymentDialogStore } from '~/state/paymentDialog';
import { PAYMENT_FILTERS_ID, useSpending } from '../../hooks';
import { SpendingCycle } from '../../spendingModel';
import { CategoriesTile } from '../categories';
import { OverTimeTile } from '../chart';
import { CycleStepper } from '../CycleStepper';
import { KeyFigures, MobileHero } from '../figures';
import { ChangeCategoryDialog, MobilePaidList, PaidTable } from '../payments';

interface SpendingContentProps {
  // Oldest first, ending with the current one
  cycles: SpendingCycle[];
  today: Date;
}

/* The page once it has loaded. Only one layout is rendered, so each control exists once. */
export const SpendingContent = ({ cycles, today }: SpendingContentProps) => {
  const spending = useSpending(cycles, today);
  const isDesktop = useMediaQuery(MEDIA.desktop);
  const openAdd = usePaymentDialogStore(s => s.openAdd);

  const addOneOff = (
    <Button variant="accent" size="lg" onClick={() => openAdd('oneOff')} className="px-5">
      <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
      One-off payment
    </Button>
  );

  if (spending.isEmpty) {
    return (
      <>
        <PageHeader title="Spending" />
        <Tile flat aria-label="Spending">
          <EmptyList
            Icon={ReceiptText}
            title="Payments you mark as paid show here"
            text="What went out each pay cycle, by category"
            className="border-t-0">
            {addOneOff}
          </EmptyList>
        </Tile>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Spending"
        actions={
          <>
            {isDesktop ? <CycleStepper spending={spending} /> : null}
            {addOneOff}
          </>
        }
      />
      {isDesktop ? (
        <section aria-label="Spending" className="flex flex-col gap-4">
          <KeyFigures spending={spending} />
          <div className="grid items-stretch gap-4 min-[75rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <OverTimeTile spending={spending} />
            <CategoriesTile spending={spending} />
          </div>
          <PaidTable spending={spending} />
        </section>
      ) : (
        <section aria-label="Spending" className="flex flex-col gap-3.5">
          <MobileHero spending={spending} />
          <OverTimeTile spending={spending} compact />
          <CategoriesTile spending={spending} compact />
          <div id={PAYMENT_FILTERS_ID} className="scroll-mt-4">
            <MobilePaymentFilters filters={spending} />
          </div>
          <MobilePaidList spending={spending} />
        </section>
      )}
      <ChangeCategoryDialog change={spending.changeCategory} today={today} />
    </>
  );
};
