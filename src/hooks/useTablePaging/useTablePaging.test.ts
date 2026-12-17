import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { TABLE_SIZES, useTablePaging } from './useTablePaging';

const numbers = (count: number) => Array.from({ length: count }, (_, index) => index);

const renderPaging = (count: number) =>
  renderHook(({ rows }) => useTablePaging(rows, { sizes: TABLE_SIZES, headingId: 'title' }), {
    initialProps: { rows: numbers(count) }
  });

describe('useTablePaging', () => {
  it('stays on the page it stepped back to when the rows come back', () => {
    const { result, rerender } = renderPaging(25);
    act(() => result.current.setPage(2));
    expect(result.current.paging.label).toBe('21–25 of 25');

    rerender({ rows: numbers(20) });
    expect(result.current.paging.label).toBe('11–20 of 20');

    rerender({ rows: numbers(25) });
    expect(result.current.paging.label).toBe('11–20 of 25');
  });
});
