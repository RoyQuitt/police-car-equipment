import { GROUPS, itemId } from '../data/groups';
import type { Form, Group, ItemStatus } from '../types';
import { IMAGE_MARK_FILL, carSvg, marksSvg } from './carSvg';

const SCALE = 2;
const W = 1100;
const M = 40;
const FONT = 'system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
const LH = 26;

const font = (px: number, bold?: boolean): string => `${bold ? 'bold ' : ''}${px}px ${FONT}`;

type Align = 'left' | 'right' | 'center';

interface Row {
  gi: number;
  name: string[];
  note: string[];
  st: ItemStatus;
  h: number;
  y: number;
}

/** Greedy word-wrap of `text` (honouring newlines) to `maxW` pixels. */
const wrap = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  fontSpec: string,
): string[] => {
  ctx.font = fontSpec;
  ctx.direction = 'rtl';
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        out.push(line);
        line = w;
      } else line = t;
    }
    out.push(line);
  }
  return out;
};

const loadSvg = async (svg: string): Promise<HTMLImageElement> => {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  return img;
};

/** Renders the filled form as a canvas, laid out like the paper form (RTL). */
export async function renderFormImage(
  f: Form,
  groups: readonly Group[] = GROUPS,
): Promise<HTMLCanvasElement> {
  const colG = 170;
  const colN = 400;
  const colS = 70;
  const colT = W - 2 * M - colG - colN - colS;
  // right edges of: group | name | status | notes
  const xR = W - M;
  const xG = xR - colG;
  const xN = xG - colN;
  const xS = xN - colS;
  const xT = M;
  const meas = document.createElement('canvas').getContext('2d');
  if (!meas) throw new Error('Canvas 2D context is not available');

  const rows: Row[] = [];
  groups.forEach((g, gi) =>
    g.items.forEach((name, ii) => {
      const id = itemId(gi, ii);
      const nl = wrap(meas, name, colN - 20, font(20, true));
      const tl = wrap(meas, f.notes[id] || '', colT - 20, font(18));
      rows.push({
        gi,
        name: nl,
        note: tl,
        st: f.items[id] || '',
        h: Math.max(46, Math.max(nl.length, tl.length) * LH + 16),
        y: 0,
      });
    }),
  );
  const cmt = wrap(meas, f.comments || '', W - 2 * M - 20, font(20));
  const warn = wrap(
    meas,
    'על כל חוסר / אובדן / מכה חדשה ברכב יש לעדכן את ראש המשמרת טרם היציאה לשטח למען הסר ספק! באחריות קצין היחידה / ראש המשמרת לעדכן ע"י קש"ק על פערים בזמן אמת.',
    W - 2 * M,
    font(19, true),
  );
  const carH = 190;
  const headH = 150;
  const hdr1 = 48;
  const hdr2 = 46;
  const tableH = hdr1 + hdr2 + rows.reduce((n, r) => n + r.h, 0);
  const H =
    headH +
    tableH +
    30 +
    36 +
    Math.max(1, cmt.length) * LH +
    20 +
    warn.length * LH +
    20 +
    carH +
    30;

  const c = document.createElement('canvas');
  c.width = W * SCALE;
  c.height = H * SCALE;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available');
  ctx.scale(SCALE, SCALE);
  ctx.direction = 'rtl';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;

  const text = (
    t: string,
    x: number,
    y: number,
    fontSpec: string,
    align: Align = 'right',
    color = '#000',
  ): void => {
    ctx.font = fontSpec;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillText(t, x, y);
  };
  const widthOf = (t: string, fontSpec: string): number => {
    ctx.font = fontSpec;
    return ctx.measureText(t).width;
  };

  // title + top fields
  text('סיור גלילות', W / 2, 40, font(40, true), 'center');
  text("מס' ניידת: ", xR, 100, font(26, true));
  const lw = widthOf("מס' ניידת: ", font(26, true));
  text(f.car || '', xR - lw - 10, 100, font(26));
  ctx.beginPath();
  ctx.moveTo(xR, 112);
  ctx.lineTo(xR - lw - 170, 112);
  ctx.stroke();
  const dt = new Date(f.created);
  const d =
    '\u200E' +
    dt.toLocaleDateString('he-IL') +
    '  ' +
    dt.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
  text('תאריך: ', W / 2 - 10, 100, font(26, true));
  const dw = widthOf('תאריך: ', font(26, true));
  text(d, W / 2 - 10 - dw - 10, 100, font(26));
  ctx.beginPath();
  ctx.moveTo(W / 2 - 10, 112);
  ctx.lineTo(M + 30, 112);
  ctx.stroke();

  // table header
  let y = headH;
  const gray = '#a8a8a8';
  const cell = (x1: number, x2: number, y1: number, h: number, fill?: string | null): void => {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x2, y1, x1 - x2, h);
    }
    ctx.strokeStyle = '#000';
    ctx.strokeRect(x2, y1, x1 - x2, h);
  };
  cell(xR, xG, y, hdr1, gray);
  text('יח"ס: ' + (f.unit || ''), xR - 10, y + hdr1 / 2, font(20, true));
  cell(xG, xS, y, hdr1, gray);
  text('ראש צוות + שותף: ' + (f.crew || ''), xG - 10, y + hdr1 / 2, font(20, true));
  cell(xS, xT, y, hdr1, gray);
  text('קוד קריאה: ' + (f.callcode || ''), xS - 10, y + hdr1 / 2, font(20, true));
  y += hdr1;
  cell(xR, xG, y, hdr2, gray);
  text('קבוצת הפריט', (xR + xG) / 2, y + hdr2 / 2, font(21, true), 'center');
  cell(xG, xN, y, hdr2, gray);
  text('שם הפריט', (xG + xN) / 2, y + hdr2 / 2, font(21, true), 'center');
  cell(xN, xS, y, hdr2, gray);
  text('מצב', (xN + xS) / 2, y + hdr2 / 2, font(21, true), 'center');
  cell(xS, xT, y, hdr2, gray);
  text('הערות', (xS + xT) / 2, y + hdr2 / 2, font(21, true), 'center');
  y += hdr2;

  // rows
  for (const r of rows) {
    const fill = r.st === 'bad' ? '#fde2e2' : null;
    cell(xG, xN, y, r.h, fill);
    cell(xN, xS, y, r.h, fill);
    cell(xS, xT, y, r.h, fill);
    r.name.forEach((l, k) =>
      text(l, xG - 10, y + r.h / 2 - ((r.name.length - 1) * LH) / 2 + k * LH, font(20, true)),
    );
    const sym = r.st === 'ok' ? '✓' : r.st === 'bad' ? '✗' : '';
    text(
      sym,
      (xN + xS) / 2,
      y + r.h / 2,
      font(28, true),
      'center',
      r.st === 'ok' ? '#15803d' : '#b91c1c',
    );
    r.note.forEach((l, k) =>
      text(l, xS - 10, y + r.h / 2 - ((r.note.length - 1) * LH) / 2 + k * LH, font(18)),
    );
    r.y = y;
    y += r.h;
  }
  // merged group cells
  groups.forEach((g, gi) => {
    const rs = rows.filter((r) => r.gi === gi);
    const first = rs[0];
    if (!first) return;
    const y1 = first.y;
    const h = rs.reduce((n, r) => n + r.h, 0);
    cell(xR, xG, y1, h, gray);
    const lines = wrap(meas, g.title, colG - 20, font(21, true));
    lines.forEach((l, k) =>
      text(
        l,
        (xR + xG) / 2,
        y1 + h / 2 - ((lines.length - 1) * LH) / 2 + k * LH,
        font(21, true),
        'center',
      ),
    );
  });
  y += 30;

  // comments
  text('הערות:', xR, y + 10, font(26, true));
  y += 36;
  ctx.strokeStyle = '#999';
  ctx.strokeRect(M, y - 6, W - 2 * M, Math.max(1, cmt.length) * LH + 16);
  ctx.strokeStyle = '#000';
  cmt.forEach((l, k) => text(l, xR - 10, y + 8 + k * LH + LH / 2 - 6, font(20)));
  y += Math.max(1, cmt.length) * LH + 30;
  warn.forEach((l, k) => text(l, xR, y + k * LH, font(19, true), 'right', '#b91c1c'));
  y += warn.length * LH + 20;

  // cars: right-side drawing on the left of the page, left-side drawing on the right (as on the paper form)
  const draw = async (side: 'left' | 'right', x: number): Promise<void> => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 140" width="600" height="280">${carSvg(side)}${marksSvg(f.marks[side], IMAGE_MARK_FILL)}</svg>`;
    ctx.drawImage(await loadSvg(svg), x, y, 380, carH - 20);
    text(
      side === 'right' ? 'ימין' : 'שמאל',
      side === 'right' ? x + 300 : x + 50,
      y + carH - 8,
      font(22, true),
      'center',
    );
  };
  await draw('right', M + 20);
  await draw('left', W - M - 400);
  return c;
}

export const imageBlob = async (f: Form): Promise<Blob> => {
  const canvas = await renderFormImage(f);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'),
  );
};

export const imageFileName = (f: Form): string =>
  `ציוד-ניידת-${f.car || 'x'}-${f.created.slice(0, 10)}.png`;
