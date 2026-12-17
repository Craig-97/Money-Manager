import { useApolloClient, useMutation } from '@apollo/client/react';
import { ERRORS } from '~/constants';
import {
  LogDebtOverpaymentDocument,
  LogDebtOverpaymentWithoutRecordIdDocument,
  LogDebtOverpaymentInput,
  PaymentHistoryDocument,
  UndoDebtOverpaymentDocument,
  UpdateRecurringPaymentDocument
} from '~/graphql/generated';
import { startOfToday } from '~/lib/dates';
import { DebtPayment } from '~/lib/debts';
import { getApiErrorMessage, hasErrorCode, isUnknownFieldError } from '~/lib/errors';
import { formatMoney } from '~/lib/format';
import { PER_PERIOD } from '~/lib/payments';
import { showErrorToast, showToast } from '~/state/toast';
import { usePaymentActions } from '../usePaymentActions';

/* Overpaying a debt, taking an overpayment back, and paying more each time from the payoff plan */
export const useDebtActions = (budgetId: string) => {
  const client = useApolloClient();
  const { remove, showPaidOff } = usePaymentActions(budgetId);
  const [logOverpayment] = useMutation(LogDebtOverpaymentDocument);
  const [logOverpaymentWithoutId] = useMutation(LogDebtOverpaymentWithoutRecordIdDocument);
  const [undoOverpaymentMutation] = useMutation(UndoDebtOverpaymentDocument);
  const [updateRecurring] = useMutation(UpdateRecurringPaymentDocument);

  /* Puts an overpayment from this cycle back on the debt and the bank balance */
  const undoOverpayment = async (recordId: string, name: string) => {
    try {
      await undoOverpaymentMutation({ variables: { input: { budgetId, recordId } } });
      showToast({ message: `Took back the overpayment on ${name}` });
    } catch (error) {
      showErrorToast(error);
    }
  };

  /*
   * Logs an overpayment and asks for the id of the record it made. An API from before that field
   * existed turns the request down without running it, so it's asked again without the field.
   */
  const logWithRecordId = async (variables: { input: LogDebtOverpaymentInput }) => {
    try {
      const { data } = await logOverpayment({ variables });
      return {
        payments: data?.logDebtOverpayment.changedRecurringPayments,
        recordId: data?.logDebtOverpayment.recordId ?? null
      };
    } catch (error) {
      if (!isUnknownFieldError(error)) throw error;
      const { data } = await logOverpaymentWithoutId({ variables });
      return { payments: data?.logDebtOverpayment.budget?.recurringPayments, recordId: null };
    }
  };

  /* The id of the latest open overpayment, from this year's history, for an API that doesn't say */
  const findRecordId = async (debt: DebtPayment) => {
    const history = await client.query({
      query: PaymentHistoryDocument,
      // This year's has the one just made
      variables: { id: debt.id, year: startOfToday().getFullYear() },
      fetchPolicy: 'network-only'
    });
    return history.data?.recurringPayment?.history.find(
      item => item.kind === 'OVERPAYMENT' && item.open
    )?.id;
  };

  /*
   * Pays extra off a debt today. It comes off the debt and the bank balance. Resolves to a message
   * for the amount when the API turns it down (e.g. more than is left), otherwise null.
   */
  const overpay = async (debt: DebtPayment, amount: number): Promise<string | null> => {
    try {
      const logged = await logWithRecordId({
        input: { budgetId, recurringPaymentId: debt.id, amount }
      });
      const after = logged.payments?.find(payment => payment.id === debt.id);
      if (after?.debt?.balance === 0) {
        showPaidOff(debt);
        return null;
      }
      // The overpayment's record, so the toast can take it back
      const recordId = logged.recordId ?? (await findRecordId(debt));
      showToast({
        message: `${formatMoney(amount)} paid off ${debt.name} · off your balance`,
        action: recordId
          ? { label: 'Undo', onClick: () => void undoOverpayment(recordId, debt.name) }
          : undefined
      });
      return null;
    } catch (error) {
      if (hasErrorCode(error, ERRORS.BAD_USER_INPUT)) return getApiErrorMessage(error);
      showErrorToast(error);
      return null;
    }
  };

  /* The payoff plan's extra: the debt's payment goes up by it from the next one */
  const payMore = async (debt: DebtPayment, amount: number) => {
    try {
      await updateRecurring({ variables: { id: debt.id, input: { amount } } });
      showToast({
        message: `${debt.name} is now ${formatMoney(amount)} ${PER_PERIOD[debt.frequency]}`
      });
    } catch (error) {
      showErrorToast(error);
    }
  };

  /* A new balance from a statement; the rate and what it started at stay as they are */
  const updateBalance = async (debt: DebtPayment, balance: number) => {
    try {
      await updateRecurring({
        variables: {
          id: debt.id,
          input: {
            debt: { balance, apr: debt.debt.apr, startingBalance: debt.debt.startingBalance }
          }
        }
      });
      showToast({ message: `${debt.name} has ${formatMoney(balance)} left` });
      return true;
    } catch (error) {
      showErrorToast(error);
      return false;
    }
  };

  return { overpay, undoOverpayment, payMore, updateBalance, remove };
};

export type DebtActions = ReturnType<typeof useDebtActions>;
