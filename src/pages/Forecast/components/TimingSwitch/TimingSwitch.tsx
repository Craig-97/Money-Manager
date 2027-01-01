import { SegmentedControl } from '~/components/ui';
import { Forecast } from '../../hooks';

const TIMING = [
  { value: 'before', label: 'Before payday' },
  { value: 'after', label: 'After payday' }
] as const;

interface TimingSwitchProps {
  forecast: Forecast;
  fullWidth?: boolean;
}

/* Each month's balance just before its payday, or once paid */
export const TimingSwitch = ({ forecast, fullWidth }: TimingSwitchProps) => (
  <SegmentedControl
    aria-label="Balance timing"
    value={forecast.afterPayday ? 'after' : 'before'}
    onValueChange={value => forecast.setAfterPayday(value === 'after')}
    options={[...TIMING]}
    fullWidth={fullWidth}
  />
);
