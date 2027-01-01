import { formatBalance } from './money';

/* A figure's text split before its pence, for the big figures that show the pence smaller */
export const splitFigure = (text: string) => {
  const dot = text.lastIndexOf('.');
  return [text.slice(0, dot), text.slice(dot)] as const;
};

/* "£10,000" and ".00", for a balance */
export const splitPence = (amount: number) => splitFigure(formatBalance(amount));
