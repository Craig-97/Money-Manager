import { from, mergeMap } from 'rxjs';
import { ApolloLink } from '@apollo/client';
import { FakeApi } from './fakeApi';

/* Holds each call to an operation until the test lets it go, to see what shows while it saves */
export const holdCalls = (api: FakeApi, operationName: string) => {
  const held: (() => void)[] = [];
  const hold = new ApolloLink((operation, forward) =>
    operation.operationName === operationName
      ? from(new Promise<void>(resolve => held.push(resolve))).pipe(
          mergeMap(() => forward(operation))
        )
      : forward(operation)
  );

  return {
    api: { ...api, link: ApolloLink.from([hold, api.link]) },
    held: () => held.length,
    // Lets the earliest held call go on
    release: () => held.shift()?.()
  };
};
