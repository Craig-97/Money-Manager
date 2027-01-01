import { PayoffPlan } from '../../hooks';

/* The debts in the order the plan clears them, with when, as a line under the chart */
export const PayoffOrder = ({ plan }: { plan: PayoffPlan }) => (
  <div className="border-t border-border px-1 pt-3 text-xs leading-relaxed font-semibold text-muted">
    <span id="plan-order">Cleared in this order:</span>{' '}
    <ol aria-labelledby="plan-order" className="inline">
      {plan.figures.order.map((item, index) => (
        <li key={item.id} className="inline">
          {index ? ', ' : ''}
          <span className="font-bold [overflow-wrap:anywhere] text-text">{item.name}</span>{' '}
          <span className="whitespace-nowrap">
            {item.when === 'Never' ? 'not at this payment' : item.when}
          </span>
        </li>
      ))}
    </ol>
  </div>
);
