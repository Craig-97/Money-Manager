import {
  ArrowLeftRight,
  Banknote,
  Briefcase,
  Car,
  CirclePlay,
  Clapperboard,
  Gift,
  HeartHandshake,
  House,
  Landmark,
  LucideIcon,
  PiggyBank,
  Plane,
  Shapes,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  Users,
  Utensils
} from 'lucide-react';
import { PaymentCategory } from '~/graphql/generated';
import { cn } from '~/lib/cn';

const ICONS: Record<PaymentCategory, LucideIcon> = {
  BILLS: House,
  CHARITY: HeartHandshake,
  EATING_OUT: Utensils,
  ENTERTAINMENT: Clapperboard,
  EXPENSES: Briefcase,
  FAMILY: Users,
  FINANCES: Landmark,
  GENERAL: Shapes,
  GIFTS: Gift,
  GROCERIES: ShoppingBasket,
  HOLIDAYS: Plane,
  INCOME: Banknote,
  PERSONAL_CARE: Sparkles,
  SAVINGS: PiggyBank,
  SHOPPING: ShoppingBag,
  SUBSCRIPTIONS: CirclePlay,
  TRANSFERS: ArrowLeftRight,
  TRANSPORT: Car
};

interface CategoryIconProps {
  category: PaymentCategory;
  // As its slice of the bar; null for money in, which the bar leaves out
  colour: string | null;
}

/* A category's icon in the colour of its slice of the bar, or green for money in */
export const CategoryIcon = ({ category, colour }: CategoryIconProps) => {
  const Icon = ICONS[category];
  return (
    <span
      aria-hidden="true"
      style={colour ? { background: colour } : undefined}
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-[10px]',
        colour ? 'text-on-accent' : 'bg-income-bg text-income'
      )}>
      <Icon size={16} />
    </span>
  );
};
