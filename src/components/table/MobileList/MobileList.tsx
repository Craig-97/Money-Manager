import { ReactNode } from 'react';
import { cn } from '~/lib/cn';

interface MobileListProps {
  // A list of things that each stand alone, such as months, reads better as a ul of li rows
  as?: 'div' | 'ul';
  className?: string;
  // Its MobileListRows
  children: ReactNode;
}

/* A phone list: rounded rows, 2px apart, with no lines between them */
export const MobileList = ({ as: Element = 'div', className, children }: MobileListProps) => (
  <Element className={cn('flex flex-col gap-0.5', className)}>{children}</Element>
);
