import { DebtsCard } from '~/components/debts';
import { MobilePaymentFilters } from '~/components/payments';
import { MEDIA } from '~/constants';
import { Budget } from '~/hooks/useBudget';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { PAYMENT_FILTERS_ID, useRecurring } from '../../hooks';
import { CategoryTile } from '../CategoryTile';
import { ComingUpTile } from '../ComingUpTile';
import { KeyFigures } from '../KeyFigures';
import { MobileRecurringList } from '../MobileRecurringList';
import { RecurringTable } from '../RecurringTable';

/* The page once the budget has loaded. Only one layout is rendered, so each control exists once. */
export const RecurringContent = ({ budget }: { budget: Budget }) => {
  const recurring = useRecurring(budget);
  const isDesktop = useMediaQuery(MEDIA.desktop);

  return isDesktop ? (
    <section aria-label="Recurring" className="flex flex-col gap-4">
      <KeyFigures recurring={recurring} />
      {/* Without any categories, what's coming up has the row to itself */}
      <div className="grid items-stretch gap-4 min-[90rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] [&>:only-child]:col-span-full">
        <ComingUpTile recurring={recurring} />
        <CategoryTile recurring={recurring} />
      </div>
      <RecurringTable recurring={recurring} />
    </section>
  ) : (
    <section aria-label="Recurring" className="flex flex-col gap-3.5">
      <KeyFigures recurring={recurring} compact />
      <ComingUpTile recurring={recurring} compact />
      {recurring.debts.length ? (
        <DebtsCard debts={recurring.debts} today={recurring.today} />
      ) : null}
      <CategoryTile recurring={recurring} compact />
      {recurring.isEmpty ? null : (
        <div id={PAYMENT_FILTERS_ID} className="scroll-mt-4">
          <MobilePaymentFilters filters={recurring} />
        </div>
      )}
      <MobileRecurringList recurring={recurring} />
    </section>
  );
};
