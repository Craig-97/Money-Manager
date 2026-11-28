import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { AccountInterestInput } from '~/graphql/generated';
import { useBackToAccount } from '~/hooks/useBackToAccount';
import { Account, pendingInterest } from '~/lib/accounts';
import { useAccountQuickStore } from '~/state/accountQuick';
import { Modal, ModalActions } from '../../ui';
import { checkInterestDraft, InterestDraft, interestDraftOf } from '../accountDraft';
import { AccountSummary } from '../AccountSummary';
import { InterestFields } from '../InterestFields';

interface InterestDialogProps {
  accounts: readonly Account[];
  today: Date;
  onSave: (account: Account, interest: AccountInterestInput | null) => Promise<boolean>;
}

/*
 * Interest: a savings account's rate and when it's paid, on its own, as Update balance is for its
 * balance. Edit account has the same fields with everything else.
 */
export const InterestDialog = ({ accounts, today, onSave }: InterestDialogProps) => {
  const { open, accountId, opened, close } = useAccountQuickStore(
    useShallow(s => ({
      open: s.open === 'interest',
      accountId: s.accountId,
      opened: s.opened,
      close: s.close
    }))
  );
  const account = accounts.find(item => item.id === accountId);
  const back = useBackToAccount(account?.id);
  const [draft, setDraft] = useState<InterestDraft>(() => interestDraftOf(account, today));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  // A new opening starts from its interest (React's "reset state on a prop change" pattern)
  const [currentOpening, setCurrentOpening] = useState(opened);
  if (opened !== currentOpening) {
    setCurrentOpening(opened);
    setDraft(interestDraftOf(account, today));
    setSubmitted(false);
  }

  if (!account) return null;
  const check = checkInterestDraft(draft, { today, before: interestDraftOf(account, today) });

  const save = async () => {
    setSubmitted(true);
    if (!check.valid) return;
    if (check.unchanged) {
      close();
      return;
    }
    setSaving(true);
    const saved = await onSave(account, check.input);
    setSaving(false);
    if (saved) close();
  };

  return (
    <Modal
      open={open}
      onOpenChange={next => (next ? undefined : close())}
      title="Interest"
      onBack={back}
      backLabel={`Back to ${account.name}`}
      initialFocusId="account-rate"
      footer={
        <ModalActions
          cancel={{ onClick: close }}
          confirm={{ label: 'Save interest', onClick: () => void save(), loading: saving }}
        />
      }>
      <AccountSummary account={account} today={today} named />
      <InterestFields
        draft={draft}
        set={fields => setDraft(current => ({ ...current, ...fields }))}
        errors={submitted ? check.errors : {}}
        balance={account.balance}
        today={today}
        builtUp={pendingInterest(account, today)}
      />
    </Modal>
  );
};
