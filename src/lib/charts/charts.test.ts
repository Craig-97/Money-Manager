import { describe, expect, it } from 'vitest';
import { axisLabel, chartScale } from './charts';

describe('chartScale', () => {
  it('uses round steps with at most six gridlines', () => {
    expect(chartScale([9165, 40365])).toEqual({
      min: 0,
      max: 50000,
      lines: [0, 10000, 20000, 30000, 40000, 50000]
    });
  });

  it('goes below zero for a balance heading overdrawn', () => {
    const { min, lines } = chartScale([500, -1800]);
    expect(min).toBeLessThan(0);
    expect(lines).toContain(0);
  });

  it('uses smaller steps for small amounts', () => {
    expect(chartScale([62.4]).lines).toEqual([0, 20, 40, 60, 80]);
    expect(chartScale([240_000_000]).lines).toHaveLength(6);
    expect(chartScale([])).toEqual({ min: 0, max: 10, lines: [0, 10] });
  });

  it('labels the axis in thousands', () => {
    expect(axisLabel(0)).toBe('£0');
    expect(axisLabel(20000)).toBe('£20k');
    expect(axisLabel(-5000)).toBe('−£5k');
    expect(axisLabel(2_000_000)).toBe('£2m');
  });
});
