import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';
import { isUnknownFieldError } from './graphqlErrors';

const validationBody = JSON.stringify({
  errors: [
    {
      message: 'Cannot query field "recordId" on type "BudgetResponse".',
      extensions: { code: 'GRAPHQL_VALIDATION_FAILED' }
    }
  ]
});

describe('isUnknownFieldError', () => {
  it('recognises a validation error returned as a GraphQL error', () => {
    const error = new CombinedGraphQLErrors({
      errors: [{ message: 'Cannot query field', extensions: { code: 'GRAPHQL_VALIDATION_FAILED' } }]
    });
    expect(isUnknownFieldError(error)).toBe(true);
  });

  it('recognises a validation error returned as a 400 with the GraphQL response as its body', () => {
    const error = new ServerError('Response not successful: Received status code 400', {
      response: new Response(validationBody, { status: 400 }),
      bodyText: validationBody
    });
    expect(isUnknownFieldError(error)).toBe(true);
  });

  it('leaves other errors alone', () => {
    const other = new CombinedGraphQLErrors({
      errors: [{ message: 'Too much', extensions: { code: 'BAD_USER_INPUT' } }]
    });
    const down = new ServerError('Response not successful: Received status code 500', {
      response: new Response('oops', { status: 500 }),
      bodyText: 'oops'
    });
    expect(isUnknownFieldError(other)).toBe(false);
    expect(isUnknownFieldError(down)).toBe(false);
    expect(isUnknownFieldError(new Error('Failed to fetch'))).toBe(false);
  });
});
