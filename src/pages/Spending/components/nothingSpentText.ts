import { SpendingCycle } from '../spendingModel';

export const nothingSpentText = (cycle: SpendingCycle) =>
  cycle.current ? 'Nothing spent yet this cycle' : 'Nothing spent in this cycle';
