import { describe, expect, it } from 'vitest';
import {
  blankForm,
  countBad,
  countUnchecked,
  isBlank,
  sameForm,
  setField,
  setNote,
  toggleMark,
  toggleStatus,
} from './form';
import { createStore } from './store';

describe('form transitions', () => {
  it('toggles a status on and off, and switches between statuses', () => {
    let f = blankForm();
    f = toggleStatus(f, '0-0', 'ok');
    expect(f.items['0-0']).toBe('ok');
    f = toggleStatus(f, '0-0', 'bad');
    expect(f.items['0-0']).toBe('bad');
    f = toggleStatus(f, '0-0', 'bad');
    expect(f.items['0-0']).toBe('');
  });

  it('does not mutate the previous form', () => {
    const f = blankForm();
    toggleStatus(f, '0-0', 'ok');
    setNote(f, '0-0', 'x');
    toggleMark(f, 'left', 10, 10);
    expect(f.items).toEqual({});
    expect(f.notes).toEqual({});
    expect(f.marks.left).toEqual([]);
  });

  it('adds a mark, then removes it when tapped nearby', () => {
    let f = toggleMark(blankForm(), 'left', 100, 50);
    expect(f.marks.left).toEqual([{ x: 100, y: 50 }]);
    f = toggleMark(f, 'left', 105, 55);
    expect(f.marks.left).toEqual([]);
    f = toggleMark(f, 'left', 100, 50);
    f = toggleMark(f, 'left', 130, 50);
    expect(f.marks.left).toHaveLength(2);
    expect(f.marks.right).toEqual([]);
  });

  it('sets text fields and notes', () => {
    const f = setNote(setField(blankForm(), 'car', '42'), '1-2', 'שבור');
    expect(f.car).toBe('42');
    expect(f.notes['1-2']).toBe('שבור');
  });

  it('counts unchecked and bad items', () => {
    const groups = [{ title: 'g', items: ['a', 'b', 'c'] }];
    let f = toggleStatus(blankForm(), '0-0', 'ok');
    f = toggleStatus(f, '0-1', 'bad');
    expect(countUnchecked(f, groups)).toBe(1);
    expect(countBad(f)).toBe(1);
  });
});

describe('store', () => {
  it('persists every update and notifies only on non-silent ones', () => {
    const saved: string[] = [];
    const store = createStore(blankForm(), (f) => saved.push(f.car));
    let notified = 0;
    store.subscribe(() => notified++);
    store.updateSilently((f) => setField(f, 'car', '1'));
    store.update((f) => setField(f, 'car', '2'));
    expect(saved).toEqual(['1', '2']);
    expect(notified).toBe(1);
    expect(store.get().car).toBe('2');
  });
});

describe('what a new form would throw away', () => {
  it('treats an untouched or emptied form as blank', () => {
    let f = blankForm();
    expect(isBlank(f)).toBe(true);
    f = toggleStatus(toggleStatus(f, '0-0', 'ok'), '0-0', 'ok');
    f = setNote(setField(f, 'car', '  '), '0-0', '');
    expect(isBlank(f)).toBe(true);
  });

  it('notices any kind of filled-in detail', () => {
    const f = blankForm();
    expect(isBlank(setField(f, 'comments', 'x'))).toBe(false);
    expect(isBlank(toggleStatus(f, '0-0', 'bad'))).toBe(false);
    expect(isBlank(setNote(f, '0-0', 'x'))).toBe(false);
    expect(isBlank(toggleMark(f, 'right', 1, 1))).toBe(false);
  });

  it('recognises a saved copy, ignoring cleared entries and key order', () => {
    const saved = toggleStatus(toggleStatus(blankForm(), '0-0', 'ok'), '0-1', 'bad');
    let f: typeof saved = { ...saved, items: { '0-1': 'bad', '0-0': 'ok', '0-2': '' } };
    expect(sameForm(f, saved)).toBe(true);
    f = setNote(f, '0-1', 'x');
    expect(sameForm(f, saved)).toBe(false);
  });
});
