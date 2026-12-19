import type { Form } from '../types';

export interface Store {
  get(): Form;
  /** Replaces the form by applying an update; persists and notifies subscribers. */
  update(fn: (form: Form) => Form): void;
  /** Same as `update`, but subscribers are not notified (e.g. while typing in an input). */
  updateSilently(fn: (form: Form) => Form): void;
  subscribe(listener: (form: Form) => void): void;
}

export const createStore = (initial: Form, persist: (form: Form) => void): Store => {
  let form = initial;
  const listeners: ((form: Form) => void)[] = [];
  return {
    get: () => form,
    update(fn) {
      form = fn(form);
      persist(form);
      listeners.forEach((l) => l(form));
    },
    updateSilently(fn) {
      form = fn(form);
      persist(form);
    },
    subscribe: (listener) => {
      listeners.push(listener);
    },
  };
};
