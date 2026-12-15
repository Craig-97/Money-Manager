import { motion } from 'motion/react';
import { CheckIcon } from '~/components/icons';
import { cn } from '~/lib/cn';
import { previewClasses, previewRowClasses } from '../../landingClasses';
import { POP_IN } from '../../landingMotion';

const SUMMARY = [
  { label: 'Pay', value: 'Monthly' },
  { label: 'Accounts', value: '2' },
  { label: 'Payments', value: '6' }
];

/* Review: each part of Setup ticked off, then the button that starts the first cycle */
export const ReviewPreview = () => (
  <div className={cn(previewClasses, 'flex flex-col justify-center gap-1.5')}>
    <div className="grid grid-cols-3 gap-1">
      {SUMMARY.map((item, index) => (
        <div key={item.label} className={cn(previewRowClasses, 'relative px-2 py-[7px]')}>
          <motion.span
            variants={POP_IN}
            custom={0.35 + index * 0.15}
            className="absolute top-1.5 right-1.5 inline-flex size-[13px] items-center justify-center rounded-[4px] bg-income text-bg">
            <CheckIcon size={8} strokeWidth={4} />
          </motion.span>
          <span className="block text-[9px] font-semibold text-faint">{item.label}</span>
          <span className="mt-0.5 block">{item.value}</span>
        </div>
      ))}
    </div>
    <motion.span
      variants={POP_IN}
      custom={0.85}
      className="block rounded-full bg-accent p-[7px] text-center text-on-accent">
      Start your first cycle
    </motion.span>
  </div>
);
