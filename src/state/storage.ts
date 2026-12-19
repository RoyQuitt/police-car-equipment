import type { Form, Mark } from '../types';
import { blankForm } from './form';

const DRAFT_KEY = 'carform.draft';
const HISTORY_KEY = 'carform.history';
export const MAX_HISTORY = 100;

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

const defaultStore = (): KeyValueStore | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // access can throw when storage is blocked
  }
};

const readJson = (store: KeyValueStore | null, key: string): unknown => {
  try {
    const raw = store?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/** Returns false when nothing could be persisted (quota exceeded, storage blocked or missing). */
const writeJson = (store: KeyValueStore | null, key: string, value: unknown): boolean => {
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isFiniteNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);

const normalizeMarks = (v: unknown): Mark[] =>
  Array.isArray(v)
    ? v
        .filter((m): m is Mark => isObject(m) && isFiniteNumber(m.x) && isFiniteNumber(m.y))
        .map((m) => ({ x: m.x, y: m.y }))
    : [];

/** Rebuilds a stored form field by field so older, partial or corrupt data cannot crash the UI. */
export const normalizeForm = (raw: unknown): Form | null => {
  if (!isObject(raw)) return null;
  const base = blankForm();
  const marks = isObject(raw.marks) ? raw.marks : {};
  const items: Form['items'] = {};
  if (isObject(raw.items)) {
    for (const [id, status] of Object.entries(raw.items)) {
      if (status === 'ok' || status === 'bad') items[id] = status;
    }
  }
  const notes: Form['notes'] = {};
  if (isObject(raw.notes)) {
    for (const [id, note] of Object.entries(raw.notes)) {
      if (typeof note === 'string') notes[id] = note;
    }
  }
  const created = str(raw.created);
  return {
    car: str(raw.car),
    unit: str(raw.unit),
    crew: str(raw.crew),
    callcode: str(raw.callcode),
    comments: str(raw.comments),
    items,
    notes,
    marks: { left: normalizeMarks(marks.left), right: normalizeMarks(marks.right) },
    created: Number.isNaN(Date.parse(created)) ? base.created : created,
  };
};

export interface FormStorage {
  loadDraft(): Form | null;
  saveDraft(form: Form): boolean;
  loadHistory(): Form[];
  saveHistory(history: Form[]): boolean;
  /** Adds a form to the front of the history (capped); `saved` is false if it could not be persisted. */
  addToHistory(form: Form): { history: Form[]; saved: boolean };
}

export const createStorage = (store: KeyValueStore | null = defaultStore()): FormStorage => {
  const loadHistory = (): Form[] => {
    const raw = readJson(store, HISTORY_KEY);
    if (!Array.isArray(raw)) return [];
    return raw.map(normalizeForm).filter((f): f is Form => f !== null);
  };
  const saveHistory = (history: Form[]): boolean => writeJson(store, HISTORY_KEY, history);
  return {
    loadDraft: () => normalizeForm(readJson(store, DRAFT_KEY)),
    saveDraft: (form) => writeJson(store, DRAFT_KEY, form),
    loadHistory,
    saveHistory,
    addToHistory: (form) => {
      const history = [form, ...loadHistory()].slice(0, MAX_HISTORY);
      return { history, saved: saveHistory(history) };
    },
  };
};
