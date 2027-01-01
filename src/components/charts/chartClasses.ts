// Room on the left for the gridlines' amounts, which the labels along the bottom keep to as well
export const chartGap = (compact: boolean) => (compact ? 'mr-2 ml-10' : 'mr-4 ml-12');

export const chartHeight = (compact: boolean) =>
  compact ? 'mt-4 min-h-[170px]' : 'mt-5 min-h-[230px]';

export const keyClasses = 'inline-flex items-center gap-2';
