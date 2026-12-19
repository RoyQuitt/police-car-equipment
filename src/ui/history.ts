import { formatDateTime } from '../format';
import { countBad } from '../state/form';
import type { Form } from '../types';
import { $ } from './dom';

export interface HistoryHandlers {
  onImage(form: Form): void;
  onShare(form: Form): void;
  onDelete(index: number): void;
}

const button = (label: string, onClick: () => void): HTMLButtonElement => {
  const b = document.createElement('button');
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
};

export const renderHistory = (history: readonly Form[], handlers: HistoryHandlers): void => {
  const ul = $('#history');
  ul.innerHTML = '';
  if (!history.length) {
    const li = document.createElement('li');
    li.textContent = 'אין טפסים שמורים';
    ul.append(li);
    return;
  }
  history.forEach((f, i) => {
    const li = document.createElement('li');
    const info = document.createElement('span');
    info.append(`${formatDateTime(f.created)} · ניידת ${f.car || '?'}`);
    const bad = countBad(f);
    if (bad) {
      const b = document.createElement('b');
      b.style.color = '#b91c1c';
      b.textContent = `${bad} חוסרים`;
      info.append(' · ', b);
    }
    const actions = document.createElement('span');
    actions.append(
      button('תמונה', () => handlers.onImage(f)),
      button('שתף', () => handlers.onShare(f)),
      button('מחק', () => handlers.onDelete(i)),
    );
    li.append(info, actions);
    ul.append(li);
  });
};
