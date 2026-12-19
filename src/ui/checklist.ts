import { GROUPS, itemId } from '../data/groups';
import { countDone } from '../state/form';
import type { Form, ItemStatus } from '../types';

export interface ChecklistHandlers {
  onToggle(id: string, status: Exclude<ItemStatus, ''>): void;
  onNote(id: string, note: string): void;
}

const renderItem = (
  form: Form,
  id: string,
  name: string,
  handlers: ChecklistHandlers,
): HTMLElement => {
  const st = form.items[id] || '';
  const el = document.createElement('div');
  el.className = 'item' + (st === 'bad' ? ' missing' : '');
  el.innerHTML = `<div class="row"><span class="name"></span><span class="toggle">
        <button class="ok${st === 'ok' ? ' on' : ''}" aria-label="תקין">✓</button>
        <button class="bad${st === 'bad' ? ' on' : ''}" aria-label="חסר">✗</button></span></div>`;
  el.querySelector('.name')!.textContent = name;
  const note = document.createElement('input');
  note.className = 'note';
  note.placeholder = 'הערה';
  note.value = form.notes[id] || '';
  if (st === 'bad' || note.value) el.append(note);
  note.addEventListener('input', () => handlers.onNote(id, note.value));
  el.querySelector('.ok')!.addEventListener('click', () => handlers.onToggle(id, 'ok'));
  el.querySelector('.bad')!.addEventListener('click', () => handlers.onToggle(id, 'bad'));
  return el;
};

export const renderChecklist = (
  root: HTMLElement,
  form: Form,
  handlers: ChecklistHandlers,
): void => {
  root.innerHTML = '';
  GROUPS.forEach((g, gi) => {
    const section = document.createElement('div');
    section.className = 'group';
    const heading = document.createElement('h2');
    heading.append(g.title);
    const count = document.createElement('small');
    count.className = 'cnt';
    count.textContent = `${countDone(form, gi, g)}/${g.items.length}`;
    heading.append(count);
    section.append(heading);
    g.items.forEach((name, ii) => section.append(renderItem(form, itemId(gi, ii), name, handlers)));
    root.append(section);
  });
};
