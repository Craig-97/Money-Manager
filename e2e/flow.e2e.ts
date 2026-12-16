import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { expect, type Page, test } from '@playwright/test';

const PAY_DAY = 15;

/*
 * The first payday after today, as the app works it out for a pay day of the 15th (the working day
 * before when that's a weekend; the test serves no bank holidays). Setting the browser's clock to
 * it makes the payday prompt appear, since setup counts as having started the cycle today.
 */
const nextPayday = () => {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' })
    .format(new Date())
    .split('-')
    .map(Number);
  const today = Date.UTC(year, month - 1, day);
  for (let offset = 0; offset < 3; offset++) {
    const date = new Date(Date.UTC(year, month - 1 + offset, PAY_DAY));
    while (date.getUTCDay() === 0 || date.getUTCDay() === 6) date.setUTCDate(date.getUTCDate() - 1);
    if (date.getTime() > today) return new Date(date.getTime() + 12 * 60 * 60 * 1000);
  }
  throw new Error('No payday found');
};

const continueSetup = async (page: Page, heading: string) => {
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
};

// Whatever the test did to the API's clock, the next one starts on today
test.afterEach(() => {
  fs.writeFileSync(process.env.E2E_CLOCK_FILE!, '0');
});

test('sign up, set up, pay a bill and reach payday', async ({ page }) => {
  // A new account each run, with a password nobody else could guess
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const password = `Aa1!${randomBytes(12).toString('hex')}`;

  await page.goto('/register');
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Surname').fill('Tester');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByRole('button', { name: 'Set up your account' }).click();

  // Setup, step 1: pay on the 15th of each month
  await expect(
    page.getByRole('heading', { level: 1, name: 'When do you get paid?' })
  ).toBeVisible();
  await page.getByRole('radio', { name: /^Set day/ }).check();
  await page.getByRole('textbox', { name: 'Day of the month' }).fill(String(PAY_DAY));
  await page.getByLabel('Take-home pay per month').fill('2500');
  await continueSetup(page, 'Where do you keep your money?');

  // Step 2: what's in the account pay lands in
  await page.getByLabel('Balance now').fill('1000');
  await continueSetup(page, 'Add your regular payments');

  // Step 3: rent from the suggestions, then a credit card debt
  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Rent' }).click();
  await dialog.getByLabel('Amount').fill('600');
  await dialog.getByRole('button', { name: 'Add payment' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Add custom payment' }).click();
  await dialog.getByLabel('Name').fill('Credit card');
  await dialog.getByLabel('Amount').fill('50');
  await dialog.getByRole('radio', { name: 'Debt' }).click();
  await dialog.getByLabel('Balance left').fill('1200');
  await dialog.getByLabel('Interest (APR)').fill('20');
  await dialog.getByRole('button', { name: 'Add payment' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Your regular payments (2)' })).toBeVisible();

  // Steps 4 and 5: nothing coming up, then save
  await continueSetup(page, 'Anything coming up?');
  await continueSetup(page, 'Check and finish');
  await page.getByRole('button', { name: 'Finish setup' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /You.re all set/ })).toBeVisible();
  await page.getByRole('button', { name: 'Go to dashboard' }).click();
  await page.getByRole('button', { name: /explore on my own/ }).click();

  // Dashboard: both payments are due today, so £650.00 is set aside from the £1,000.00
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  const overview = page.getByRole('article', { name: 'Free to spend' });
  const workings = overview.getByRole('group', { name: 'How free to spend is worked out' });
  const expectFigures = async ({
    bank,
    due,
    free
  }: {
    bank: string;
    due: string;
    free: string;
  }) => {
    await expect(workings).toContainText(
      new RegExp(`Bank balance\\s*${bank}\\s*−\\s*Payments Due\\s*${due}`)
    );
    await expect(overview.getByRole('paragraph').first()).toHaveText(free);
  };
  await expectFigures({ bank: '£1,000\\.00', due: '£650\\.00', free: '£350.00' });

  // Paying rent takes it off the bank balance and off what's due, so free to spend stays put
  const rentMenu = () => page.getByRole('button', { name: 'More actions for Rent' });
  await rentMenu().click();
  await page.getByRole('menuitem', { name: 'Mark as paid' }).click();
  await expect(
    page.getByText('Rent marked as paid · £600.00 off your balance', { exact: true })
  ).toBeVisible();
  await expectFigures({ bank: '£400\\.00', due: '£50\\.00', free: '£350.00' });

  // Undoing puts all of it back. Rent has left Upcoming, so it's found under Recurring
  await expect(rentMenu()).toBeHidden();
  await page.getByRole('radio', { name: /^Recurring/ }).check();
  await rentMenu().click();
  await page.getByRole('menuitem', { name: 'Mark as unpaid' }).click();
  await expect(
    page.getByText('Rent marked as unpaid · £600.00 added to your balance', { exact: true })
  ).toBeVisible();
  await expectFigures({ bank: '£1,000\\.00', due: '£650\\.00', free: '£350.00' });

  // Payday: the browser's clock moves to the next one
  // The API's clock moves with it: it refuses a payday that is still in its future
  const payday = nextPayday();
  fs.writeFileSync(process.env.E2E_CLOCK_FILE!, String(payday.getTime() - Date.now()));
  await page.clock.setFixedTime(payday);
  await page.reload();
  const prompt = page.getByRole('dialog');
  await expect(prompt.getByRole('heading', { name: /payday/ })).toBeVisible();

  // Both payments went unpaid last cycle: the balance asked for is the one projected with them paid
  const rentOutcome = prompt.getByRole('radiogroup', { name: 'What happened to Rent' });
  const balance = prompt.getByRole('textbox', { name: /Confirm your current account/ });
  await expect(
    prompt.getByRole('radiogroup', { name: 'What happened to Credit card' })
  ).toBeVisible();
  await expect(rentOutcome.getByRole('radio', { name: 'Paid' })).toBeChecked();
  await expect(balance).toHaveValue('2,850.00');

  // Rent didn't go out after all, so its £600.00 comes back
  await rentOutcome.getByRole('radio', { name: /go out/ }).check();
  await expect(balance).toHaveValue('3,450.00');

  await prompt.getByRole('button', { name: 'Start new cycle' }).click();
  await expect(prompt.getByRole('heading', { name: 'New cycle started' })).toBeVisible();
  await expect(prompt).toContainText('Current account set to £3,450.00');
  await prompt.getByRole('button', { name: 'Back to dashboard' }).click();
  await expect(prompt).toBeHidden();

  // The cycle is started, so the prompt doesn't come back
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  await expect(overview).toBeVisible();
  await expect(prompt).toBeHidden();

  // On a phone the dashboard fits the screen
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(overview).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
    )
    .toBeLessThanOrEqual(0);
});
