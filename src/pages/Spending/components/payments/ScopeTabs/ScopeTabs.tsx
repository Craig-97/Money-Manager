import { SegmentedControl } from '~/components/ui';
import { Spending } from '../../../hooks';
import { rangeText } from '../../../spendingModel';

/* The payments of the cycle showing, or of every cycle */
export const ScopeTabs = ({ spending }: { spending: Spending }) => {
  const { cycle, today, scope, setScope } = spending;
  return (
    <SegmentedControl
      aria-label="Show payments from"
      value={scope}
      onValueChange={setScope}
      options={[
        { value: 'cycle', label: cycle.current ? 'This cycle' : rangeText(cycle, today) },
        { value: 'all', label: 'All' }
      ]}
    />
  );
};
