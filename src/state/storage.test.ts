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
    const added = s.addToHistory(blankForm());
    expect(added.history).toHaveLength(1);
    expect(added.saved).toBe(false);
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

  it('reports whether a save was persisted', () => {
    const ok = createStorage(memoryStore());
    expect(ok.saveDraft(blankForm())).toBe(true);
    expect(ok.addToHistory(blankForm()).saved).toBe(true);
    expect(createStorage(null).saveDraft(blankForm())).toBe(false);
  });

  it('repairs corrupt fields in stored forms instead of crashing', () => {
    const corrupt = {
      car: 5,
      created: null,
      items: { '0-0': 'ok', '0-1': 'weird' },
      notes: { '0-0': 'fine', '0-1': 42 },
      marks: { left: [{ x: 1, y: 2 }, null, { x: 'a', y: 3 }], right: 'nope' },
    };
    const s = createStorage(memoryStore({ 'carform.draft': JSON.stringify(corrupt) }));
    const form = s.loadDraft();
    expect(form?.car).toBe('');
    expect(Number.isNaN(Date.parse(form?.created ?? ''))).toBe(false);
    expect(form?.items).toEqual({ '0-0': 'ok' });
    expect(form?.notes).toEqual({ '0-0': 'fine' });
    expect(form?.marks).toEqual({ left: [{ x: 1, y: 2 }], right: [] });
  });
});
