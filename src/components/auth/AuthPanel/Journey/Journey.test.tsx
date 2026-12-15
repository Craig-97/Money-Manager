import { render, screen, within } from '@testing-library/react';
import { Journey } from './Journey';

const steps = [
  { title: 'One', description: 'First', tag: 'Done' },
  { title: 'Two', description: 'Second', tag: 'Next' },
  { title: 'Three', description: 'Third', tag: 'Optional' }
];

describe('Journey', () => {
  it('marks only the current step and shows every tag', () => {
    render(<Journey steps={steps} current={1} />);

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items.map(item => item.getAttribute('aria-current'))).toEqual([null, 'step', null]);
    ['Done', 'Next', 'Optional'].forEach(tag => expect(screen.getByText(tag)).toBeInTheDocument());
  });

  it('shows the current tag as a solid pill and other tags as plain muted text', () => {
    render(<Journey steps={steps} current={1} />);

    expect(screen.getByText('Next')).toHaveClass('rounded-full', 'bg-hero-text');
    expect(screen.getByText('Done')).not.toHaveClass('bg-hero-text');
    expect(screen.getByText('Optional')).toHaveClass('text-hero-muted');
  });

  it('numbers the steps, or ticks finished ones when ticked', () => {
    const { rerender } = render(<Journey steps={steps} current={2} />);
    expect(screen.getAllByRole('listitem').map(i => i.textContent)).toEqual([
      expect.stringContaining('1'),
      expect.stringContaining('2'),
      expect.stringContaining('3')
    ]);

    rerender(<Journey steps={steps} current={2} ticked />);
    const items = screen.getAllByRole('listitem');
    expect(within(items[0]).getByText('✓')).toBeInTheDocument();
    expect(within(items[1]).getByText('✓')).toBeInTheDocument();
    expect(within(items[2]).getByText('3')).toBeInTheDocument();
  });

  it('draws a line between steps but not before the first or after the last', () => {
    render(<Journey steps={steps} current={0} />);

    const lines = (item: HTMLElement) => item.querySelectorAll('span[aria-hidden="true"]').length;
    const items = screen.getAllByRole('listitem');
    expect(lines(items[0])).toBe(1);
    expect(lines(items[1])).toBe(2);
    expect(lines(items[2])).toBe(1);
  });
});
