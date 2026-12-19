import { $ } from './dom';

const TOAST_MS = 2000;

export const toast = (message: string): void => {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), TOAST_MS);
};

/** Blocking yes/no question (native dialog, as before). */
export const confirmDialog = (message: string): boolean => window.confirm(message);
