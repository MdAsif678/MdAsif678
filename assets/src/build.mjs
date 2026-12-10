// Builds the animated SVGs used by the profile README (light and dark versions of each).
//
//   node assets/src/build.mjs
//
// Needs Node 18+ and Python with fontTools (pip install fonttools). Each SVG embeds only the
// letters it uses, subset from the fonts in ./fonts (SIL Open Font License, see OFL-*.txt).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..');
const tmp = mkdtempSync(join(tmpdir(), 'readme-svg-'));
const FONT_FILES = {
  display: 'inter-tight-latin-800-normal.woff',
  body: 'inter-latin-400-normal.woff',
  mono: 'jetbrains-mono-latin-400-normal.woff',
};

const THEMES = {
  dark: { bg: '#0a0a0a', fg: '#f2efe9', soft: '#a8a39b', faint: '#f2efe9', red: '#e23b2e' },
  light: { bg: '#f2efe9', fg: '#0a0a0a', soft: '#5c5853', faint: '#0a0a0a', red: '#d8321f' },
};

let n = 0;
/** @font-face for `kind`, subset to exactly the characters in `text`. */
function fontFace(kind, text) {
  const chars = [...new Set(text + ' ')].join('');
  const dst = join(tmp, `${kind}-${n++}.woff`);
  execFileSync('python', [
    '-m', 'fontTools.subset', join(here, 'fonts', FONT_FILES[kind]),
    `--text=${chars}`, '--flavor=woff', `--output-file=${dst}`,
    '--layout-features=kern,liga,calt', '--no-hinting', '--desubroutinize',
  ]);
  return `@font-face{font-family:${kind};src:url(data:font/woff;base64,${readFileSync(dst).toString('base64')}) format('woff')}`;
}

/** Advance width of `text` at `size` px in font `kind` (no kerning; close enough for layout). */
function textWidth(kind, text, size) {
  const py = `import sys,json
from fontTools.ttLib import TTFont
f=TTFont(sys.argv[1]);cmap=f.getBestCmap();hm=f['hmtx'];u=f['head'].unitsPerEm
print(sum(hm[cmap[ord(c)]][0] for c in sys.argv[2] if ord(c) in cmap)/u)`;
  return Number(execFileSync('python', ['-c', py, join(here, 'fonts', FONT_FILES[kind]), text]).toString()) * size;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const write = (name, svg) => {
  writeFileSync(join(out, name), svg.replace(/\n\s*/g, '\n').trim() + '\n');
  console.log(`${name}  ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
};
// Smooth "expo out" easing, the same feel as the sites.
const EASE = 'cubic-bezier(.16,1,.3,1)';

// ------------------------------------------------------------------ header
function hero(theme) {
  const t = THEMES[theme];
  const W = 1200, H = 470;
  const label = 'KOLKATA, INDIA   ·   BCA, ALIAH UNIVERSITY';
  const lines = ['Mohammed', 'Asif Ali'];
  const roles = [
    'I design and build websites that feel alive.',
    'Websites, stores, and the code behind them.',
    'Curious about web security and Web3.',
  ];
  const corner = '2026';
  const fonts = fontFace('display', lines.join('') + '.') + fontFace('body', roles.join('')) + fontFace('mono', label + corner);
  const cycle = 10.5; // seconds for all three roles
  const slot = cycle / roles.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mohammed Asif Ali. ${esc(roles[0])}">
<style>
${fonts}
.label{font:400 13px mono;letter-spacing:.16em;fill:${t.soft}}
.name{font:800 118px display;letter-spacing:-.035em;fill:${t.fg}}
.role{font:400 24px body;fill:${t.soft};opacity:0}
.rise{animation:rise 1.3s ${EASE} both}
.l2{animation-delay:.12s}
.fade{animation:fade 1s ease .5s both}
@keyframes rise{from{transform:translateY(140px)}to{transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
.role{animation:role ${cycle}s ${EASE} infinite both}
${roles.map((_, i) => `.r${i}{animation-delay:${(1.1 + i * slot).toFixed(2)}s}`).join('\n')}
@keyframes role{0%{opacity:0;transform:translateY(18px)}6%{opacity:1;transform:none}${(100 / roles.length - 4).toFixed(1)}%{opacity:1;transform:none}${(100 / roles.length).toFixed(1)}%{opacity:0;transform:translateY(-14px)}100%{opacity:0;transform:translateY(-14px)}}
.swoop{fill:none;stroke:${t.red};stroke-width:3;stroke-linecap:round;stroke-dasharray:1 1;stroke-dashoffset:1;animation:swoop 9s cubic-bezier(.65,0,.35,1) .4s infinite}
@keyframes swoop{0%{stroke-dashoffset:1}42%{stroke-dashoffset:0}68%{stroke-dashoffset:0}100%{stroke-dashoffset:-1}}
</style>
<defs>
<clipPath id="card"><rect width="${W}" height="${H}" rx="22"/></clipPath>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.1" fill="${t.faint}"/></pattern>
<radialGradient id="beam" cx="0" cy="0.5" r="0.42"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
<animate attributeName="cx" values="-0.3;1.3" dur="11s" repeatCount="indefinite"/></radialGradient>
<mask id="beamMask"><rect width="${W}" height="${H}" fill="url(#beam)"/></mask>
<clipPath id="c1"><rect x="0" y="118" width="${W}" height="122"/></clipPath>
<clipPath id="c2"><rect x="0" y="240" width="${W}" height="128"/></clipPath>
</defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="${t.bg}"/>
<rect width="${W}" height="${H}" fill="url(#dots)" opacity=".07"/>
<rect width="${W}" height="${H}" fill="url(#dots)" opacity=".32" mask="url(#beamMask)"/>
<path class="swoop" pathLength="1" d="M 640 500 C 820 470 930 420 1010 300 S 1110 70 1240 40"/>
<g class="fade">
<circle cx="68" cy="68" r="4" fill="${t.red}"><animate attributeName="opacity" values="1;.25;1" dur="2.2s" repeatCount="indefinite"/></circle>
<text class="label" x="84" y="73">${esc(label)}</text>
<text class="label" x="${W - 64}" y="73" text-anchor="end">${corner}</text>
</g>
<g clip-path="url(#c1)"><text class="name rise" x="60" y="224">${lines[0]}</text></g>
<g clip-path="url(#c2)"><text class="name rise l2" x="60" y="348">${lines[1]}<tspan fill="${t.red}">.</tspan></text></g>
${roles.map((r, i) => `<text class="role r${i}" x="66" y="414">${esc(r)}</text>`).join('\n')}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="${t.faint}" stroke-opacity=".1"/>
</svg>`;
}

// ------------------------------------------------------------------ section titles
function section(theme, num, title, note) {
  const t = THEMES[theme];
  const W = 1200, H = 92;
  const fonts = fontFace('display', title) + fontFace('mono', num + note);
  const tw = textWidth('display', title, 34) - 0.02 * 34 * (title.length - 1);
  const x0 = 52 + tw + 24;
  const x1 = note ? W - textWidth('mono', note, 12) - 0.14 * 12 * note.length - 24 : W;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">
<style>
${fonts}
.num{font:400 13px mono;fill:${t.red};letter-spacing:.08em}
.title{font:800 34px display;letter-spacing:-.02em;fill:${t.fg}}
.note{font:400 12px mono;letter-spacing:.14em;fill:${t.soft}}
.in{animation:in 1s ${EASE} both}
@keyframes in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.draw{stroke-dasharray:1 1;stroke-dashoffset:1;animation:draw 1.6s ${EASE} .25s forwards}
@keyframes draw{to{stroke-dashoffset:0}}
</style>
<g class="in">
<text class="num" x="0" y="58">${esc(num)}</text>
<text class="title" x="52" y="62">${esc(title)}</text>
${note ? `<text class="note" x="${W}" y="58" text-anchor="end">${esc(note)}</text>` : ''}
</g>
<line x1="${x0}" y1="51" x2="${x1}" y2="51" stroke="${t.faint}" stroke-opacity=".16"/>
<line class="draw" pathLength="1" x1="${x0}" y1="51" x2="${x1}" y2="51" stroke="${t.red}" stroke-width="1.5"/>
<circle r="3.5" fill="${t.red}"><animateMotion dur="5s" repeatCount="indefinite" begin="1.6s" keyTimes="0;1" keySplines=".65 0 .35 1" calcMode="spline" path="M ${x0} 51 L ${x1} 51"/>
<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="5s" begin="1.6s" repeatCount="indefinite"/></circle>
</svg>`;
}

// ------------------------------------------------------------------ footer
function footer(theme) {
  const t = THEMES[theme];
  const W = 1200, H = 220;
  const line = 'Thanks for stopping by';
  const sub = 'MOHAMMED ASIF ALI   ·   KOLKATA   ·   2026';
  const fonts = fontFace('display', line + '.') + fontFace('mono', sub);
  // A slow travelling wave across the width.
  const wave = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * (W + 240) - 120;
    return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${(170 + Math.sin(i / 4.2) * 9).toFixed(1)}`;
  }).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${line}.">
<style>
${fonts}
.big{font:800 52px display;letter-spacing:-.03em;fill:${t.fg}}
.sub{font:400 12px mono;letter-spacing:.2em;fill:${t.soft}}
.wave{fill:none;stroke:${t.red};stroke-width:2;stroke-dasharray:6 10;animation:flow 6s linear infinite}
@keyframes flow{to{stroke-dashoffset:-160}}
.in{animation:in 1.2s ${EASE} both}
@keyframes in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
</style>
<g class="in">
<text class="big" x="${W / 2}" y="86" text-anchor="middle">${line}<tspan fill="${t.red}">.</tspan></text>
<text class="sub" x="${W / 2}" y="124" text-anchor="middle">${esc(sub)}</text>
</g>
<path class="wave" d="${wave}"><animateTransform attributeName="transform" type="translate" values="0 0;-104 0" dur="9s" repeatCount="indefinite"/></path>
</svg>`;
}

const SECTIONS = [
  ['featured', '01', 'Featured work', 'LIVE'],
  ['projects', '02', 'More live projects', 'LIVE'],
  ['milestones', '03', 'Milestones', ''],
  ['toolbox', '04', 'Toolbox', ''],
  ['activity', '05', 'Activity', ''],
];

for (const theme of Object.keys(THEMES)) {
  write(`hero-${theme}.svg`, hero(theme));
  for (const [id, num, title, note] of SECTIONS) write(`section-${id}-${theme}.svg`, section(theme, num, title, note));
  write(`footer-${theme}.svg`, footer(theme));
}
