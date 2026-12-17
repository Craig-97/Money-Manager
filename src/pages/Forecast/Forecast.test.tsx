import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { apiDate } from '~/test/dates';
import { freshBudget } from '~/test/fakeApi';
import { renderApp } from '~/test/renderApp';
import { setViewportWidth } from '~/test/viewport';

// Nothing due before payday, so free to spend is the £1,000 balance; £2,500 income and a £750
// mortgage that isn't due until well after payday
const budget = () => {
  const data = freshBudget();
  data.oneOffPayments = [];
  data.recurringPayments[0].nextDueDate = apiDate('2099-01-28');
  return data;
};

const renderForecast = () => renderApp({ route: '/forecast', budget: budget() });

describe('forecast', () => {
  it('projects the balance at a monthly spend', async () => {
    const { user } = renderForecast();

    const spend = await screen.findByLabelText('Spend per month');
    // Starts at the recurring £750 rounded up to the next £500
    expect(spend).toHaveValue('1,000');
    const figures = screen.getByRole('region', { name: 'Key figures' });
    // £1,000 + 12 × (£2,500 − £1,000)
    expect(within(figures).getByText('£19,000')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Recurring (£750)' }));

    expect(spend).toHaveValue('750');
    expect(within(figures).getByText('£22,000')).toBeInTheDocument();
    expect(
      screen.getByText('You’re spending exactly your recurring payments, so both lines match.')
    ).toBeInTheDocument();
  });

  it('allows a spend above the income, running the balance down', async () => {
    const { user } = renderForecast();

    const spend = await screen.findByLabelText('Spend per month');
    await user.clear(spend);
    await user.type(spend, '3000');

    expect(spend).toHaveValue('3,000');
    const figures = screen.getByRole('region', { name: 'Key figures' });
    // £1,000 + 12 × (£2,500 − £3,000)
    expect(within(figures).getByText('−£5,000')).toBeInTheDocument();
  });

  it('pages through two years month by month', async () => {
    const { user } = renderForecast();

    const table = await screen.findByRole('table', { name: 'Month by month' });
    expect(within(table).getAllByRole('row')).toHaveLength(7);
    expect(screen.getByText('1–6 of 24 months')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next months' }));

    expect(screen.getByText('7–12 of 24 months')).toBeInTheDocument();

    // Before or after payday starts the table again from the first page
    await user.click(screen.getByRole('radio', { name: 'After payday' }));
    expect(screen.getByText('1–6 of 24 months')).toBeInTheDocument();
  });

  it('goes back to page 1 when the spend changes, offering 6, 12 and 24 rows', async () => {
    const { user } = renderForecast();

    await user.click(await screen.findByRole('button', { name: 'Next months' }));
    expect(screen.getByText('7–12 of 24 months')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Recurring (£750)' }));
    expect(screen.getByText('1–6 of 24 months')).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Rows per page, 6' }));
    const options = await screen.findAllByRole('option');
    expect(options.map(option => option.textContent)).toEqual(['6', '12', '24']);
  });

  it('lists every month on a phone, with no pager', async () => {
    setViewportWidth(375);
    renderForecast();

    const heading = await screen.findByRole('heading', { name: 'Month by month' });
    expect(within(heading.closest('section')!).getAllByRole('listitem')).toHaveLength(24);
    expect(screen.queryByRole('button', { name: 'Next months' })).not.toBeInTheDocument();
  });
});
