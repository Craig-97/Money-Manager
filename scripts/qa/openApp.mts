/*
 * Opens the app from `npm run stack` in Chromium, signed in to a new account with a budget, for the
 * throwaway scripts that check a change (see .claude/skills/verify/SKILL.md).
 *
 *   const { page, api, shot, errors, close } = await openApp();
 *
 * The address is fixed to the local stack, so it can't sign up or write to the live app.
 */
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import type { CreateBudgetInput } from '../../src/graphql/generated/schema';

const APP_URL = 'http://localhost:4173';

const DESKTOP = { width: 1440, height: 900 };
// iPhone SE, the narrowest screen the app supports
const MOBILE = { width: 375, height: 667 };

// Today in the UK, as YYYY-MM-DD: the app and API work in UK days
export const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());

// £1,000.00 in the bank with rent and a card payment due today, so £350.00 is free to spend
const sampleBudget = (): CreateBudgetInput => ({
  bankBalance: 1000,
  monthlyIncome: 2500,
  payday: { frequency: 'MONTHLY', type: 'LAST_DAY' },
  recurringPayments: [
    {
      name: 'Rent',
      amount: 600,
      category: 'BILLS',
      frequency: 'MONTHLY',
      type: 'EXPENSE',
      firstPaymentDate: today()
    },
    {
      name: 'Credit card',
      amount: 50,
      category: 'FINANCES',
      frequency: 'MONTHLY',
      type: 'EXPENSE',
      firstPaymentDate: today(),
      debt: { balance: 1200, apr: 20 }
    }
  ]
});

interface Options {
  // null leaves the account without a budget, so the app shows setup
  budget?: CreateBudgetInput | null;
  // Where screenshots go
  out?: string;
}

interface Reply {
  data?: Record<string, unknown> | null;
  errors?: { message: string; extensions?: { code?: string; field?: string } }[];
}

export const openApp = async ({
  budget = sampleBudget(),
  out = 'test-results/verify'
}: Options = {}) => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    baseURL: APP_URL,
    viewport: DESKTOP,
    timezoneId: 'Europe/London',
    locale: 'en-GB',
    reducedMotion: 'reduce'
  });
  let token = '';

  // Sends a query straight to the API as the signed-in user. Pass `signedOut` to send no token
  const api = async (
    query: string,
    { variables, signedOut }: { variables?: object; signedOut?: boolean } = {}
  ) => {
    const response = await context.request.post('/graphql', {
      headers: token && !signedOut ? { Authorization: `Bearer ${token}` } : {},
      data: { query, variables }
    });
    return (await response.json()) as Reply;
  };

  const mustWork = async (query: string, input: object) => {
    const { data, errors } = await api(query, { variables: { input } });
    if (errors?.length || !data) throw new Error(errors?.map(e => e.message).join('; '));
    return data;
  };

  try {
    const account = await mustWork(
      'mutation ($input: RegisterInput!) { registerAndLogin(input: $input) { token } }',
      {
        firstName: 'Ada',
        surname: 'Tester',
        email: `verify-${randomBytes(6).toString('hex')}@example.com`,
        password: `Aa1!${randomBytes(12).toString('hex')}`
      }
    );
    token = (account.registerAndLogin as { token: string }).token;
    if (budget) {
      await mustWork(
        'mutation ($input: CreateBudgetInput!) { createBudget(input: $input) { budget { id } } }',
        budget
      );
      // Otherwise the first-time welcome covers the page
      await api('mutation { markTourSeen { user { id } } }');
    }
  } catch (error) {
    await browser.close();
    throw error;
  }

  const page = await context.newPage();
  // The app only tries the session cookie in a browser that has signed in before
  await page.addInitScript(() => localStorage.setItem('mm-session', '1'));
  // The app gets a new token when one expires, such as after the clock moves, so `api` uses its latest
  page.on('request', request => {
    token = request.headers().authorization?.replace('Bearer ', '') ?? token;
  });
  const errors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));

  // Saves <name>-desktop.png and <name>-mobile.png and fails if the page scrolls sideways
  const shot = async (name: string) => {
    fs.mkdirSync(out, { recursive: true });
    for (const [size, viewport] of Object.entries({ mobile: MOBILE, desktop: DESKTOP })) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      const file = path.resolve(out, `${name}-${size}.png`);
      await page.screenshot({ path: file });
      console.log(file);
      if (overflow > 0) throw new Error(`${name} scrolls sideways by ${overflow}px on ${size}`);
    }
  };

  return { page, api, shot, errors, close: () => browser.close() };
};
