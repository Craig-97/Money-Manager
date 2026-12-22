import { formatShortDate, isSameDay } from '~/lib/dates';

interface PaydaySaveHelpProps {
  // The next payday as saved, and as the form has it
  from: Date;
  to: Date;
  today: Date;
}

/* What saving the payday form does: the cycle carries on, and the next payday follows the form */
export const PaydaySaveHelp = ({ from, to, today }: PaydaySaveHelpProps) => {
  const next = <strong className="font-bold text-text">{formatShortDate(to, today)}</strong>;
  return isSameDay(from, to) ? (
    <>Your current cycle carries on. Your next payday stays {next}.</>
  ) : (
    <>
      Your current cycle carries on. Your next payday changes from {formatShortDate(from, today)} to{' '}
      {next}.
    </>
  );
};
