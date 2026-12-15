import { motion } from 'motion/react';
import { cn } from '~/lib/cn';
import { previewClasses, previewRowClasses } from '../../landingClasses';
import { SLIDE_IN } from '../../landingMotion';

// Salary is income, so it shows in green with a plus
const PAYMENTS = [
  { name: 'Rent', date: '1st', amount: '£950.00', income: false },
  { name: 'Council tax', date: '1st', amount: '£148.00', income: false },
  { name: 'Salary', date: '28th', amount: '+£2,450.00', income: true }
];

/* Regular payments: a few set up with their amount and date, income included */
export const PaymentsPreview = () => (
  <div className={cn(previewClasses, 'flex flex-col justify-center gap-1')}>
    {PAYMENTS.map((payment, index) => (
      <motion.div
        key={payment.name}
        variants={SLIDE_IN}
        custom={0.35 + index * 0.15}
        className={cn(previewRowClasses, 'flex items-center gap-2 py-[5px] pr-[9px] pl-[5px]')}>
        <span
          className={cn(
            'inline-flex size-5 shrink-0 items-center justify-center rounded-md text-[10px] font-extrabold',
            payment.income ? 'bg-income-bg text-income' : 'bg-accent-soft text-accent-text'
          )}>
          {payment.income ? '£' : payment.name[0]}
        </span>
        <span className="min-w-0 flex-1">{payment.name}</span>
        <span className="font-semibold text-faint">{payment.date}</span>
        <span className={cn('min-w-16 text-right num', payment.income && 'text-income')}>
          {payment.amount}
        </span>
      </motion.div>
    ))}
  </div>
);
