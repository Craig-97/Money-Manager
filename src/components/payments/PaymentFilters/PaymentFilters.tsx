import { ALL_CATEGORIES, categoryLabel } from '~/lib/payments';
import { SearchInput, Select } from '../../form';

export interface PaymentFiltersProps {
  // The search and category picked, and the categories there are to pick from
  filters: {
    query: string;
    setQuery: (query: string) => void;
    category: string;
    setCategory: (category: string) => void;
    categories: readonly string[];
  };
}

/* Desktop: search by name or category, and narrow to one category */
export const PaymentFilters = ({ filters }: PaymentFiltersProps) => {
  const { query, setQuery, category, setCategory, categories } = filters;
  const options = [
    { value: ALL_CATEGORIES, label: 'All categories' },
    ...categories.map(value => ({ value, label: categoryLabel(value) }))
  ];

  return (
    <div className="flex flex-wrap items-center gap-2.5 px-1">
      <SearchInput
        aria-label="Search payments"
        placeholder="Search by name or category"
        value={query}
        onChange={event => setQuery(event.target.value)}
        onClear={() => setQuery('')}
        boxClassName="h-12 min-w-[220px] flex-[1_1_260px]"
      />
      <Select
        aria-label="Category"
        variant="pill"
        value={category}
        onValueChange={setCategory}
        options={options}
        className="h-12 min-w-[200px]"
      />
    </div>
  );
};
