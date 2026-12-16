import { Label, TextInput } from '~/components/form';
import { Modal, ModalActions } from '~/components/ui';
import { ConfirmedSignOut } from '../../../hooks';

interface ConfirmSignOutDialogProps {
  confirmed: ConfirmedSignOut;
  title: string;
  body: string;
  // Closes without doing it
  keepLabel: string;
  action: {
    label: string;
    variant: 'accent' | 'danger';
  };
}

/* "Delete your account?" or "Sign out everywhere?": what happens, then keep or go ahead */
export const ConfirmSignOutDialog = ({
  confirmed,
  title,
  body,
  keepLabel,
  action: { label, variant }
}: ConfirmSignOutDialogProps) => (
  <Modal
    open={confirmed.open}
    onOpenChange={confirmed.setOpen}
    title={title}
    footer={
      <ModalActions
        cancel={{ label: keepLabel, onClick: () => confirmed.setOpen(false) }}
        confirm={{
          label,
          onClick: confirmed.confirm,
          loading: confirmed.loading,
          variant
        }}
      />
    }>
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-muted">{body}</p>
      {confirmed.password ? (
        <div>
          <Label htmlFor="confirm-password">Current password</Label>
          <TextInput
            id="confirm-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            invalid={!!confirmed.error}
            aria-describedby={confirmed.error ? 'confirm-password-error' : undefined}
            value={confirmed.password.value}
            onChange={event => confirmed.password?.onChange(event.target.value)}
          />
        </div>
      ) : null}
      {confirmed.error ? (
        <p id="confirm-password-error" role="alert" className="text-sm font-bold text-expense">
          {confirmed.error}
        </p>
      ) : null}
    </div>
  </Modal>
);
