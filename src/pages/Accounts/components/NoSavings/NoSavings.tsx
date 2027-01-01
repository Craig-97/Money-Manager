import { Plus } from 'lucide-react';
import { Button } from '~/components/ui';
import { useAccountDialogStore } from '~/state/accountDialog';

/* In the Savings list before there are any: what they're for, and a way to add one */
export const NoSavings = () => {
  const openAdd = useAccountDialogStore(s => s.openAdd);

  return (
    <div className="flex flex-col items-start gap-3 px-2.5 py-3 md:px-2">
      <p className="text-sm font-medium text-muted">
        No savings yet. Add an account to see everything you have in one place.
      </p>
      <Button onClick={openAdd} className="px-4">
        <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
        Add savings account
      </Button>
    </div>
  );
};
