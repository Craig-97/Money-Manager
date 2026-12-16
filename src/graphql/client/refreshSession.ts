import { addTypenameToDocument } from '@apollo/client/utilities';
import { print } from 'graphql';
import { ERRORS } from '~/constants';
import { AuthSessionFragment, RefreshSessionDocument } from '../generated';
import { apiUrl } from './apiUrl';

// Asks for __typename as Apollo's own requests do. The user is written to the cache through the
// UserFields fragment, which only matches an object that says it's a User.
const REFRESH_QUERY = print(addTypenameToDocument(RefreshSessionDocument));

// null when the API says there is no session to refresh (no cookie, or it expired or was ended)
type RefreshResult = AuthSessionFragment | null;
export type RefreshFn = () => Promise<RefreshResult>;

let inFlight: Promise<RefreshResult> | null = null;

const request = async (): Promise<RefreshResult> => {
  // A plain fetch rather than Apollo, so a failed refresh can't set off another refresh
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ query: REFRESH_QUERY })
  });
  const body = (await response.json()) as {
    data?: { refreshSession: AuthSessionFragment } | null;
    errors?: { extensions?: { code?: string } }[];
  };

  if (body.data?.refreshSession) return body.data.refreshSession;
  if (body.errors?.some(e => e.extensions?.code === ERRORS.UNAUTHENTICATED)) return null;
  // Anything else, such as the API being down, isn't an answer about the session
  throw new Error('Could not refresh the session');
};

// The name is shared by every tab on this origin, which is what makes the lock cross-tab
const REFRESH_LOCK = 'money-manager-refresh-session';

/*
 * Only one tab refreshes at a time. The refresh cookie is shared by every tab and each one is
 * replaced by the API as it's used, so a tab that waits sends the cookie the other tab just got
 * rather than the old one. Without the Web Locks API (older browsers, tests) each tab still shares
 * one refresh between its own callers, and the API's short grace period covers the rest.
 */
const withRefreshLock = (run: () => Promise<RefreshResult>): Promise<RefreshResult> =>
  typeof navigator !== 'undefined' && navigator.locks
    ? navigator.locks.request(REFRESH_LOCK, run)
    : run();

/*
 * Swaps the refresh cookie for a new access token. Calls made while one is already running in
 * this tab share it, and tabs take turns.
 */
export const refreshSession: RefreshFn = () => {
  inFlight ??= withRefreshLock(request).finally(() => {
    inFlight = null;
  });
  return inFlight;
};
