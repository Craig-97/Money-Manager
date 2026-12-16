import { FieldError, Label, TextInput } from '~/components/form';
import { UserFieldsFragment } from '~/graphql/generated';
import { useDetailsForm } from '../../../hooks';
import { SaveFooter } from '../SaveFooter';
import { SECTION_ICONS } from '../sectionIcons';
import { helpClasses } from '../settingsClasses';
import { SettingsTile } from '../SettingsTile';

const errorId = (field: string) => `details-${field}-error`;

/* First name, surname and the email they sign in with */
export const DetailsSection = ({ user }: { user: UserFieldsFragment }) => {
  const { register, errors, isSubmitting, isDirty, emailChanged, onSubmit } = useDetailsForm(user);

  return (
    <SettingsTile
      id="personal"
      icon={SECTION_ICONS.personal}
      title="Personal details"
      description="Your name and the email you sign in with."
      mobileDescription="Your name and sign-in email."
      onSubmit={() => void onSubmit()}
      footer={
        <SaveFooter
          help="Your name shows in the sidebar and on this page."
          error={errors.root?.message}
          disabled={!isDirty}
          loading={isSubmitting}
        />
      }>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="details-first">First name</Label>
          <TextInput
            id="details-first"
            autoComplete="given-name"
            invalid={!!errors.firstName}
            aria-describedby={errors.firstName ? errorId('first') : undefined}
            {...register('firstName')}
          />
          {errors.firstName ? (
            <FieldError id={errorId('first')}>{errors.firstName.message}</FieldError>
          ) : null}
        </div>
        <div>
          <Label htmlFor="details-surname">Surname</Label>
          <TextInput
            id="details-surname"
            autoComplete="family-name"
            invalid={!!errors.surname}
            aria-describedby={errors.surname ? errorId('surname') : undefined}
            {...register('surname')}
          />
          {errors.surname ? (
            <FieldError id={errorId('surname')}>{errors.surname.message}</FieldError>
          ) : null}
        </div>
      </div>
      <div>
        <Label htmlFor="details-email">Email</Label>
        <TextInput
          id="details-email"
          type="email"
          autoComplete="email"
          invalid={!!errors.email}
          aria-describedby={errors.email ? errorId('email') : 'details-email-help'}
          {...register('email')}
        />
        {errors.email ? (
          <FieldError id={errorId('email')} alert>
            {errors.email.message}
          </FieldError>
        ) : (
          <p id="details-email-help" className={`mt-2 ${helpClasses}`}>
            You’ll sign in with this from now on.
          </p>
        )}
      </div>
      {emailChanged ? (
        <div>
          <Label htmlFor="details-password">Current password</Label>
          <TextInput
            id="details-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            invalid={!!errors.currentPassword}
            aria-describedby={
              errors.currentPassword ? errorId('password') : 'details-password-help'
            }
            {...register('currentPassword')}
          />
          {errors.currentPassword ? (
            <FieldError id={errorId('password')} alert>
              {errors.currentPassword.message}
            </FieldError>
          ) : (
            <p id="details-password-help" className={`mt-2 ${helpClasses}`}>
              Needed to change your email. We’ll also tell your old address.
            </p>
          )}
        </div>
      ) : null}
    </SettingsTile>
  );
};
