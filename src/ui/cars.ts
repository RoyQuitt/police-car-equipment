import { SCREEN_MARK_FILL, carSvg, marksSvg } from '../export/carSvg';
import { SIDES, type Form, type Side } from '../types';
import { $ } from './dom';

const VIEW_W = 300;
const VIEW_H = 140;

const svgFor = (side: Side): SVGSVGElement =>
  $<SVGSVGElement>(side === 'left' ? '#carLeft' : '#carRight');

export const renderCars = (form: Form): void => {
  for (const side of SIDES) {
    svgFor(side).innerHTML = carSvg(side) + marksSvg(form.marks[side], SCREEN_MARK_FILL);
  }
};

/** Calls `onTap` with the tap position in SVG viewBox units. */
export const bindCarTaps = (onTap: (side: Side, x: number, y: number) => void): void => {
  for (const side of SIDES) {
    const svg = svgFor(side);
    svg.addEventListener('click', (e) => {
      const r = svg.getBoundingClientRect();
      const x = Math.round(((e.clientX - r.left) / r.width) * VIEW_W);
      const y = Math.round(((e.clientY - r.top) / r.height) * VIEW_H);
      onTap(side, x, y);
    });
  }
};
