import { useForm, useFormState, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ERRORS } from '~/constants';
import { UpdateCurrentUserDocument, UserFieldsFragment } from '~/graphql/generated';
import { getApiErrorMessage, getErrorCode } from '~/lib/errors';
import { emailSchema, firstNameSchema, surnameSchema } from '~/lib/validation';
import { showToast } from '~/state/toast';

const schema = z.object({
  firstName: firstNameSchema,
  surname: surnameSchema,
  email: emailSchema,
  // Only asked for when the email is being changed, which the form checks
  currentPassword: z.string()
});

type DetailsValues = z.infer<typeof schema>;

/*
 * Name and email. The saved user comes back from the API, so the header and sidebar update too.
 * Changing the email asks for the current password; a name change alone doesn't.
 */
export const useDetailsForm = (user: UserFieldsFragment) => {
  const [updateCurrentUser] = useMutation(UpdateCurrentUserDocument);
  const form = useForm<DetailsValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user.firstName,
      surname: user.surname,
      email: user.email,
      currentPassword: ''
    }
  });
  const { setError, reset } = form;
  const email = useWatch({ control: form.control, name: 'email' });
  const emailChanged = email.trim() !== user.email;

  const onSubmit = form.handleSubmit(async ({ currentPassword, ...input }) => {
    if (emailChanged && !currentPassword) {
      setError(
        'currentPassword',
        { message: 'Enter your current password to change your email.' },
        { shouldFocus: true }
      );
      return;
    }
    try {
      await updateCurrentUser({
        variables: { input, currentPassword: emailChanged ? currentPassword : undefined }
      });
      reset({ ...input, currentPassword: '' });
      showToast({ message: 'Personal details saved' });
    } catch (error) {
      switch (getErrorCode(error)) {
        case ERRORS.USER_EXISTS:
          setError(
            'email',
            { message: 'An account with this email already exists.' },
            { shouldFocus: true }
          );
          break;
        case ERRORS.INVALID_CREDENTIALS:
          setError(
            'currentPassword',
            { message: 'That isn’t your current password.' },
            { shouldFocus: true }
          );
          break;
        case ERRORS.TOO_MANY_REQUESTS:
          // Too many password guesses: the API's message says how long to wait
          setError('currentPassword', { type: 'rateLimited', message: getApiErrorMessage(error) });
          break;
        case ERRORS.CURRENT_PASSWORD_REQUIRED:
          // A page open from before the prompt existed: the API's message tells the user to refresh
          setError('root', { message: getApiErrorMessage(error) });
          break;
        default:
          setError('root', { message: getApiErrorMessage(error) });
      }
    }
  });

  // useFormState rather than form.formState, which React Compiler would memoise
  const { errors, isSubmitting, isDirty } = useFormState({ control: form.control });

  return { register: form.register, errors, isSubmitting, isDirty, emailChanged, onSubmit };
};
