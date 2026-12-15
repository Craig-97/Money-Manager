import { motion } from 'motion/react';
import { cn } from '~/lib/cn';
import { previewClasses, previewRowClasses } from '../../landingClasses';
import { SLIDE_IN } from '../../landingMotion';

// The week of the example one-off, Tuesday 20 October
const WEEK = [
  { day: 'M', date: 19 },
  { day: 'T', date: 20 },
  { day: 'W', date: 21 },
  { day: 'T', date: 22 },
  { day: 'F', date: 23 },
  { day: 'S', date: 24 },
  { day: 'S', date: 25 }
];
const DUE = 20;

/* Coming up: a week strip where the birthday's day lights up, then the one-off itself */
export const ComingUpPreview = ({ shown }: { shown: boolean }) => (
  <div className={cn(previewClasses, 'flex flex-col justify-center gap-1.5')}>
    <div className="grid grid-cols-7 gap-[3px]">
      {WEEK.map(({ day, date }) => (
        <span
          key={date}
          className={cn(
            'flex flex-col items-center justify-center gap-px rounded-lg py-1 text-faint',
            date === DUE && 'bg-surface-2 transition-colors delay-[450ms] duration-500',
            date === DUE && shown && 'bg-accent text-on-accent'
          )}>
          <span className="text-[9px]">{day}</span>
          <span className={cn('num text-xs', date === DUE ? 'text-current' : 'text-muted')}>
            {date}
          </span>
        </span>
      ))}
    </div>
    <motion.div
      variants={SLIDE_IN}
      custom={0.7}
      className={cn(
        previewRowClasses,
        'flex items-center gap-2 border-l-[3px] border-accent px-[9px] py-1.5'
      )}>
      <span className="min-w-0 flex-1">
        Birthday <span className="font-semibold text-faint">· Tue 20 Oct</span>
      </span>
      <span className="num text-expense">£75.00</span>
    </motion.div>
  </div>
);
