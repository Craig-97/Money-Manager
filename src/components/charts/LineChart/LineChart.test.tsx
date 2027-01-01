import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LineChart } from './LineChart';

// A plan cleared in 20 months, against one that takes 30
const falling = (months: number) =>
  Array.from({ length: months + 1 }, (_, i) => (months - i) * 100);

const renderChart = (props: Partial<Parameters<typeof LineChart>[0]> = {}) => {
  render(
    <LineChart
      label="What's left"
      line={{ name: 'This plan', amounts: falling(20) }}
      against={{ name: 'As you are now', amounts: falling(30) }}
      start={12}
      page={12}
      titleOf={point => `Month ${point}`}
      ticks={[
        { point: 0, label: 'Start' },
        { point: 30, label: 'End', atEnd: true }
      ]}
      compact={false}
      {...props}
    />
  );
  return screen.getByRole('slider', { name: "What's left" });
};

describe('LineChart', () => {
  it('steps and pages between its points with the keyboard, stopping at each end', async () => {
    const user = userEvent.setup();
    const chart = renderChart();
    expect(chart).toHaveAttribute(
      'aria-valuetext',
      'Month 12, This plan £800.00, As you are now £1,800.00'
    );

    await user.tab();
    expect(chart).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(chart).toHaveAttribute('aria-valuenow', '14');
    await user.keyboard('{PageUp}');
    // Only the longer line has a figure there
    expect(chart).toHaveAttribute('aria-valuetext', 'Month 25, As you are now £500.00');
    await user.keyboard('{PageUp}{ArrowUp}');
    expect(chart).toHaveAttribute('aria-valuenow', '31');
    await user.keyboard('{Home}{ArrowLeft}');
    expect(chart).toHaveAttribute('aria-valuenow', '1');

    // Leaving it goes back to where it started
    await user.tab();
    expect(chart).toHaveAttribute('aria-valuenow', '13');
  });

  it('gives the figures under the pointer until it leaves', () => {
    const chart = renderChart();
    chart.getBoundingClientRect = () => ({ left: 100, width: 300 }) as DOMRect;

    fireEvent.pointerMove(chart, { clientX: 200 });
    expect(chart).toHaveAttribute('aria-valuetext', expect.stringMatching(/^Month 10,/));
    fireEvent.pointerLeave(chart);
    expect(chart).toHaveAttribute('aria-valuetext', expect.stringMatching(/^Month 12,/));
  });

  it('draws one line on its own, even with a single point', () => {
    const chart = renderChart({
      line: { name: 'This cycle', amounts: [0] },
      against: undefined,
      start: 0,
      ticks: [{ point: 0, label: 'Start' }]
    });

    expect(chart).toHaveAttribute('aria-valuetext', 'Month 0, This cycle £0.00');
    expect(screen.queryByText('As you are now')).not.toBeInTheDocument();
    chart.querySelectorAll('path').forEach(path => {
      expect(path.getAttribute('d')).not.toMatch(/NaN|Infinity/);
    });
  });
});
