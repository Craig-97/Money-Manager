import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useTablePaging } from '~/hooks/useTablePaging';
import { TablePager } from './TablePager';

const Table = ({ count }: { count: number }) => {
  const rows = Array.from({ length: count }, (_, i) => `Row ${i + 1}`);
  const table = useTablePaging(rows, { sizes: [10, 25, 50], headingId: 'title' });

  return (
    <>
      <h2 id="title">Payments</h2>
      <ul>
        {table.rows.map(row => (
          <li key={row}>{row}</li>
        ))}
      </ul>
      {table.showsPager ? <TablePager table={table} counts="recurring" of="payments" /> : null}
    </>
  );
};

describe('TablePager', () => {
  afterEach(() => vi.restoreAllMocks());

  it('pages through the rows, naming what it counts', async () => {
    const user = userEvent.setup();
    render(<Table count={34} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.getByText('1–10 of 34 recurring')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous payments' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    await user.click(screen.getByRole('button', { name: 'Next payments' }));

    expect(screen.getByText('31–34 of 34 recurring')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Next payments' })).toBeDisabled();
  });

  it('shows more rows per page from the first page', async () => {
    const user = userEvent.setup();
    render(<Table count={34} />);

    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    await user.click(screen.getByRole('combobox', { name: 'Rows per page, 10' }));
    await user.click(await screen.findByRole('option', { name: '25' }));

    expect(screen.getByText('1–25 of 34 recurring')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Rows per page, 25' })).toBeInTheDocument();
  });

  it('hides itself when the rows fit on one page', () => {
    render(<Table count={10} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.queryByRole('button', { name: 'Next payments' })).not.toBeInTheDocument();
  });

  it('brings the title back into view when it has scrolled away', async () => {
    const user = userEvent.setup();
    render(<Table count={34} />);
    const title = screen.getByRole('heading', { name: 'Payments' });
    const scroll = vi.fn();
    title.scrollIntoView = scroll;

    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    expect(scroll).not.toHaveBeenCalled();

    vi.spyOn(title, 'getBoundingClientRect').mockReturnValue({ top: -200 } as DOMRect);
    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  });
});
