import { cn } from '~/lib/cn';
import { DatePicker } from '../../../../form';
import { ChipGroup } from '../../../../ui';
import { PaymentForm } from '../../usePaymentForm';

/* The day it was paid: a tap for today or yesterday, or a calendar for any day before */
export const PaidWhen = ({ form }: { form: PaymentForm }) => {
  const { paid, values, set } = form;
  if (!paid) return null;
  const { today, yesterday, income } = paid;
  const otherDay = values.paidOn !== today && values.paidOn !== yesterday;

  return (
    <div>
      <p id="payment-paid-on" className="mb-2 text-[13px] font-bold text-muted">
        {income ? 'When did it come in?' : 'When did you pay?'}
      </p>
      <div className="flex gap-2">
        <ChipGroup
          type="single"
          aria-labelledby="payment-paid-on"
          value={otherDay ? '' : values.paidOn}
          onValueChange={day => set('paidOn', day)}
          options={[
            { value: today, label: 'Today' },
            { value: yesterday, label: 'Yesterday' }
          ]}
          className="shrink-0 flex-nowrap [&>button]:h-11"
        />
        <DatePicker
          aria-describedby="payment-paid-on"
          value={otherDay ? values.paidOn : ''}
          onChange={day => set('paidOn', day)}
          max={today}
          placeholder="Other day"
          className={cn(
            'h-11 min-w-0 flex-1 rounded-full text-[13px]',
            otherDay && 'border-accent bg-accent-soft'
          )}
        />
      </div>
    </div>
  );
};
