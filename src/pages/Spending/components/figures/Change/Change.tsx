import { formatMoney } from '~/lib/format';

interface ChangeProps {
  // More (or, below zero, less) than what it's compared with
  change: number;
  // "last cycle at this point"
  against: string;
  // For the amount, which stands out from the rest
  className: string;
}

/* "£41.68 less than last cycle at this point", or "The same as last cycle at this point" */
export const Change = ({ change, against, className }: ChangeProps) => (
  <>
    <span className={className}>
      {change ? `${formatMoney(Math.abs(change))} ${change > 0 ? 'more' : 'less'}` : 'The same'}
    </span>{' '}
    {change ? 'than' : 'as'} {against}
  </>
);
