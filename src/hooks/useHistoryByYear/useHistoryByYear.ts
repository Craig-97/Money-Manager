import { useState } from 'react';
import { skipToken, useApolloClient, useQuery } from '@apollo/client/react';
import { TypedDocumentNode } from '@graphql-typed-document-node/core';
import { showErrorToast } from '~/state/toast';

interface YearOfHistory<T> {
  historyYears: number[];
  history: T[];
}

interface Options<Q, T> {
  // The payment or account whose history it is
  id: string | undefined;
  // Whether its dialog is open. Closed, nothing is fetched
  open: boolean;
  today: Date;
  // Its history and years, out of the query's result
  select: (data: Q) => YearOfHistory<T> | null | undefined;
}

/*
 * A payment's or an account's history, a year at a time. On desktop one year shows and the years
 * page back and forth; on a phone older years are added below the newest, one each time it asks.
 * The year showing is fetched each time it's opened or paged to, as paying anywhere adds to it;
 * older ones, once each opening. Each payment or account starts again from this year.
 */
export const useHistoryByYear = <Q, T>(
  query: TypedDocumentNode<Q, { id: string; year: number }>,
  { id, open, today, select }: Options<Q, T>
) => {
  const client = useApolloClient();
  const thisYear = today.getFullYear();
  const fresh = { id, year: thisYear, older: [] as { year: number; records: T[] }[] };
  const [state, setState] = useState(fresh);
  const current = state.id === id ? state : fresh;
  const [loadingMore, setLoadingMore] = useState(false);
  // Years added below last time may have changed since, so each opening asks for them again
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen || (open && state.id !== id)) {
    setWasOpen(open);
    if (open) setState({ ...current, older: [] });
  }

  // Closed, it keeps what it last had, for the dialog to show while it animates away
  const { data, loading, error, refetch } = useQuery(
    query,
    id && open
      ? { variables: { id, year: current.year }, fetchPolicy: 'cache-and-network' }
      : skipToken
  );
  const shown = data ? select(data) : null;
  // This year always has a page, for what's due next, even before anything's happened
  const years = [...new Set([...(shown?.historyYears ?? []), thisYear])].sort((a, b) => b - a);
  const lastShown = current.older.at(-1)?.year ?? current.year;
  const nextOlder = years.find(year => year < lastShown);

  // An older year as it is now, not as it was last read
  const readYear = async (paymentOrAccount: string, year: number) => {
    const result = await client.query({
      query,
      variables: { id: paymentOrAccount, year },
      fetchPolicy: 'network-only'
    });
    return { year, records: result.data ? (select(result.data)?.history ?? []) : [] };
  };

  return {
    year: current.year,
    years,
    // The year showing, newest first; undefined while it loads
    records: shown?.history,
    // Older years added below it on a phone, newest first
    older: current.older,
    loading: loading && !shown,
    error: error && !shown ? error : undefined,
    retry: () => void refetch(),
    // Every year showing again, after something in it was undone
    reload: async () => {
      if (!id) return;
      try {
        const [, ...older] = await Promise.all([
          refetch(),
          ...current.older.map(({ year }) => readYear(id, year))
        ]);
        // Only the years still showing, as more may have been added or another opened meanwhile
        setState(now =>
          now.id === id
            ? {
                ...now,
                older: now.older.map(item => older.find(({ year }) => year === item.year) ?? item)
              }
            : now
        );
      } catch (failure) {
        showErrorToast(failure, { fallback: 'Couldn’t load the latest. Try again.' });
      }
    },
    showYear: (year: number) => setState({ ...current, year, older: [] }),
    hasOlder: nextOlder !== undefined,
    loadingMore,
    showOlder: async () => {
      if (!id || nextOlder === undefined) return;
      setLoadingMore(true);
      try {
        const added = await readYear(id, nextOlder);
        // Not when it was closed, or another opened, meanwhile: it no longer follows what's showing
        setState(now =>
          now.id === id && (now.older.at(-1)?.year ?? now.year) === lastShown
            ? { ...now, older: [...now.older, added] }
            : now
        );
      } catch (failure) {
        showErrorToast(failure, { fallback: 'Couldn’t load any more. Try again.' });
      } finally {
        setLoadingMore(false);
      }
    }
  };
};
