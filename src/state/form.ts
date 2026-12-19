import { GROUPS, itemId } from '../data/groups';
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
