import { GROUPS, itemId } from '../data/groups';
import { formatDateTime } from '../format';
import type { Form, Group } from '../types';

/** Plain-text version of the form, used for "copy as text" / sharing. */
export const buildSummary = (f: Form, groups: readonly Group[] = GROUPS): string => {
  const lines = [
    'סיור גלילות – בדיקת ציוד ניידת',
    `תאריך: ${formatDateTime(f.created)}`,
    `ניידת: ${f.car}  יח"ס: ${f.unit}`,
    `ראש צוות + שותף: ${f.crew}`,
    `קוד קריאה: ${f.callcode}`,
    '',
  ];
  const missing: string[] = [];
  groups.forEach((g, gi) => {
    lines.push(`■ ${g.title}`);
    g.items.forEach((name, ii) => {
      const id = itemId(gi, ii);
      const status = f.items[id];
      const mark = status === 'ok' ? '✓' : status === 'bad' ? '✗ חסר' : '—';
      const note = f.notes[id] ? ` (${f.notes[id]})` : '';
      lines.push(`${mark} ${name}${note}`);
      if (status === 'bad') missing.push(name);
    });
  });
  lines.push('', missing.length ? `חוסרים: ${missing.join(', ')}` : 'אין חוסרים מסומנים');
  const marks = f.marks.left.length + f.marks.right.length;
  if (marks) lines.push(`סימוני נזק ברכב: ${marks}`);
  if (f.comments) lines.push('', 'הערות: ' + f.comments);
  return lines.join('\n');
};
