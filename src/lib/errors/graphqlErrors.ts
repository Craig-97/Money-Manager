import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';
import { ERRORS, ErrorCode } from '~/constants';

/* The API's error code from the first GraphQL error, e.g. BUDGET_NOT_LINKED */
export const getErrorCode = (error: unknown): ErrorCode | undefined => {
  if (!CombinedGraphQLErrors.is(error)) return undefined;
  return error.errors[0]?.extensions?.code as ErrorCode | undefined;
};

export const hasErrorCode = (error: unknown, code: ErrorCode) => getErrorCode(error) === code;

/* The API marks an UNAUTHENTICATED error as `expired` or `invalid` */
export const isSessionError = (error: unknown) => {
  if (!CombinedGraphQLErrors.is(error)) return false;
  return error.errors.some(e => e.extensions?.code === ERRORS.UNAUTHENTICATED);
};

/*
 * The API's message for a GraphQL error. Anything else, such as no connection, gets the fallback
 * rather than the browser's technical message.
 */
export const getApiErrorMessage = (
  error: unknown,
  fallback = "Couldn't reach Money Manager. Check your connection and try again."
) => (CombinedGraphQLErrors.is(error) ? (error.errors[0]?.message ?? fallback) : fallback);

/*
 * Whether the API turned an operation down because it asks for something the API doesn't have, such
 * as a field added in a newer version. Nothing ran, so asking again without it is safe. It comes
 * back as a 400 whose body is the GraphQL response.
 */
export const isUnknownFieldError = (error: unknown) =>
  hasErrorCode(error, ERRORS.GRAPHQL_VALIDATION_FAILED) ||
  (ServerError.is(error) && error.bodyText.includes(ERRORS.GRAPHQL_VALIDATION_FAILED));
