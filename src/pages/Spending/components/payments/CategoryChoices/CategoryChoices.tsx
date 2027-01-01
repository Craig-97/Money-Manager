import { PaymentCategory } from '~/graphql/generated';
import { cn } from '~/lib/cn';
import { CategoryIcon } from '../../categories/CategoryIcon';

interface CategoryChoicesProps {
  options: { value: PaymentCategory; label: string }[];
  value: PaymentCategory | undefined;
  onPick: (category: PaymentCategory) => void;
}

/* Every category as a button with its icon, the one it has now picked out */
export const CategoryChoices = ({ options, value, onPick }: CategoryChoicesProps) => (
  <div role="group" aria-label="Category" className="grid grid-cols-2 gap-2 md:grid-cols-3">
    {options.map(option => {
      const chosen = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={chosen}
          onClick={() => onPick(option.value)}
          className={cn(
            'flex min-h-12 cursor-pointer items-center gap-2.5 rounded-2xl border px-2 text-left text-[13px] font-bold transition-colors',
            chosen
              ? 'border-accent bg-accent-soft text-accent-text'
              : 'border-border bg-surface-2 hover:border-border-strong hover:bg-hover'
          )}>
          <CategoryIcon category={option.value} colour="var(--accent)" />
          <span className="min-w-0">{option.label}</span>
        </button>
      );
    })}
  </div>
);
