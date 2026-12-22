import { TourWelcome, useTourSteps } from '~/components/tour';
import { MEDIA } from '~/constants';
import { Budget } from '~/hooks/useBudget';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useDashboard, usePaydayPrompt } from '../../hooks';
import { DashboardAlerts } from '../alerts';
import {
  BankBalanceDialog,
  FreeToSpendTile,
  MobileDiscretionary,
  MobileFigures,
  MobileHero,
  MonthlyStats,
  NextPaydayTile
} from '../overview';
import { PaydayExample, PaydayPrompt } from '../payday';
import { MobileDashboardList, DashboardTable } from '../payments';

// Only one layout is rendered, so each control exists once
export const DashboardContent = ({ budget }: { budget: Budget }) => {
  const dashboard = useDashboard(budget);
  const isDesktop = useMediaQuery(MEDIA.desktop);
  const prompt = usePaydayPrompt({
    budget,
    cycle: dashboard.cycle,
    holidays: dashboard.holidays,
    holidaysLoaded: dashboard.holidaysLoaded,
    today: dashboard.today,
    payments: dashboard.payments,
    markPaid: dashboard.actions.pay
  });
  const tour = useTourSteps();

  return (
    <>
      <PaydayPrompt prompt={prompt} />
      <TourWelcome held={prompt.open || !dashboard.holidaysLoaded} />
      {tour.current?.example ? <PaydayExample /> : null}
      <BankBalanceDialog dialog={dashboard.bankBalanceDialog} today={dashboard.today} />
      <DashboardAlerts dashboard={dashboard} />
      {isDesktop ? (
        <section
          aria-label="Overview"
          className="grid gap-4 wide:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <FreeToSpendTile dashboard={dashboard} />
          <NextPaydayTile dashboard={dashboard} />
          <MonthlyStats dashboard={dashboard} />
          <DashboardTable dashboard={dashboard} />
        </section>
      ) : (
        <section aria-label="Overview" className="flex flex-col gap-3.5">
          <MobileHero dashboard={dashboard} />
          <MobileFigures dashboard={dashboard} />
          <MobileDiscretionary dashboard={dashboard} />
          <MobileDashboardList dashboard={dashboard} />
        </section>
      )}
    </>
  );
};
