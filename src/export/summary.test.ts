import { describe, expect, it } from 'vitest';
import { itemId } from '../data/groups';
import { blankForm } from '../state/form';
import type { Group } from '../types';
import { buildSummary } from './summary';

const groups: Group[] = [{ title: 'קבוצה', items: ['א', 'ב', 'ג'] }];

describe('buildSummary', () => {
  it('lists statuses, notes, missing items, damage marks and comments', () => {
    const form = {
      ...blankForm(new Date('2025-01-02T10:00:00Z')),
      car: '123',
      comments: 'שריטה',
      items: { [itemId(0, 0)]: 'ok' as const, [itemId(0, 1)]: 'bad' as const },
      notes: { [itemId(0, 1)]: 'שבור' },
      marks: { left: [{ x: 1, y: 2 }], right: [{ x: 3, y: 4 }] },
    };
    const lines = buildSummary(form, groups).split('\n');
    expect(lines).toContain('ניידת: 123  יח"ס: ');
    expect(lines).toContain('■ קבוצה');
    expect(lines).toContain('✓ א');
    expect(lines).toContain('✗ חסר ב (שבור)');
    expect(lines).toContain('— ג');
    expect(lines).toContain('חוסרים: ב');
    expect(lines).toContain('סימוני נזק ברכב: 2');
    expect(lines).toContain('הערות: שריטה');
  });

  it('says there are no shortages and omits empty sections', () => {
    const text = buildSummary(blankForm(), groups);
    expect(text).toContain('אין חוסרים מסומנים');
    expect(text).not.toContain('סימוני נזק');
    expect(text).not.toContain('הערות:');
  });
});
