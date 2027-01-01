import './styles/main.css';
import { GROUPS } from './data/groups';
import { downloadImage, shareImage, shareText } from './export/share';
import { formatDateTime } from './format';
import {
  blankForm,
  countUnchecked,
  isBlank,
  sameForm,
  setField,
  setNote,
  toggleMark,
  toggleStatus,
} from './state/form';
import { createStorage } from './state/storage';
import { createStore } from './state/store';
import { TEXT_FIELDS } from './types';
import { bindCarTaps, renderCars } from './ui/cars';
import { renderChecklist } from './ui/checklist';
import { $ } from './ui/dom';
import { confirmDialog, toast } from './ui/feedback';
import { renderHistory } from './ui/history';

const storage = createStorage();
const store = createStore(storage.loadDraft() ?? blankForm(), storage.saveDraft);
let history = storage.loadHistory();

function render(): void {
  const form = store.get();
  $<HTMLInputElement>('#datetime').value = formatDateTime(form.created);
  for (const k of TEXT_FIELDS) {
    $<HTMLInputElement | HTMLTextAreaElement>('#' + k).value = form[k];
  }
  renderChecklist($('#groups'), form, {
    onToggle: (id, status) => store.update((f) => toggleStatus(f, id, status)),
    onNote: (id, note) => store.updateSilently((f) => setNote(f, id, note)),
  });
  renderCars(form);
}

function refreshHistory(): void {
  renderHistory(history, {
    onImage: (f) => void shareImage(f),
    onShare: (f) => void shareText(f, 'הועתק'),
    onDelete: (i) => {
      if (!confirmDialog('למחוק?')) return;
      const target = JSON.stringify(history[i]);
      // re-read storage first so a form saved in another tab is not dropped by this delete
      history = storage.loadHistory();
      const at = history.findIndex((f) => JSON.stringify(f) === target);
      if (at >= 0) history.splice(at, 1);
      storage.saveHistory(history);
      refreshHistory();
    },
  });
}

store.subscribe(render);
bindCarTaps((side, x, y) => store.update((f) => toggleMark(f, side, x, y)));

for (const k of TEXT_FIELDS) {
  $<HTMLInputElement | HTMLTextAreaElement>('#' + k).addEventListener('input', (e) => {
    const value = (e.target as HTMLInputElement | HTMLTextAreaElement).value;
    store.updateSilently((f) => setField(f, k, value));
  });
}

$('#save').addEventListener('click', () => {
  const unchecked = countUnchecked(store.get(), GROUPS);
  if (unchecked && !confirmDialog(`${unchecked} פריטים לא סומנו. לשמור בכל זאת?`)) return;
  const result = storage.addToHistory(store.get());
  history = result.history;
  toast(result.saved ? 'הטופס נשמר' : 'השמירה נכשלה – אין מקום או שהאחסון חסום במכשיר');
  refreshHistory();
});
$('#share').addEventListener('click', () => void shareText(store.get(), 'הועתק ללוח'));
$('#shareImg').addEventListener('click', () => void shareImage(store.get()));
$('#dlImg').addEventListener('click', () => void downloadImage(store.get()));
$('#print').addEventListener('click', () => window.print());

function startNewForm(): void {
  const form = store.get();
  // ask only when filled-in details would be lost; re-read storage in case another tab saved it
  const safe = isBlank(form) || storage.loadHistory().some((f) => sameForm(f, form));
  if (!safe && !confirmDialog('להתחיל טופס חדש? הטופס הנוכחי לא נשמר, ומה שמילאתם בו יימחק.'))
    return;
  store.update(() => blankForm());
  window.scrollTo(0, 0);
  toast('נפתח טופס חדש');
}
$('#newForm').addEventListener('click', startNewForm);
$('#reset').addEventListener('click', startNewForm);

render();
refreshHistory();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  void navigator.serviceWorker.register('sw.js');
}
