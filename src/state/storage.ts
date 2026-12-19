import type { Form } from '../types';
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

const writeJson = (store: KeyValueStore | null, key: string, value: unknown): void => {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded / storage unavailable: keep working in memory
  }
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Fills in anything missing from a stored form so older/partial data cannot crash the UI. */
export const normalizeForm = (raw: unknown): Form | null => {
  if (!isObject(raw)) return null;
  const base = blankForm();
  const marks = isObject(raw.marks) ? raw.marks : {};
  return {
    ...base,
    ...(raw as Partial<Form>),
    items: isObject(raw.items) ? (raw.items as Form['items']) : {},
    notes: isObject(raw.notes) ? (raw.notes as Form['notes']) : {},
    marks: {
      left: Array.isArray(marks.left) ? (marks.left as Form['marks']['left']) : [],
      right: Array.isArray(marks.right) ? (marks.right as Form['marks']['right']) : [],
    },
  };
};

export interface FormStorage {
  loadDraft(): Form | null;
  saveDraft(form: Form): void;
  loadHistory(): Form[];
  saveHistory(history: Form[]): void;
  /** Adds a form to the front of the history (capped) and returns the new history. */
  addToHistory(form: Form): Form[];
}

export const createStorage = (store: KeyValueStore | null = defaultStore()): FormStorage => {
  const loadHistory = (): Form[] => {
    const raw = readJson(store, HISTORY_KEY);
    if (!Array.isArray(raw)) return [];
    return raw.map(normalizeForm).filter((f): f is Form => f !== null);
  };
  const saveHistory = (history: Form[]): void => writeJson(store, HISTORY_KEY, history);
  return {
    loadDraft: () => normalizeForm(readJson(store, DRAFT_KEY)),
    saveDraft: (form) => writeJson(store, DRAFT_KEY, form),
    loadHistory,
    saveHistory,
    addToHistory: (form) => {
      const history = [form, ...loadHistory()].slice(0, MAX_HISTORY);
      saveHistory(history);
      return history;
    },
  };
};
