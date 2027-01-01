// Each page is its own chunk. The router loads them lazily, and nav links call these on
// hover or focus so the chunk is usually ready by the time the link is clicked. The signed-in
// shell (nav, dialogs, tour) is a chunk too, so visitors who aren't signed in never download it.
export const pageModules = {
  appShell: () => import('~/components/layout/AppShell'),
  dashboard: () => import('~/pages/Dashboard'),
  recurring: () => import('~/pages/Recurring'),
  spending: () => import('~/pages/Spending'),
  forecast: () => import('~/pages/Forecast'),
  accounts: () => import('~/pages/Accounts'),
  debts: () => import('~/pages/Debts'),
  notes: () => import('~/pages/Notes'),
  reminders: () => import('~/pages/Reminders'),
  profile: () => import('~/pages/Profile'),
  setup: () => import('~/pages/Setup'),
  landing: () => import('~/pages/Landing'),
  signIn: () => import('~/pages/SignIn'),
  register: () => import('~/pages/Register'),
  forgotPassword: () => import('~/pages/ForgotPassword'),
  resetPassword: () => import('~/pages/ResetPassword'),
  privacy: () => import('~/pages/Privacy')
} as const;

export type PageName = keyof typeof pageModules;

export const preloadPage = (page: PageName) => {
  void pageModules[page]();
};

// Called as someone signs in, so the shell and dashboard are ready when the session starts
export const preloadSignedInApp = () => {
  preloadPage('appShell');
  preloadPage('dashboard');
};
