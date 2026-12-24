import { Switch } from '../../../../ui';
import { PaymentForm } from '../../usePaymentForm';

/*
 * Whether logging a paid one-off changes the balance, saying what it goes to. Off is for a balance
 * that already has it.
 */
export const BalanceSwitch = ({ form }: { form: PaymentForm }) => {
  const { paid, set } = form;
  if (!paid) return null;
  const { text, now, after } = paid.balance;

  return (
    <div className="flex items-center gap-3 rounded-[18px] border border-border bg-surface-2 py-3 pr-3.5 pl-4">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id="payment-balance" className="text-sm font-bold">
          {paid.income ? 'Add it to your balance' : 'Take it off your balance'}
        </span>
        <span
          id="payment-balance-change"
          role="status"
          className="text-xs leading-[1.4] font-semibold text-muted">
          {text}
          {now ? <span className="num"> {now}</span> : null}
          {after ? (
            <span className="num whitespace-nowrap">
              {' → '}
              <b className="text-text">{after}</b>
            </span>
          ) : null}
        </span>
      </span>
      <Switch
        checked={paid.changesBalance}
        onCheckedChange={on => set('changeBalance', on)}
        aria-labelledby="payment-balance"
        aria-describedby="payment-balance-change"
      />
    </div>
  );
};
