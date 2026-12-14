import { cn } from '~/lib/cn';
import { authRiseClasses, panelItemDelay } from '../../authClasses';

interface JourneyStep {
  title: string;
  description: string;
  // Shown at the end of the row, e.g. "Now"
  tag?: string;
}

interface JourneyProps {
  steps: readonly JourneyStep[];
  // The step the person is on, counting from 0
  current: number;
  // Finished steps show a tick and upcoming ones an outline (password reset), rather than
  // every step showing its number (register)
  ticked?: boolean;
}

// How long after its row starts rising each half of the line draws
const TOP_LINE_MS = 120;
const BOTTOM_LINE_MS = 260;

// A half of the line joining the numbers. Each row draws its own, from its number to its top and
// bottom edges, so the line runs from the first number to the last whatever the rows' heights.
// The numbers sit 10px in from the row's edge and are 32px across.
const lineClasses = 'absolute left-[25px] w-0.5 origin-top animate-auth-line rounded-full';

const nodeClasses = (index: number, { current, ticked }: { current: number; ticked: boolean }) => {
  if (index <= current) return 'bg-hero-text text-hero-bg';
  return ticked ? 'border-[1.5px] border-hero-muted' : 'bg-hero-chip';
};

/*
 * The steps in the brand panel as a timeline: numbers joined by a line, solid up to the step the
 * person is on, which is highlighted. The rows rise in one after another, each drawing its line.
 */
export const Journey = ({ steps, current, ticked = false }: JourneyProps) => (
  <ol className="relative flex flex-col gap-1">
    {steps.map((step, index) => {
      const isCurrent = index === current;
      const delay = panelItemDelay(index);
      return (
        <li
          key={step.title}
          aria-current={isCurrent ? 'step' : undefined}
          style={{ animationDelay: `${delay}ms` }}
          className={cn(
            authRiseClasses,
            'relative flex items-center gap-3.5 rounded-[20px] py-2.5 pr-4 pl-2.5',
            isCurrent && 'bg-hero-chip'
          )}>
          {index > 0 ? (
            <span
              aria-hidden="true"
              style={{ animationDelay: `${delay + TOP_LINE_MS}ms` }}
              className={cn(
                lineClasses,
                '-top-0.5 bottom-[calc(50%+16px)]',
                index <= current ? 'bg-hero-text' : 'bg-hero-text/25'
              )}
            />
          ) : null}
          {index < steps.length - 1 ? (
            <span
              aria-hidden="true"
              style={{ animationDelay: `${delay + BOTTOM_LINE_MS}ms` }}
              className={cn(
                lineClasses,
                'top-[calc(50%+16px)] -bottom-0.5',
                index < current ? 'bg-hero-text' : 'bg-hero-text/25'
              )}
            />
          ) : null}
          <span
            className={cn(
              'relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold',
              nodeClasses(index, { current, ticked })
            )}>
            {ticked && index < current ? '✓' : index + 1}
          </span>
          <span className="min-w-0 grow">
            <span className="block text-[15px] font-bold">{step.title}</span>
            <span className="mt-0.5 block text-[13px] font-medium text-hero-muted">
              {step.description}
            </span>
          </span>
          {step.tag ? (
            <span
              className={cn(
                'shrink-0 text-xs font-bold',
                isCurrent
                  ? 'inline-flex h-6 items-center rounded-full bg-hero-text px-2.5 font-extrabold text-hero-bg'
                  : 'text-hero-muted'
              )}>
              {step.tag}
            </span>
          ) : null}
        </li>
      );
    })}
  </ol>
);
