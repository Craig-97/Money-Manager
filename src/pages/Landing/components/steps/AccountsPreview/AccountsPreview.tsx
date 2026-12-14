import { motion } from 'motion/react';
import { cn } from '~/lib/cn';
import { previewClasses, previewRowClasses } from '../../landingClasses';
import { SLIDE_IN } from '../../landingMotion';

/* Your accounts: where you get paid, then savings, sliding in */
export const AccountsPreview = () => (
  <div className={cn(previewClasses, 'flex flex-col justify-center gap-1.5')}>
    <motion.div
      variants={SLIDE_IN}
      custom={0.35}
      className={cn(previewRowClasses, 'flex justify-between px-2.5 py-[9px]')}>
      Current account<span className="num">£2,340.00</span>
    </motion.div>
    <motion.div
      variants={SLIDE_IN}
      custom={0.55}
      className={cn(previewRowClasses, 'flex justify-between px-2.5 py-[9px]')}>
      Savings<span className="num text-income">£4,200.00</span>
    </motion.div>
  </div>
);
