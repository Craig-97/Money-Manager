import { screen, within } from '@testing-library/react';
import { UserEvent } from '@testing-library/user-event';

/* Picks the category in the payment form, which a new payment needs before it's added */
export const chooseCategory = async (
  user: UserEvent,
  { dialog, category }: { dialog: HTMLElement; category: string }
) => {
  await user.click(within(dialog).getByRole('combobox', { name: 'Category' }));
  await user.click(await screen.findByRole('option', { name: category }));
};
