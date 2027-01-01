import { ReactNode } from 'react';
import { PaymentCategory } from '~/graphql/generated';
import { cn } from '~/lib/cn';
import { pageOf } from '~/lib/paging';
import { Pager } from '../../ui';
import { CategoryIcon } from '../CategoryIcon';

const PAGE_SIZE = 6;
const ROW_HEIGHT = 48;

interface CategoryItem {
  category: PaymentCategory;
  label: string;
  // Its slice of the bar above; null for money in, which the bar leaves out
  colour: string | null;
}

interface CategoryListProps<T extends CategoryItem> {
  items: T[];
  page: number;
  onPage: (page: number) => void;
  // The category the page's payments are narrowed to
  picked: string;
  onPick: (category: PaymentCategory) => void;
  // The rest of a category's row, after its name
  children: (item: T) => ReactNode;
}

/* A By category tile's categories, six at a time. Each one picks the payments in it. */
export const CategoryList = <T extends CategoryItem>({
  items,
  page,
  onPage,
  picked,
  onPick,
  children
}: CategoryListProps<T>) => {
  const list = pageOf(items, { size: PAGE_SIZE, page });
  return (
    <>
      <ul
        // Every page keeps a full page's height, so paging doesn't resize the tile
        style={list.paged ? { minHeight: `${PAGE_SIZE * ROW_HEIGHT}px` } : undefined}
        className="flex flex-1 flex-col">
        {list.items.map(item => {
          const isPicked = item.category === picked;
          return (
            <li key={item.category}>
              <button
                type="button"
                aria-pressed={isPicked}
                onClick={() => onPick(item.category)}
                className={cn(
                  'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl px-1.5 text-left text-sm transition-colors',
                  isPicked ? 'bg-accent-soft' : 'hover:bg-hover'
                )}>
                <CategoryIcon category={item.category} colour={item.colour} />
                <span className="min-w-0 flex-1 font-bold">{item.label}</span>
                {children(item)}
              </button>
            </li>
          );
        })}
      </ul>
      {list.paged ? <Pager paging={list} onPage={onPage} of="categories" variant="legend" /> : null}
    </>
  );
};
