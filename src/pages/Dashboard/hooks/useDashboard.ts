import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { UpdateAccountDocument, UpdateBudgetDocument } from '~/graphql/generated';
import { Budget } from '~/hooks/useBudget';
import { usePayCycle } from '~/hooks/usePayCycle';
import { usePaymentActions } from '~/hooks/usePaymentActions';
import { usePaymentSelection } from '~/hooks/usePaymentSelection';
import { TABLE_SIZES, useTablePaging } from '~/hooks/useTablePaging';
import { paidIntoAccountOf, toAccounts } from '~/lib/accounts';
import { notesByPayment, toNotes } from '~/lib/notes';
import {
  activeRecurringCount,
  canPay,
  cycleDays,
  DEFAULT_SORT,
  forFreeToSpend,
  isDueToday,
  movesTo,
  PaymentSort,
  summarise,
  toPayments
} from '~/lib/payments';
import { toReminderStates } from '~/lib/reminders';
import { showErrorToast } from '~/state/toast';
import { PaymentTab, paymentsForTab } from '../dashboardModel';
import { useAlerts } from './useAlerts';
import { useBankBalanceDialog } from './useBankBalanceDialog';
import { useMoneyEditor } from './useMoneyEditor';
import { usePaydayOverride } from './usePaydayOverride';

// The desktop payments table's title, which turning its page brings back into view
export const PAYMENTS_TITLE_ID = 'payments-title';

/* Everything the dashboard shows and does, worked out from the budget */
export const useDashboard = (budget: Budget) => {
  const { today, holidays, holidaysLoaded, cycle } = usePayCycle(budget.payday);
  const actions = usePaymentActions(budget.id);
  const [updateBudget] = useMutation(UpdateBudgetDocument);
  const [updateAccount] = useMutation(UpdateAccountDocument);

  const [tab, setTab] = useState<PaymentTab>('upcoming');
  const [sort, setSort] = useState<PaymentSort>(DEFAULT_SORT);

  const payments = toPayments(budget, { today, holidays });
  const paymentNotes = notesByPayment(toNotes(budget.notes));
  const accounts = toAccounts(budget.accounts, today);
  const counted = accounts.filter(account => account.counts);
  const current = paidIntoAccountOf(accounts);
  // Moves between counted accounts, and payments from ones kept out, don't change free to spend
  const spendable = forFreeToSpend(payments);
  const summary = summarise({
    payments: spendable,
    bankBalance: budget.bankBalance,
    monthlyIncome: budget.monthlyIncome,
    cycle,
    today
  });
  const paydayOverride = usePaydayOverride({
    budget,
    cycle,
    today,
    holidays,
    payments: spendable
  });
  const alerts = useAlerts({
    budgetId: budget.id,
    payments,
    today,
    // One from an account that's kept out still has to be paid, so it's said too
    dueToday: payments.filter(
      payment => !movesTo(payment) && isDueToday(payment, { cycle, today })
    ),
    states: toReminderStates(budget.reminderStates)
  });
  const listed = paymentsForTab(payments, { tab, cycle, sort });
  const selection = usePaymentSelection(listed);
  const table = useTablePaging(listed, { sizes: TABLE_SIZES, headingId: PAYMENTS_TITLE_ID });

  // With only the account pay lands in counting, the bank balance is its balance, edited in place.
  // Once more count, the pencil opens each one's balance instead.
  const bankBalanceDialog = useBankBalanceDialog({ budgetId: budget.id, accounts: counted });
  const inPlace = useMoneyEditor({
    value: budget.bankBalance,
    save: balance =>
      current
        ? updateAccount({ variables: { id: current.id, input: { balance } } }).catch(showErrorToast)
        : Promise.resolve(),
    signed: true
  });
  const balanceEditor =
    counted.length > 1 ? { ...inPlace, editing: false, start: bankBalanceDialog.start } : inPlace;
  const incomeEditor = useMoneyEditor({
    value: budget.monthlyIncome,
    save: monthlyIncome =>
      updateBudget({ variables: { id: budget.id, input: { monthlyIncome } } }).catch(showErrorToast)
  });

  return {
    // Each payment's notes, for the note chip by its name and its menu
    notesFor: (paymentId: string) => paymentNotes.get(paymentId) ?? [],
    bankBalance: budget.bankBalance,
    monthlyIncome: budget.monthlyIncome,
    payday: budget.payday,
    today,
    holidays,
    holidaysLoaded,
    cycle,
    payments,
    summary,
    // Every recurring payment, moves included, so the count doesn't look one short
    recurringCount: activeRecurringCount(payments),
    paydayOverride,
    days: cycleDays(cycle, { today, payments }),
    isEmpty: payments.length === 0,
    actions,
    balanceEditor,
    bankBalanceDialog,
    // How many accounts make up the bank balance, when it's more than one
    countedAccounts: counted.length,
    incomeEditor,
    alerts,
    tab,
    setTab: (next: PaymentTab) => {
      setTab(next);
      selection.clear();
      table.reset();
    },
    sort,
    // A new order starts again from the first page, keeping what's ticked
    setSort: (next: PaymentSort) => {
      setSort(next);
      table.reset();
    },
    listed,
    // The desktop table's page of payments
    table,
    // Upcoming counts every date before payday, though it lists each payment once. Recurring is a
    // monthly figure, with quarterly and yearly payments kept apart as the summary has them.
    listedNet:
      tab === 'upcoming'
        ? summary.upcomingNet
        : tab === 'recurring'
          ? -summary.monthlyRecurring
          : forFreeToSpend(listed).reduce((total, payment) => total + payment.signedAmount, 0),
    selection,
    // Recurring payments with nothing left this cycle are left out, so they aren't paid ahead
    paySelected: () =>
      actions.pay(selection.selectedPayments.filter(payment => canPay(payment, cycle)))
  };
};

export type Dashboard = ReturnType<typeof useDashboard>;
