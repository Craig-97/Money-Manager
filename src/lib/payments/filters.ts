import { PaymentCategory } from '~/graphql/generated';
import { categoryLabel } from './labels';

// The category filter when it isn't narrowed to one
export const ALL_CATEGORIES = 'ALL';

export interface PaymentFilters {
  query: string;
  // A payment category, or ALL_CATEGORIES
  category: string;
}

interface Filterable {
  name: string;
  category: PaymentCategory;
}

/* Whether a payment is in the category picked and its name or category has the search in it */
export const matchesFilters = (payment: Filterable, { query, category }: PaymentFilters) => {
  const search = query.trim().toLowerCase();
  return (
    (category === ALL_CATEGORIES || payment.category === category) &&
    (!search ||
      payment.name.toLowerCase().includes(search) ||
      categoryLabel(payment.category).toLowerCase().includes(search))
  );
};

/* The categories the payments use, A–Z, for the category filter */
export const categoriesUsed = (payments: readonly Pick<Filterable, 'category'>[]) =>
  [...new Set(payments.map(payment => payment.category))].sort((a, b) =>
    categoryLabel(a).localeCompare(categoryLabel(b))
  );
