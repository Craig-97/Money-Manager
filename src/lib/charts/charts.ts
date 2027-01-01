import { MINUS } from '../format';

const STEPS = [
  10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10_000, 20_000, 50_000, 100_000, 200_000, 500_000
];

/* Round numbers for the chart's gridlines, covering every value with at most six lines */
export const chartScale = (values: number[]) => {
  const top = Math.max(...values, 0);
  const bottom = Math.min(...values, 0);
  const step = STEPS.find(s => Math.ceil(top / s) - Math.floor(bottom / s) <= 5) ?? STEPS.at(-1)!;
  const max = Math.max(step, Math.ceil(top / step) * step);
  const min = Math.floor(bottom / step) * step;
  const lines = [];
  for (let value = min; value <= max; value += step) lines.push(value);
  return { min, max, lines };
};

/* "£0", "£10k", "−£5k" */
export const axisLabel = (value: number) =>
  value === 0
    ? '£0'
    : (value < 0 ? MINUS : '') +
      '£' +
      (Math.abs(value) >= 1000 ? `${Math.abs(value) / 1000}k` : String(Math.abs(value)));

/* The accent faded towards the tile for each slice of a bar, so neighbours are told apart */
export const sliceColour = (index: number, count: number) => {
  const strength = count > 1 ? 100 - index * (66 / (count - 1)) : 100;
  return `color-mix(in srgb, var(--accent) ${strength.toFixed(1)}%, var(--surface))`;
};
