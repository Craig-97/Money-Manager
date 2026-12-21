import { Outlet } from 'react-router';
import { usePrefsSync } from '~/hooks/usePrefsSync';
import { useRestoreSession } from '~/hooks/useRestoreSession';
import { useServerPrefs } from '~/hooks/useServerPrefs';
import { useWindowTopOnNavigate } from '~/hooks/useWindowTopOnNavigate';

/* Wraps every route: signs back in from the refresh cookie, keeps the theme and accent in step with
 * the saved preferences, and starts each new page at its top */
export const RootLayout = () => {
  useRestoreSession();
  usePrefsSync();
  useServerPrefs();
  useWindowTopOnNavigate();

  return <Outlet />;
};
