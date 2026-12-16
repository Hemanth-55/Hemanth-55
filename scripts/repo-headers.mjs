// One header card per repository, all in the profile's style: what the repo is on the left,
// Hemi's face printing in on the right. Run: node scripts/repo-headers.mjs  (STATIC=1 for the final frame)
// Each card is copied into its repo as assets/hemi-header.svg and shown at the top of that README.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { text, width, FONTS as F, A } from './text.mjs';
import { face, loadFace, FACE_FONT } from './face.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const STATIC = !!process.env.STATIC;
const EO = 'cubic-bezier(0.23,1,0.32,1)';
const REDUCED = `*{animation:none!important;opacity:1!important}.shine{display:none!important}`;
const BASE = `.up{opacity:0;animation:up .9s ${EO} forwards}@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
 ${STATIC ? REDUCED : `@media (prefers-reduced-motion:reduce){${REDUCED}}`}`;
const d = s => `style="animation-delay:${s.toFixed(2)}s"`;
const fit = (s, f, size, max, ls = 0) => { while (width(s, f, size, ls) > max && size > 10) size -= .5; return size; };

export const REPOS = [
  { repo: 'Portfolio-Website', kicker: 'WEB  ·  INTERACTIVE', title: 'Beyond the Game', line: 'A cinematic portfolio: a cricketer building a second game in data.' },
  { repo: 'Cric-Secrets', kicker: 'COMPANY  ·  CRICKET AI', private: true, title: 'Cric Secrets', line: 'Decision intelligence for cricket: the right player at the right moment.' },
  { repo: 'Cricket-Next-Batter-Model', kicker: 'MACHINE LEARNING  ·  CRICKET', title: 'Next-Batter Model', private: true, line: 'Live T20 decisions as probabilities, built the Nate Silver way.' },
  { repo: 'First-Computer-Vision-Project', kicker: 'COMPUTER VISION  ·  CRICKET', title: 'First Computer Vision Project', line: 'Rebuilds my 73 off 44 from broadcast video, ball by ball.' },
  { repo: 'Soccer-Player-Recruitment-Model', kicker: 'MACHINE LEARNING  ·  RECRUITMENT', title: 'Soccer Player Recruitment', line: 'Who should a club scout first? Next-season goals + assists, ranked.' },
  { repo: 'Predicting-Football-Player-Market-Value-Using-Performance-and-Career-Metrics', kicker: 'MACHINE LEARNING  ·  FOOTBALL', title: 'Football Player Market Value', line: 'Prices players from performance and career data to find undervalued targets.' },
  { repo: 'Tamil-', kicker: 'AI AGENTS  ·  CLAUDE', title: 'Tamil', line: 'My personal AI agent system: one hub, specialist agents, memory that lasts.' },
  { repo: 'Tamil-AI-News', kicker: 'AI AGENT  ·  TAMIL', title: 'Tamil · AI News', line: 'A verified AI briefing on WhatsApp every morning, free to run.' },
  { repo: 'Tamil---Job-Hunter-', kicker: 'AI AGENT  ·  TAMIL', title: 'Tamil · Job Hunter', line: 'Finds verified sports-industry roles and tailors a résumé for each.' },
  { repo: 'Nalaya_Thiran', kicker: 'IOT  ·  TEAM PROJECT  ·  2022', title: 'Nalaiya Thiran', private: true, line: 'Hazardous Area Monitoring System.' },
  { repo: 'Hemanth_Test', kicker: 'SANDBOX', title: 'Hemanth_Test', line: 'A place to try things out.' },
];

export function header({ kicker, title, line }) {
  const W = 1280, H = 340, x = 64, faceH = 300;
  const FC = face(loadFace(64), { x: 0, y: 20, h: faceH, delay: .3, step: .02, id: 'rface' });
  const fx = W - 64 - FC.width;
  const ts = fit(title, F.sb, 54, fx - x - 60, -.02), ls_ = fit(line, F.r, 21, fx - x - 60);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}. ${line} By Hemi, Hemanth Kumar Gopi.">
<title>${title}</title>
<defs><radialGradient id="glow" cx="84%" cy="50%" r="30%"><stop offset="0" stop-color="${A.blue}" stop-opacity=".13"/><stop offset="1" stop-color="${A.blue}" stop-opacity="0"/></radialGradient></defs>
<style>${FACE_FONT}${BASE}${FC.css}</style>
<rect width="${W}" height="${H}" rx="24" fill="${A.bg}"/><rect width="${W}" height="${H}" rx="24" fill="url(#glow)"/>
<g transform="translate(${fx.toFixed(1)} 0)">${FC.svg}</g>
<g class="up" ${d(.05)}>${text(kicker, x, 104, 12.5, F.mono, { ls: .2, fill: A.blue })}</g>
<g class="up" ${d(.15)}>${text(title, x - 2, 172, ts, F.sb, { ls: -.02, fill: A.ink })}</g>
<g class="up" ${d(.25)}>${text(line, x, 216, ls_, F.r, { fill: A.sub })}</g>
<g class="up" ${d(.4)}>${text('HEMI  ·  HEMANTH KUMAR GOPI', x, 278, 11.5, F.mono, { ls: .2, fill: A.dim })}</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" fill="none" stroke="${A.line}"/>
</svg>`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // cards for private repos go to headers/private/, which git ignores, because this repo is public
  for (const r of REPOS) {
    const rel = r.private ? `headers/private/${r.repo}.svg` : `headers/${r.repo}.svg`;
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    const svg = header(r);
    fs.writeFileSync(path.join(root, rel), svg);
    console.log('wrote', rel, (svg.length / 1024).toFixed(1) + 'KB');
  }
}
