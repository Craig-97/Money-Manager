import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RefreshFn } from './refreshSession';

// What the API sends back for a good refresh
const session = (n: number) => ({
  data: { refreshSession: { __typename: 'AuthPayload', token: `access-${n}`, user: { id: 'u' } } }
});
const rejected = { errors: [{ extensions: { code: 'UNAUTHENTICATED' } }] };

// A server whose refresh tokens work once, sharing one cookie between every "tab" like a browser.
// With no grace period, so it shows what happens if two tabs send the same cookie.
const strictServer = () => {
  let cookie = 'cookie-0';
  let issued = 0;
  const sent: string[] = [];
  const fetchStub = vi.fn(async () => {
    const used = cookie;
    sent.push(used);
    // The request takes a moment to answer, as a real one does
    await new Promise(resolve => setTimeout(resolve, 5));
    if (used !== cookie) return { json: async () => rejected } as Response;
    issued += 1;
    cookie = `cookie-${issued}`;
    return { json: async () => session(issued) } as Response;
  });
  return { fetchStub, sent };
};

// Web Locks in miniature: one holder per name, the rest wait their turn
const fakeLocks = () => {
  let tail: Promise<unknown> = Promise.resolve();
  return {
    request: <T>(_name: string, run: () => Promise<T>) => {
      const result = tail.then(run);
      tail = result.catch(() => undefined);
      return result;
    }
  };
};

// Each import gets its own module state, which is what separate tabs have
const openTab = async (): Promise<RefreshFn> => {
  vi.resetModules();
  return (await import('./refreshSession')).refreshSession;
};

describe('refreshSession', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', undefined);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shares one request between callers in the same tab', async () => {
    const { fetchStub } = strictServer();
    vi.stubGlobal('fetch', fetchStub);
    const refresh = await openTab();

    const [a, b] = await Promise.all([refresh(), refresh()]);

    expect(fetchStub).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
  });

  it('lets two tabs refresh at once without the second sending a used cookie', async () => {
    const { fetchStub, sent } = strictServer();
    vi.stubGlobal('fetch', fetchStub);
    vi.stubGlobal('navigator', { locks: fakeLocks() });
    const tabA = await openTab();
    const tabB = await openTab();

    const [a, b] = await Promise.all([tabA(), tabB()]);

    expect(a).toMatchObject({ token: 'access-1' });
    expect(b).toMatchObject({ token: 'access-2' });
    expect(sent).toEqual(['cookie-0', 'cookie-1']);
  });

  it('would send the same cookie twice from two tabs without the lock', async () => {
    const { fetchStub, sent } = strictServer();
    vi.stubGlobal('fetch', fetchStub);
    const tabA = await openTab();
    const tabB = await openTab();

    await Promise.all([tabA(), tabB()]);

    expect(sent).toEqual(['cookie-0', 'cookie-0']);
  });

  it('lets the next tab refresh after one fails to reach the API', async () => {
    const fetchStub = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ json: async () => session(1) } as Response);
    vi.stubGlobal('fetch', fetchStub);
    vi.stubGlobal('navigator', { locks: fakeLocks() });
    const tabA = await openTab();
    const tabB = await openTab();

    const [a, b] = await Promise.allSettled([tabA(), tabB()]);

    expect(a.status).toBe('rejected');
    expect(b).toMatchObject({ status: 'fulfilled', value: { token: 'access-1' } });
  });

  it('gives up on a request that never answers, so the next tab is not held up', async () => {
    vi.useFakeTimers();
    try {
      const fetchStub = vi
        .fn()
        .mockImplementationOnce(
          (_url: string, init: RequestInit) =>
            new Promise((_resolve, reject) => {
              init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
            })
        )
        .mockResolvedValueOnce({ json: async () => session(1) } as Response);
      vi.stubGlobal('fetch', fetchStub);
      vi.stubGlobal('navigator', { locks: fakeLocks() });
      const tabA = await openTab();
      const tabB = await openTab();

      const a = tabA();
      const b = tabB();
      const aResult = a.catch((error: Error) => error.message);
      await vi.advanceTimersByTimeAsync(60_000);

      await expect(aResult).resolves.toBe('aborted');
      await expect(b).resolves.toMatchObject({ token: 'access-1' });
    } finally {
      vi.useRealTimers();
    }
  });

  it('answers null when the API says there is no session', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => rejected }));
    const refresh = await openTab();

    await expect(refresh()).resolves.toBeNull();
  });
});
