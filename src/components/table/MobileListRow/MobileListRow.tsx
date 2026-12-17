import { ComponentPropsWithoutRef, ElementType } from 'react';
import { cn } from '~/lib/cn';

type RowElement = 'div' | 'li' | 'button';

type MobileListRowProps<E extends RowElement> = {
  // A button when the whole row opens something, li inside a ul MobileList
  as?: E;
  // Ticked, so it stays highlighted in place of the hover
  selected?: boolean;
  // Rows that only show something, such as the forecast's months, don't highlight
  interactive?: boolean;
} & ComponentPropsWithoutRef<E>;

/* One row of a phone list: rounded, at least 68px tall, highlighted on hover or once it's ticked */
export const MobileListRow = <E extends RowElement = 'div'>({
  as,
  selected = false,
  interactive = true,
  className,
  ...props
}: MobileListRowProps<E>) => {
  const Element: ElementType = as ?? 'div';
  // The props suit whichever element `as` names; TypeScript can't follow that through the union
  const elementProps = props as ComponentPropsWithoutRef<ElementType>;

  return (
    <Element
      className={cn(
        'flex min-h-[68px] items-center gap-3 rounded-[18px] px-2.5',
        interactive && 'transition-colors',
        interactive && (selected ? 'bg-accent-soft' : 'hover:bg-hover'),
        className
      )}
      {...elementProps}
    />
  );
};
