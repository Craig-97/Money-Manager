import { signedMoney, YearlyPayment } from '../../forecastModel';

/* The quarterly and yearly payments a month's balance has had taken off, one to a line */
export const YearlyPayments = ({ payments }: { payments: readonly YearlyPayment[] }) =>
  payments.map(({ name, amount }, index) => (
    <span key={index} className="block [overflow-wrap:anywhere]">
      {name} <span className="num whitespace-nowrap">{signedMoney(amount)}</span>
    </span>
  ));
