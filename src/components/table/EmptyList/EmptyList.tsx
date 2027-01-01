import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '~/lib/cn';

interface EmptyListProps {
  Icon: LucideIcon;
  title: string;
  text: string;
  className?: string;
  // Usually a button that adds the first one
  children?: ReactNode;
}

/* In a table's or phone list's place when there's nothing to list */
export const EmptyList = ({ Icon, title, text, className, children }: EmptyListProps) => (
  <div
    className={cn(
      'flex flex-col items-center gap-1.5 border-t border-border px-3 pt-7 pb-6 text-center md:px-4 md:pt-9 md:pb-8',
      className
    )}>
    <span
      aria-hidden="true"
      className="mb-2 inline-flex size-[52px] items-center justify-center rounded-[18px] bg-accent-soft text-accent-text">
      <Icon size={24} />
    </span>
    <p className="text-base font-extrabold tracking-[-0.01em]">{title}</p>
    <p className="mb-2.5 text-[13px] font-medium text-muted">{text}</p>
    {children}
  </div>
);
