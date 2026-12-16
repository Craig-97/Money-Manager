import { useState } from 'react';
import { TypedDocumentNode } from '@apollo/client';
import { useMutation } from '@apollo/client/react';
import { ERRORS } from '~/constants';
import { DeleteCurrentUserDocument, LogoutEverywhereDocument } from '~/graphql/generated';
import { useLogout } from '~/hooks/useLogout';
import { getApiErrorMessage, getErrorCode } from '~/lib/errors';

/*
 * Something that ends with signing out, behind a confirmation: deleting the account, or signing out
 * on every device. Signs out here once it's done. Deleting the account also asks for the current
 * password (`needsPassword`), which the API checks.
 */
export const useConfirmedSignOut = (
  mutation: typeof DeleteCurrentUserDocument | typeof LogoutEverywhereDocument,
  { failed, needsPassword = false }: { failed: string; needsPassword?: boolean }
) => {
  // Only the delete takes a password; the other has no variables
  const [run, { loading }] = useMutation(
    mutation as TypedDocumentNode<unknown, { currentPassword?: string }>
  );
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');

  const confirm = async () => {
    setError(null);
    if (needsPassword && !password) {
      setError('Enter your current password to continue.');
      return;
    }
    try {
      await run(needsPassword ? { variables: { currentPassword: password } } : undefined);
      setOpen(false);
      logout();
    } catch (caught) {
      setError(
        getErrorCode(caught) === ERRORS.INVALID_CREDENTIALS
          ? 'That isn’t your current password.'
          : getApiErrorMessage(caught, failed)
      );
    }
  };

  return {
    open,
    setOpen: (next: boolean) => {
      setOpen(next);
      if (!next) {
        setError(null);
        setPassword('');
      }
    },
    // Set when the dialog asks for the current password
    password: needsPassword ? { value: password, onChange: setPassword } : null,
    error,
    loading,
    confirm: () => void confirm()
  };
};

export type ConfirmedSignOut = ReturnType<typeof useConfirmedSignOut>;
