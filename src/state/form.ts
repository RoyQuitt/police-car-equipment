import { GROUPS, itemId } from '../data/groups';
import { TEXT_FIELDS } from '../types';
import type { Form, Group, ItemStatus, Side, TextField } from '../types';

/** Radius (in SVG units) within which a tap hits an existing damage mark. */
export const MARK_HIT_RADIUS = 12;

export const blankForm = (now: Date = new Date()): Form => ({
  car: '',
  unit: '',
  crew: '',
  callcode: '',
  comments: '',
  items: {},
  notes: {},
  marks: { left: [], right: [] },
  created: now.toISOString(),
});

export const setField = (form: Form, field: TextField, value: string): Form => ({
  ...form,
  [field]: value,
});

/** Sets the status; choosing the current status again clears it. */
export const toggleStatus = (form: Form, id: string, status: Exclude<ItemStatus, ''>): Form => ({
  ...form,
  items: { ...form.items, [id]: form.items[id] === status ? '' : status },
});

export const setNote = (form: Form, id: string, note: string): Form => ({
  ...form,
  notes: { ...form.notes, [id]: note },
});

/** Removes a mark close to (x, y) or adds a new one there. */
export const toggleMark = (form: Form, side: Side, x: number, y: number): Form => {
  const marks = form.marks[side];
  const hit = marks.findIndex((m) => Math.hypot(m.x - x, m.y - y) < MARK_HIT_RADIUS);
  const next = hit >= 0 ? marks.filter((_, i) => i !== hit) : [...marks, { x, y }];
  return { ...form, marks: { ...form.marks, [side]: next } };
};

export const countUnchecked = (form: Form, groups: readonly Group[] = GROUPS): number =>
  groups.reduce((n, g, gi) => n + g.items.filter((_, ii) => !form.items[itemId(gi, ii)]).length, 0);

export const countDone = (form: Form, groupIndex: number, group: Group): number =>
  group.items.filter((_, ii) => form.items[itemId(groupIndex, ii)]).length;

export const countBad = (form: Form): number =>
  Object.values(form.items).filter((v) => v === 'bad').length;

const filled = (entries: Record<string, string>): [string, string][] =>
  Object.entries(entries)
    .filter(([, v]) => v.trim())
    .sort(([a], [b]) => (a < b ? -1 : 1));

/** True when the officer has not filled in anything that could be lost. */
export const isBlank = (form: Form): boolean =>
  TEXT_FIELDS.every((k) => !form[k].trim()) &&
  !filled(form.items).length &&
  !filled(form.notes).length &&
  !form.marks.left.length &&
  !form.marks.right.length;

/** True when both hold the same details; cleared entries and key order do not count. */
export const sameForm = (a: Form, b: Form): boolean => {
  const key = (f: Form): string =>
    JSON.stringify([
      f.created,
      TEXT_FIELDS.map((k) => f[k]),
      filled(f.items),
      filled(f.notes),
      f.marks.left.map((m) => [m.x, m.y]),
      f.marks.right.map((m) => [m.x, m.y]),
    ]);
  return key(a) === key(b);
};
