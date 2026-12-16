// Hemi's face as ASCII: one row of characters at a time, printing in top to bottom like a slow terminal,
// then a soft blue light passes across it every few seconds.
// The data comes from scripts/face-ascii.py (brightness level 0–9 per character); the photo is not kept here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { A } from './text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAMP = ' .:-=+*#%@';          // level 0 (empty) → 9 (brightest)
const NBSP = ' ';                // a space that is never collapsed, so columns stay aligned
const ADV = 0.6;                      // JetBrains Mono advance width, in em

// JetBrains Mono, cut down to the ten characters above (under 2 KB), embedded so it renders inside <img>
const woff = fs.readFileSync(path.join(here, 'fonts', 'jetbrains-mono-ascii.woff')).toString('base64');
export const FACE_FONT = `@font-face{font-family:'HemiMono';src:url(data:font/woff;base64,${woff}) format('woff')}`;

export function loadFace(rows) {
  return JSON.parse(fs.readFileSync(path.join(here, 'data', `face-${rows}.json`), 'utf8'));
}

const op = v => (0.2 + 0.8 * Math.pow(v / 9, 1.15)).toFixed(2);

/**
 * face(F, { x, y, h, delay, step, id, fill })
 *   F      face data from loadFace()
 *   x, y   top-left corner;  h  total height in px (row height = h / rows)
 *   delay  seconds before the first row prints;  step  seconds between rows
 * Returns { svg, css, width, end } — end is when the last row has printed.
 */
export function face(F, { x, y, h, delay = 0.3, step = 0.016, id = 'face', fill = A.ink, shine = true }) {
  const lh = h / F.rows, cw = lh * 0.55, fs_ = cw / ADV;
  const width = F.cols * cw;
  let rows = '';
  F.cells.forEach((line, r) => {
    const by = {};
    [...line].forEach((c, i) => { if (c !== '0') (by[c] ||= []).push(i); });
    let row = '';
    for (const [lv, idx] of Object.entries(by)) {
      const a = idx[0], b = idx[idx.length - 1];
      let s = '';
      const set = new Set(idx);
      for (let i = a; i <= b; i++) s += set.has(i) ? RAMP[+lv] : NBSP;
      row += `<text x="${(x + a * cw).toFixed(1)}" textLength="${((b - a + 1) * cw).toFixed(1)}" lengthAdjust="spacingAndGlyphs" fill-opacity="${op(+lv)}">${s}</text>`;
    }
    if (row) rows += `<g class="fr" style="animation-delay:${(delay + r * step).toFixed(3)}s" transform="translate(0 ${(y + (r + 0.8) * lh).toFixed(1)})">${row}</g>`;
  });
  const end = delay + F.rows * step + 0.4;
  const glyphs = `<g id="${id}" font-family="HemiMono, 'JetBrains Mono', ui-monospace, Menlo, monospace" font-size="${fs_.toFixed(2)}" fill="${fill}">${rows}</g>`;
  // a soft band of light that sweeps across the face, masked to the characters themselves
  const band = shine ? `
<defs>
 <linearGradient id="${id}-sh" gradientUnits="userSpaceOnUse" x1="${x - 160}" y1="0" x2="${x}" y2="0">
  <stop offset="0" stop-color="${A.blue}" stop-opacity="0"/><stop offset=".5" stop-color="${A.blue}" stop-opacity="1"/><stop offset="1" stop-color="${A.blue}" stop-opacity="0"/>
  <animateTransform attributeName="gradientTransform" type="translate" values="0 0;${(width + 320).toFixed(0)} 0;${(width + 320).toFixed(0)} 0" keyTimes="0;.32;1" dur="7s" begin="${end.toFixed(2)}s" repeatCount="indefinite"/>
 </linearGradient>
 <mask id="${id}-m"><use href="#${id}" fill="#fff"/></mask>
</defs>
<rect class="shine" x="${x}" y="${y}" width="${width.toFixed(1)}" height="${h}" fill="url(#${id}-sh)" mask="url(#${id}-m)" opacity=".85"/>` : '';
  const css = `.fr{opacity:0;animation:fr .32s ease-out forwards}@keyframes fr{from{opacity:0}to{opacity:1}}`;
  return { svg: glyphs + band, css, width, end };
}
