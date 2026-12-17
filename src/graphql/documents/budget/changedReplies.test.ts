import { visit } from 'graphql';
import {
  LogDebtOverpaymentDocument,
  MarkPaymentsPaidDocument,
  MarkPaymentsUnpaidDocument,
  SkipRecurringPaymentsDocument,
  UndoDebtOverpaymentDocument
} from '../../generated';

// A small change comes back as the payments it changed, merged into the cache by id, so a reply
// grows with the change and not with the size of the budget
const selected = (document: Parameters<typeof visit>[0]) => {
  const fields: string[] = [];
  visit(document, { Field: node => void fields.push(node.name.value) });
  return fields;
};

describe('mutations that change a few payments', () => {
  it.each([
    ['markPaymentsPaid', MarkPaymentsPaidDocument],
    ['markPaymentsUnpaid', MarkPaymentsUnpaidDocument],
    ['skipRecurringPayments', SkipRecurringPaymentsDocument],
    ['logDebtOverpayment', LogDebtOverpaymentDocument],
    ['undoDebtOverpayment', UndoDebtOverpaymentDocument]
  ])('%s does not ask for every payment in the budget', (_, document) => {
    const fields = selected(document);

    expect(fields).toContain('changedRecurringPayments');
    expect(fields).not.toContain('recurringPayments');
    expect(fields).not.toContain('oneOffPayments');
  });
});
