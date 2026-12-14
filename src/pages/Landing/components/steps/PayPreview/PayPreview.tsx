import { cn } from '~/lib/cn';
import { previewClasses, previewRowClasses } from '../../landingClasses';

const FREQUENCIES = ['Weekly', 'Fortnightly', 'Four-weekly', 'Monthly'];

/* Pay: the four ways to be paid, with Monthly picked once the step shows */
export const PayPreview = ({ shown }: { shown: boolean }) => (
  <div className={cn(previewClasses, 'grid grid-cols-2 content-center gap-1.5')}>
    {FREQUENCIES.map(frequency => (
      <span
        key={frequency}
        className={cn(
          previewRowClasses,
          'p-2 text-center',
          frequency === 'Monthly' && 'transition-colors delay-[350ms] duration-500',
          frequency === 'Monthly' && shown && 'bg-accent text-on-accent'
        )}>
        {frequency}
      </span>
    ))}
  </div>
);
