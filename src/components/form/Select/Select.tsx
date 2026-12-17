import { Check, ChevronDown } from 'lucide-react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { cn } from '~/lib/cn';
import { optionClasses, popoverClasses } from '../../ui';
import { fieldClasses } from '../fieldClasses';

interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  // A muted line under the label in the list, e.g. an account's kind and balance. The trigger
  // shows the label only.
  description?: string;
}

interface SelectProps<T extends string> {
  value: T | undefined;
  onValueChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  // field sits in forms like an input; pill is the small rounded picker used in toolbars;
  // compact is a 36px pill for a table's footer row
  variant?: 'field' | 'pill' | 'compact';
  // Where the list opens: below by default, or above for a picker at the foot of a table
  side?: 'top' | 'bottom';
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
}

const TRIGGERS = {
  field: 'justify-between gap-2 text-left',
  pill: 'h-11 min-w-[76px] justify-between gap-2.5 rounded-full border border-border-strong bg-surface pr-3.5 pl-4 text-[13px] font-semibold text-text hover:bg-hover aria-expanded:bg-hover',
  compact:
    'h-9 gap-2 rounded-full border border-border bg-surface pr-3 pl-3.5 text-[13px] font-semibold text-muted hover:border-border-strong hover:bg-hover hover:text-text aria-expanded:bg-hover aria-expanded:text-text'
} as const;

export const Select = <T extends string>({
  value,
  onValueChange,
  options,
  placeholder = 'Choose…',
  variant = 'field',
  side = 'bottom',
  invalid = false,
  disabled,
  id,
  name,
  className,
  ...aria
}: SelectProps<T>) => (
  <SelectPrimitive.Root
    value={value}
    onValueChange={next => onValueChange(next as T)}
    disabled={disabled}
    name={name}>
    <SelectPrimitive.Trigger
      id={id}
      aria-invalid={invalid || undefined}
      className={cn(
        'group cursor-pointer outline-none disabled:cursor-not-allowed disabled:opacity-60 data-placeholder:text-muted',
        variant === 'field' ? fieldClasses({ invalid }) : 'inline-flex items-center',
        TRIGGERS[variant],
        className
      )}
      {...aria}>
      <span className="min-w-0 truncate">
        <SelectPrimitive.Value placeholder={placeholder} />
      </span>
      <SelectPrimitive.Icon asChild>
        <ChevronDown
          size={variant === 'compact' ? 15 : 17}
          aria-hidden="true"
          className="shrink-0 text-muted transition-transform group-aria-expanded:rotate-180"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>

    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        side={side}
        sideOffset={8}
        collisionPadding={8}
        className={cn(
          popoverClasses,
          'max-h-[min(280px,var(--radix-select-content-available-height))] min-w-(--radix-select-trigger-width) overflow-hidden'
        )}>
        <SelectPrimitive.Viewport className="flex flex-col gap-0.5 p-1.5">
          {options.map(option => (
            <SelectPrimitive.Item
              key={option.value}
              value={option.value}
              className={cn(
                optionClasses,
                'justify-between py-2.5 leading-[1.3] data-[state=checked]:bg-accent-soft data-[state=checked]:font-bold'
              )}>
              {option.description ? (
                <span className="flex min-w-0 flex-col gap-0.5">
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <span className="text-xs leading-[1.35] font-semibold text-muted">
                    {option.description}
                  </span>
                </span>
              ) : (
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              )}
              <SelectPrimitive.ItemIndicator>
                <Check
                  size={16}
                  strokeWidth={2.5}
                  className="text-accent-text"
                  aria-hidden="true"
                />
              </SelectPrimitive.ItemIndicator>
            </SelectPrimitive.Item>
          ))}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>
);
