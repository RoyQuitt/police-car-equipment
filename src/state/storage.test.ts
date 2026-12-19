import { describe, expect, it } from 'vitest';
import { blankForm } from './form';
import { MAX_HISTORY, createStorage } from './storage';

const memoryStore = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
};

describe('storage', () => {
  it('round-trips the draft', () => {
    const s = createStorage(memoryStore());
    const form = { ...blankForm(), car: '7' };
    s.saveDraft(form);
    expect(s.loadDraft()).toEqual(form);
  });

  it('falls back safely on corrupt JSON and missing storage', () => {
    expect(createStorage(memoryStore({ 'carform.draft': '{oops' })).loadDraft()).toBeNull();
    expect(createStorage(memoryStore({ 'carform.history': '{"a":1}' })).loadHistory()).toEqual([]);
    const none = createStorage(null);
    expect(none.loadDraft()).toBeNull();
    expect(none.loadHistory()).toEqual([]);
    expect(() => none.saveDraft(blankForm())).not.toThrow();
  });

  it('does not throw when the storage throws (quota / blocked)', () => {
    const throwing = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    const s = createStorage(throwing);
    expect(s.loadDraft()).toBeNull();
    expect(() => s.saveDraft(blankForm())).not.toThrow();
    expect(s.addToHistory(blankForm())).toHaveLength(1);
  });

  it('fills in missing fields of partial stored drafts', () => {
    const s = createStorage(memoryStore({ 'carform.draft': '{"car":"5"}' }));
    const f = s.loadDraft();
    expect(f?.car).toBe('5');
    expect(f?.marks).toEqual({ left: [], right: [] });
    expect(f?.items).toEqual({});
  });

  it('keeps newest first and caps the history', () => {
    const s = createStorage(memoryStore());
    for (let i = 0; i < MAX_HISTORY + 5; i++) s.addToHistory({ ...blankForm(), car: String(i) });
    const h = s.loadHistory();
    expect(h).toHaveLength(MAX_HISTORY);
    expect(h[0]?.car).toBe(String(MAX_HISTORY + 4));
  });
});
