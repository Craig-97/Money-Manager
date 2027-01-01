import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { apiDate } from '~/test/dates';
import { createFakeApi, FakeBudget, FakePaidPayment, freshBudget } from '~/test/fakeApi';
import { renderApp } from '~/test/renderApp';
import { setViewportWidth } from '~/test/viewport';

// Friday 2 October 2026; payday is the last working day, Friday 30 October. Only Date is faked.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-02T09:00:00'));
});
afterEach(() => {
  vi.useRealTimers();
});

const paid = (fields: Partial<FakePaidPayment>): FakePaidPayment => ({
  id: 'paid',
  kind: 'PAID',
  recurringPaymentId: null,
  name: 'Tesco',
  category: 'GROCERIES',
  type: 'EXPENSE',
  date: apiDate('2026-09-02'),
  amount: 800,
  estimated: false,
  frequency: null,
  iconUrl: null,
  account: null,
  paysInto: null,
  ...fields
});

// Nothing due before payday, so free to spend is the £1,000 balance; £2,500 income and a £750
// mortgage that isn't due until well after payday
const budget = (overrides: Partial<FakeBudget> = {}) => {
  const data = freshBudget({ oneOffPayments: [], ...overrides });
  data.recurringPayments[0].nextDueDate = apiDate('2099-01-28');
  return data;
};

// A finished cycle of £800 spent and £36 back
const withHistory = () =>
  budget({
    payCycles: [
      { start: apiDate('2026-09-25'), end: null, recordedFrom: null, payments: [] },
      {
        start: apiDate('2026-08-28'),
        end: apiDate('2026-09-24'),
        recordedFrom: null,
        payments: [paid({}), paid({ id: 'refund', type: 'INCOME', amount: 36 })]
      }
    ]
  });

// £95 of car insurance each February, added to the mortgage
const withInsurance = () => {
  const data = budget();
  const [mortgage] = data.recurringPayments;
  data.recurringPayments.push({
    ...mortgage,
    id: 'insurance',
    name: 'Car insurance',
    amount: 95,
    frequency: 'ANNUALLY',
    firstPaymentDate: apiDate('2026-02-10'),
    nextDueDate: apiDate('2027-02-10')
  });
  return data;
};

const renderForecast = (data = budget()) => renderApp({ route: '/forecast', budget: data });

const findSpend = () => screen.findByLabelText('Monthly spend in pounds');
const figure = (title: string) =>
  screen.getByRole('heading', { name: title }).closest('article, section');
const monthsTable = () => screen.getByRole('table', { name: 'Month by month' });

describe('forecast', () => {
  it('starts from recurring payments rounded up until there’s a full cycle', async () => {
    renderForecast();

    expect(await findSpend()).toHaveValue('1,000');
    // £1,000 + 12 × (£2,500 − £1,000)
    expect(figure('In 12 months')).toHaveTextContent(
      '+£18,000£19,000.00By October 2027, before payday'
    );
    expect(figure('Free to spend now')).toHaveTextContent('£1,000.00');
    expect(figure('Payday balance')).toHaveTextContent('£3,500.00');
    expect(figure('Left over each month')).toHaveTextContent('+£1,500.00After what you spend');
    expect(screen.queryByRole('radio', { name: /^Usual/ })).not.toBeInTheDocument();
    expect(screen.getByText(/until there’s a full pay cycle to go on/)).toBeInTheDocument();
  });

  it('starts from the usual spend once it’s known, and says what it’s made of', async () => {
    const { user } = renderForecast(withHistory());

    const spend = await findSpend();
    expect(spend).toHaveValue('764');
    expect(screen.getByRole('radio', { name: 'Usual £764' })).toBeChecked();
    expect(
      screen.getByText('Usual is £800.00 spent, less £36.00 in: from your last pay cycle.')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Recurring only £750' }));
    expect(spend).toHaveValue('750');
    // £1,000 + 12 × (£2,500 − £750)
    expect(figure('In 12 months')).toHaveTextContent('£22,000.00');

    await user.click(screen.getByRole('radio', { name: 'All my pay £2,500' }));
    expect(figure('Left over each month')).toHaveTextContent('£0.00');

    // Typing one of the amounts picks it too
    await user.clear(spend);
    await user.type(spend, '764');
    expect(screen.getByRole('radio', { name: 'Usual £764' })).toBeChecked();
    await user.type(spend, '0');
    expect(screen.getByRole('radio', { name: 'Usual £764' })).not.toBeChecked();
  });

  it('still works when past payments can’t be read', async () => {
    const api = createFakeApi({ budget: withHistory() });
    api.failNext('Spending', { code: 'INTERNAL_SERVER_ERROR' });
    renderApp({ route: '/forecast', api });

    expect(await findSpend()).toHaveValue('1,000');
    expect(screen.getByText(/as your past payments couldn’t be read/)).toBeInTheDocument();
  });

  it('offers to try again when the budget can’t be read', async () => {
    const api = createFakeApi({ budget: budget() });
    api.failNext('Budget', { code: 'INTERNAL_SERVER_ERROR' });
    const { user } = renderApp({ route: '/forecast', api });

    await user.click(await screen.findByRole('button', { name: /try again/i }));
    expect(await findSpend()).toBeInTheDocument();
  });

  it('allows a spend above the income, running the balance down', async () => {
    const { user } = renderForecast();

    const spend = await findSpend();
    await user.clear(spend);
    await user.type(spend, '3000');

    expect(spend).toHaveValue('3,000');
    // £1,000 + 12 × (£2,500 − £3,000)
    expect(figure('In 12 months')).toHaveTextContent('−£5,000.00');
    expect(screen.getByRole('group', { name: 'The year ahead' })).toHaveTextContent(
      'Saved in 12 months−£6,000.00'
    );
  });

  it('takes a yearly payment off once in the cards, chart and table alike', async () => {
    const { user } = renderForecast(withInsurance());
    await findSpend();

    expect(figure('In 12 months')).toHaveTextContent('£18,905.00');
    expect(figure('Left over each month')).toHaveTextContent(
      '+£1,500.00Before £95.00 a year in yearly payments'
    );
    expect(screen.getByRole('group', { name: 'The year ahead' })).toHaveTextContent(
      'Quarterly and yearly−£95.00a yearSaved in 12 months+£17,905.00'
    );
    const february = within(monthsTable()).getByRole('row', { name: /February 2027/ });
    expect(february).toHaveTextContent(
      'February 2027Fri 26 FebCar insurance −£95.00+£1,405.00£6,905.00'
    );

    const chart = screen.getByRole('slider', { name: 'Your balance before each payday' });
    expect(chart).toHaveAttribute(
      'aria-valuetext',
      'Oct 2027, Spending £1,000 a month £18,905.00, Recurring only £21,905.00'
    );
    chart.focus();
    await user.keyboard('{Home}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(chart).toHaveAttribute(
      'aria-valuetext',
      expect.stringMatching(/^Feb 2027, .*£6,905\.00, .*, Car insurance −£95\.00$/)
    );

    await user.click(screen.getByRole('radio', { name: '24 months' }));
    expect(screen.getByRole('slider', { name: 'Your balance before each payday' })).toHaveAttribute(
      'aria-valuetext',
      expect.stringMatching(/^Oct 2028, .*£36,810\.00/)
    );
  });

  it('pages through two years month by month, before or after payday', async () => {
    const { user } = renderForecast();
    await findSpend();

    expect(within(monthsTable()).getAllByRole('row')).toHaveLength(7);
    await user.click(screen.getByRole('button', { name: 'Next months' }));
    expect(screen.getByText('7–12 of 24 months')).toBeInTheDocument();

    // Before or after payday starts the table again from the first page
    await user.click(screen.getByRole('radio', { name: 'After payday' }));
    expect(screen.getByText('1–6 of 24 months')).toBeInTheDocument();
    expect(within(monthsTable()).getByRole('row', { name: /October 2026/ })).toHaveTextContent(
      '£3,500.00'
    );
  });

  it('goes back to page 1 when the spend changes, offering 6, 12 and 24 rows', async () => {
    const { user } = renderForecast();

    await user.click(await screen.findByRole('button', { name: 'Next months' }));
    expect(screen.getByText('7–12 of 24 months')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Recurring only £750' }));
    expect(screen.getByText('1–6 of 24 months')).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Rows per page, 6' }));
    const options = await screen.findAllByRole('option');
    expect(options.map(option => option.textContent)).toEqual(['6', '12', '24']);
  });

  it('leaves out yearly payments from a kept-out account, and one that stops first', async () => {
    const data = withInsurance();
    const insurance = data.recurringPayments[1];
    data.accounts = [
      {
        id: 'work',
        name: 'Work card',
        kind: 'SPENDING',
        balance: 300,
        counts: false,
        interest: null,
        purpose: null,
        balanceUpdatedAt: apiDate('2026-10-01')
      }
    ];
    data.recurringPayments.push(
      { ...insurance, id: 'work-phone', name: 'Work phone', amount: 500, account: 'work' },
      {
        ...insurance,
        id: 'course',
        name: 'Course',
        amount: 30,
        lastPaymentDate: apiDate('2028-02-09')
      }
    );
    const { user } = renderForecast(data);
    await findSpend();

    // £19,000 less £95 and the course's last £30
    expect(figure('In 12 months')).toHaveTextContent('£18,875.00');
    await user.click(screen.getByRole('button', { name: 'Next months' }));
    await user.click(screen.getByRole('button', { name: 'Next months' }));
    expect(within(monthsTable()).getByRole('row', { name: /February 2028/ })).toHaveTextContent(
      'February 2028Tue 29 FebCar insurance −£95.00+£1,405.00£24,780.00'
    );
    expect(screen.queryByText(/Work phone/)).not.toBeInTheDocument();
  });

  it('scales the usual spend to a month when pay is weekly', async () => {
    const data = budget({
      payday: {
        ...freshBudget().payday!,
        frequency: 'WEEKLY',
        type: 'SET_WEEKDAY',
        weekday: 'FRIDAY',
        firstPayDate: apiDate('2026-10-02')
      },
      payCycles: [
        { start: apiDate('2026-10-02'), end: null, recordedFrom: null, payments: [] },
        {
          start: apiDate('2026-09-25'),
          end: apiDate('2026-10-01'),
          recordedFrom: null,
          payments: [paid({ date: apiDate('2026-09-28'), amount: 120 })]
        }
      ]
    });
    renderForecast(data);

    // £120 a week, 52 weeks a year
    expect(await findSpend()).toHaveValue('520');
    expect(screen.getByText(/^Usual is £520\.00 spent/)).toBeInTheDocument();
    expect(figure('Payday balance')).toHaveTextContent('Fri 9 Oct, in 7 days');
  });

  it('works without a payday or any payments', async () => {
    renderForecast(
      freshBudget({
        payday: null,
        recurringPayments: [],
        oneOffPayments: [],
        bankBalance: 0,
        monthlyIncome: 0
      })
    );

    expect(await findSpend()).toHaveValue('500');
    expect(figure('In 12 months')).toHaveTextContent('−£6,000.00');
    expect(figure('Free to spend now')).toHaveTextContent('£0.00');
    expect(screen.queryByText('Quarterly or yearly payment')).not.toBeInTheDocument();
  });

  it('can be worked from the keyboard', async () => {
    const { user } = renderForecast(withHistory());
    const spend = await findSpend();

    await user.click(spend);
    await user.tab();
    expect(screen.getByRole('slider', { name: 'Monthly spend slider' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Usual £764' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    await user.keyboard(' ');
    expect(screen.getByRole('radio', { name: 'Recurring only £750' })).toBeChecked();
    expect(spend).toHaveValue('750');
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Before payday' })).toHaveFocus();
  });

  it('shows the figures in one card on a phone, and six months at a time', async () => {
    setViewportWidth(375);
    const { user } = renderForecast(withInsurance());
    await findSpend();

    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Free to spend now£1,000.00Payday balance£3,500.00Left over each month+£1,500.00'
    );
    const list = screen.getByRole('article', { name: 'Month by month' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    expect(within(list).getByText(/Car insurance/)).toHaveTextContent('Car insurance −£95.00');

    const more = screen.getByRole('button', { name: 'Show more months' });
    await user.click(more);
    await user.click(more);
    await user.click(more);
    expect(within(list).getAllByRole('listitem')).toHaveLength(24);
    expect(more).not.toBeInTheDocument();
  });
});
