export type ItemStatus = 'ok' | 'bad' | '';
export type Side = 'left' | 'right';

export interface Mark {
  x: number;
  y: number;
}

export interface Group {
  title: string;
  items: readonly string[];
}

export interface Form {
  car: string;
  unit: string;
  crew: string;
  callcode: string;
  comments: string;
  /** Status per item, keyed by `itemId(groupIndex, itemIndex)`. */
  items: Record<string, ItemStatus>;
  /** Free-text note per item, same keys as `items`. */
  notes: Record<string, string>;
  marks: Record<Side, Mark[]>;
  /** ISO timestamp of when the form was started. */
  created: string;
}

export type TextField = 'car' | 'unit' | 'crew' | 'callcode' | 'comments';

export const TEXT_FIELDS: readonly TextField[] = ['car', 'unit', 'crew', 'callcode', 'comments'];
export const SIDES: readonly Side[] = ['left', 'right'];
