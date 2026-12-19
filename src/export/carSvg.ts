import type { Mark, Side } from '../types';

/** Simple car outline (side view); the "left" drawing faces left, "right" faces right. */
export const carSvg = (side: Side): string => {
  const flip = side === 'right' ? '' : ' transform="translate(300,0) scale(-1,1)"';
  return `<g${flip} fill="none" stroke="#222" stroke-width="3" stroke-linejoin="round">
    <path d="M20 100 V80 Q20 70 35 68 L70 62 L100 32 Q104 28 112 28 H190 Q198 28 204 34 L232 62 L270 68 Q282 70 282 82 V100 Z"/>
    <path d="M108 36 H150 V62 H88 Z M158 36 H192 L216 62 H158 Z"/>
    <path d="M150 36 V100"/>
    <circle cx="80" cy="104" r="18" fill="#fff"/><circle cx="224" cy="104" r="18" fill="#fff"/>
  </g>`;
};

/** SVG circles for damage marks; `fill` differs slightly between screen and exported image. */
export const marksSvg = (marks: readonly Mark[], fillAttrs: string): string =>
  marks
    .map(
      (m) => `<circle cx="${m.x}" cy="${m.y}" r="9" ${fillAttrs} stroke="#fff" stroke-width="2"/>`,
    )
    .join('');

export const SCREEN_MARK_FILL = 'fill="#b91c1ccc"';
export const IMAGE_MARK_FILL = 'fill="#b91c1c" fill-opacity=".8"';
