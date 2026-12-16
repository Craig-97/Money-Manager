import { useState } from 'react';

/*
 * What's saving, by id, so each item shows saving until its own save ends: starting another while
 * one saves neither ends the first early nor the second when the first one ends.
 */
export const useSavingIds = () => {
  const [saving, setSaving] = useState<ReadonlySet<string>>(new Set());
  const mark = (id: string, on: boolean) =>
    setSaving(current => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  return {
    isSaving: (id: string) => saving.has(id),
    // Runs the save, showing the id saving until it ends, however it ends
    save: async <T>(id: string, run: () => Promise<T>) => {
      mark(id, true);
      try {
        return await run();
      } finally {
        mark(id, false);
      }
    }
  };
};
