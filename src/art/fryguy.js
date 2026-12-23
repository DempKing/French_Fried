// GMO fry characters for The Lab and The Fryer: vintage diner mascots with
// rubber-hose arms, white gloves, pie-cut eyes and good shoes.

import { CREATURE_MAP } from '../data/worlds.js';
import { fryColor, fryShape, TRAIT_MAP } from '../game/lab.js';
import { creatureBody, hybridParts } from './creatures.js';
import { cel, edge, finish, INK, LINE, mix, rrect, shade } from './paint.js';

const W = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const PUPIL = '#241014';

const r1 = (n) => Math.round(n * 10) / 10;

/** Any fry color as hex ("hsl(h s% l%)" for ordinary fries). */
function hexColor(c) {
  const m = c.match(/^hsl\((\d+)/);
  if (!m) return c;
  const [s, l] = [0.86, 0.6];
  const ch = (n) => {
    const k = (n + m[1] / 30) % 12;
    const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255)
      .toString(16)
      .padStart(2, '0');
  };
  const hex = `#${ch(0)}${ch(8)}${ch(4)}`;
  // Home-grown spuds (yellow hues) come out properly golden.
  return m[1] > 34 && m[1] < 58 ? mix(hex, '#ffb325', 0.62) : hex;
}

/** Crisp browned patches along a body's edges. */
const crisp = (color, spots) =>
  spots
    .map(
      ([x, y, l]) =>
        `<path d="M${x} ${y}q1.4 ${l / 2} 0 ${l}" fill="none" stroke="${shade(color, -0.34)}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`,
    )
    .join('');

/** A square-cut stick: lit front, shadow side and a pale cut end on top. */
function stick(x, y, w, h, color) {
  const s = 7;
  const line = `stroke="${edge(color)}" stroke-width="2.2" stroke-linejoin="round"`;
  return `<path d="M${x + w - 1} ${y + 1}L${x + w + s} ${y - s * 0.7}V${y + h - s}L${x + w - 1} ${y + h - 1}Z" fill="${mix(shade(color, -0.36), '#5a1030', 0.12)}" ${line}/>
    <path d="M${x + 1} ${y + 1}L${x + s + 1} ${y - s * 0.7}H${x + w + s}L${x + w - 1} ${y + 1}Z" fill="${mix(color, '#fffbe2', 0.66)}" ${line}/>
    ${cel(rrect(x, y, w, h, 3), color, { depth: 4, dark: -0.13, hl: [x + 6, y + h * 0.3, 1.8, h * 0.17, 0], light: 0.6 })}
    ${crisp(color, [
      [x + 2.6, y + h * 0.5, 9],
      [x + w - 3, y + h * 0.14, 7],
      [x + w - 3.2, y + h * 0.66, 11],
      [x + 3, y + h * 0.82, 6],
    ])}`;
}

// A corkscrew coil seen slightly from above: back strands are drawn first and darker,
// front strands on top, so it reads as a real spiral.
function curlyBody(color) {
  const turns = 3.5;
  const pts = [];
  for (let i = 0; i <= 180; i++) {
    const t = (i / 180) * turns * Math.PI * 2;
    pts.push({ x: 50 + 22 * Math.sin(t), y: 14 + (i / 180) * 72 + 7 * Math.cos(t), front: Math.cos(t) > 0 });
  }
  const runs = [];
  for (const p of pts) {
    const last = runs.at(-1);
    if (last && last.front === p.front) last.pts.push(p);
    else runs.push({ front: p.front, pts: last ? [last.pts.at(-1), p] : [p] });
  }
  const line = (run, dy, w, c, o = 1) =>
    `<path d="M${run.pts.map((p) => `${r1(p.x)} ${r1(p.y + dy)}`).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const back = shade(color, -0.42);
  const strand = (run) =>
    run.front
      ? line(run, 0, 16.4, edge(color)) +
        line(run, 0, 12.4, shade(color, -0.24)) +
        line(run, -1.4, 9, color) +
        line(run, -3.4, 2.6, mix(color, '#fffbe2', 0.8), 0.85)
      : line(run, 0, 15.4, edge(color)) + line(run, 0, 11.4, back);
  return [...runs.filter((r) => !r.front), ...runs.filter((r) => r.front)].map(strand).join('');
}

// Crinkle cut: wavy ridged sides with a lit crest and a shadowed groove on every ridge.
function crinkleBody(color) {
  const step = 8;
  let left = '';
  let right = '';
  for (let i = 0, y = 12; y <= 88; i++, y += step) {
    left += ` Q${i % 2 ? 21 : 37} ${y + step / 2} 29 ${y + step}`;
    right = ` Q${i % 2 ? 79 : 63} ${y + step / 2} 71 ${y}` + right;
  }
  const d = `M29 12${left} L71 ${12 + step * 10}${right}Z`;
  const ridges = Array.from({ length: 9 }, (_, i) => 20 + i * 8)
    .map(
      (y) =>
        `<path d="M31 ${y}Q50 ${y + 3} 69 ${y}" fill="none" stroke="${shade(color, -0.4)}" stroke-width="2.4" opacity=".5"/><path d="M32 ${y + 2.6}Q50 ${y + 5.6} 68 ${y + 2.6}" fill="none" stroke="${mix(color, '#fffbe2', 0.7)}" stroke-width="1.6" opacity=".7"/>`,
    )
    .join('');
  return `<path d="M31 12L38 7H78L70 12Z" fill="${mix(color, '#fffbe2', 0.6)}" stroke="${edge(color)}" stroke-width="2.2" stroke-linejoin="round"/>${cel(d, color, { depth: 5, dark: -0.15 })}${ridges}`;
}

function waffleBody(color) {
  const hole = shade(color, -0.52);
  const cells = [0, 1, 2]
    .flatMap((r) => [0, 1, 2].map((c) => [28.5 + c * 15.5, 24.5 + r * 19.5]))
    .map(
      ([x, y]) =>
        `<rect x="${x}" y="${y}" width="12" height="15" rx="3.4" fill="${hole}" opacity=".5"/><path d="M${x + 2} ${y + 15.2}H${x + 10}" stroke="${mix(color, '#fffbe2', 0.75)}" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>`,
    )
    .join('');
  return cel(rrect(22, 18, 56, 66, 12), color, { depth: 5, dark: -0.15 }) + cells;
}

function totBody(color) {
  const flecks = [
    [34, 42],
    [64, 46],
    [40, 76],
    [62, 74],
    [70, 62],
    [31, 62],
    [52, 80],
    [54, 37],
  ]
    .map(
      ([x, y], i) =>
        `<path d="M${x} ${y}l${3 + (i % 3)} ${i % 2 ? 2 : -2}" stroke="${shade(color, i % 2 ? -0.4 : 0.55)}" stroke-width="2.4" stroke-linecap="round" opacity=".65"/>`,
    )
    .join('');
  return cel(rrect(24, 30, 52, 56, 20), color, { depth: 6, dark: -0.16, hl: [37, 40, 6, 3.4] }) + flecks;
}

/** A fry fighter's body. */
function body(shape, color) {
  switch (shape) {
    case 'curly':
      return curlyBody(color);
    case 'waffle':
      return waffleBody(color);
    case 'shoestring':
      return stick(38, 8, 20, 84, color);
    case 'tot':
      return totBody(color);
    case 'crinkle':
      return crinkleBody(color);
    default:
      return stick(29, 12, 38, 80, color);
  }
}

/** Where each fry shape's head ends, so crowns sit on it. */
const TOPS = { curly: 9, waffle: 19, shoestring: 6, tot: 31, crinkle: 9, straight: 9 };

/** A white cartoon glove; `side` is -1 for the left hand and 1 for the right. */
const glove = (x, y, side) =>
  `${cel(`M${x - 7} ${y}Q${x - 8} ${y - 8} ${x} ${y - 8}Q${x + 8} ${y - 8} ${x + 7.4} ${y + 1}Q${x + 6} ${y + 7} ${x} ${y + 7}Q${x - 6.4} ${y + 7} ${x - 7} ${y}Z`, '#fffaf0', { depth: 2.4, sw: 2.2, dark: -0.16, ink: LINE })}
  ${cel(`M${x - side * 4} ${y - 3}q${-side * 7} -3 ${-side * 6} 2q${side * 1} 4 ${side * 7} 3Z`, '#fffaf0', { depth: 1, sw: 1.9, dark: -0.14, ink: LINE })}
  <path d="M${x - 2} ${y - 5}v4M${x + 1.6} ${y - 5}v4" stroke="${LINE}" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`;

const hose = (d) =>
  `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#a5584a" stroke-width="1.5" stroke-linecap="round" transform="translate(-.8 -.9)" opacity=".8"/>`;

const shoe = (x, side) =>
  cel(
    `M${x - side * 6} 104.5Q${x - side * 6.5} 96.5 ${x} 97.5Q${x + side * 10.5} 97 ${x + side * 11} 104.5Z`,
    '#d8402b',
    { depth: 2, sw: 2, hl: [x + side * 3, 100, 2.4, 1.1, 0] },
  ) +
  `<path d="M${x - side * 6} 105H${x + side * 11}" stroke="#fff3dd" stroke-width="2.6" stroke-linecap="round"/><path d="M${x - side * 6} 106.6H${x + side * 11}" stroke="${LINE}" stroke-width="1.2" stroke-linecap="round"/>`;

/** Arm shapes for each mood: [left arm, right arm] as [path, glove x, glove y]. */
const ARMS = {
  idle: [
    ['M42 60C28 74 14 72 9 60', 8, 53],
    ['M58 60C74 76 88 70 91 56', 92, 49],
  ],
  happy: [
    ['M42 58C22 62 10 46 8 32', 7, 24],
    ['M58 58C78 62 90 46 92 32', 93, 24],
  ],
  hurt: [
    ['M42 58C28 50 18 44 6 50', 1, 50],
    ['M58 58C72 50 82 44 94 50', 99, 50],
  ],
  dead: [
    ['M42 60C26 62 18 74 16 84', 15, 90],
    ['M58 60C74 62 82 74 84 84', 85, 90],
  ],
};

/** A fry fighter's face for a mood. */
function face(mood, shape, y) {
  const k = shape === 'shoestring' ? 0.84 : 1;
  const L = `stroke="${PUPIL}" stroke-linecap="round" stroke-linejoin="round"`;
  if (mood === 'dead') {
    return `<path d="M36 ${y - 5}l9 10m0 -10l-9 10M55 ${y - 5}l9 10m0 -10l-9 10" fill="none" ${L} stroke-width="3.2"/>
      <path d="M41 ${y + 15}q9 -5 18 0" fill="none" ${L} stroke-width="2.8"/>${cel(`M50 ${y + 13}h8v6q-4 5 -8 0Z`, '#f0708a', { depth: 1, sw: 1.6 })}`;
  }
  const look = mood === 'hurt' ? 0 : 1.6;
  const eye = (x) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="9.4" fill="#fffdf6" ${L} stroke-width="2.2"/>
    <path d="M${x - 6} ${y - 3}Q${x} ${y - 11} ${x + 6} ${y - 3}Q${x} ${y - 6} ${x - 6} ${y - 3}Z" fill="#c9b7a8" opacity=".45"/>
    <ellipse cx="${x + look}" cy="${y + 1.6}" rx="${mood === 'hurt' ? 2.6 : 3.9}" ry="${mood === 'hurt' ? 3 : 5.6}" fill="${PUPIL}"/>
    ${mood === 'hurt' ? '' : `<path d="M${x + look} ${y + 1.4}L${x + look + 4.6} ${y - 4.4}L${x + look + 5} ${y}Z" fill="#fffdf6"/>`}`;
  const eyes = eye(42.6) + eye(57.4);
  const brows =
    mood === 'happy'
      ? `<path d="M36 ${y - 13}q6 -4 11 -1M64 ${y - 13}q-6 -4 -11 -1" fill="none" ${L} stroke-width="2.6"/>`
      : mood === 'hurt'
        ? `<path d="M34 ${y - 10}l11 -4M66 ${y - 10}l-11 -4" fill="none" ${L} stroke-width="3"/>`
        : `<path d="M34 ${y - 12.5}l13 5M66 ${y - 12.5}l-13 5" fill="none" ${L} stroke-width="3.6"/>`;
  const cheeks = `<ellipse cx="34.5" cy="${y + 12}" rx="3.6" ry="2.2" fill="#ff6a4d" opacity=".4"/><ellipse cx="65.5" cy="${y + 12}" rx="3.6" ry="2.2" fill="#ff6a4d" opacity=".4"/>`;
  const mouth =
    mood === 'hurt'
      ? `<path d="M42 ${y + 19}q4 -8 8 -4t8 1q1 6 -3 7q-9 2 -13 -4Z" fill="#6d1524" ${L} stroke-width="2.2"/>`
      : mood === 'happy'
        ? `<path d="M37.5 ${y + 11}Q50 ${y + 16} 62.5 ${y + 11}Q61 ${y + 25} 50 ${y + 25}Q39 ${y + 25} 37.5 ${y + 11}Z" fill="#6d1524" ${L} stroke-width="2.3"/><path d="M42.5 ${y + 21.5}Q50 ${y + 15.5} 57.5 ${y + 21.5}Q54 ${y + 24.4} 50 ${y + 24.2}Q46 ${y + 24.4} 42.5 ${y + 21.5}Z" fill="#f0708a"/><path d="M40 ${y + 12.6}Q50 ${y + 16.2} 60 ${y + 12.6}L59.4 ${y + 15.4}Q50 ${y + 18.2} 40.6 ${y + 15.4}Z" fill="#fffdf6"/>`
        : `<path d="M41 ${y + 14}Q51 ${y + 20} 60.5 ${y + 12}" fill="none" ${L} stroke-width="2.8"/><path d="M59 ${y + 10.4}q3 .6 3.4 3.2" fill="none" ${L} stroke-width="2.2"/>`;
  const all = cheeks + eyes + brows + mouth;
  return k === 1
    ? all
    : `<g transform="translate(${r1(48 - 50 * k)} ${r1(y - y * k)}) scale(${k})">${all}</g>`;
}

/** A tongue of flame standing on (x, y). */
const flame = (x, y, s) =>
  `<g class="fg-flame" transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C-14 0 -17 -12 -10 -20C-7 -24 -8 -30 -5 -36C2 -31 4 -26 4 -21C7 -23 8 -26 8 -30C16 -20 16 0 0 0Z" fill="#ff5a1f"/><path d="M0 0C-8 0 -10 -8 -5 -13C-3 -16 -3 -19 -2 -22C5 -16 10 0 0 0Z" fill="#ffc62e"/></g>`;

/** A fry fighter as SVG. */
export function renderFryGuy(fry, { mood = 'idle', flip = false, cls = '' } = {}) {
  const shape = fryShape(fry);
  const dead = mood === 'dead';
  const color = dead ? '#6b3d1c' : hexColor(fryColor(fry));
  const has = (t) => fry.traits?.includes(t);
  const creature = fry.species && fry.species !== 'fry';
  let main;
  let faceY = { tot: 52, curly: 40, waffle: 42, shoestring: 34 }[shape] || 38;
  let top = TOPS[shape] ?? 9;
  if (creature) {
    const cr = creatureBody(fry.species, CREATURE_MAP[fry.creature]?.variant, dead);
    main = cr.body;
    faceY = cr.faceY;
    top = cr.top;
  } else {
    const [behind, front] = fry.hybrid ? hybridParts(fry.hybrid) : ['', ''];
    main = finish(behind) + body(shape, color) + finish(front);
    if (fry.hybrid === 'burger') top = -9;
    if (fry.hybrid === 'cottoncandy') top = -6;
  }
  const crown =
    fry.titles?.length && top != null
      ? `<g transform="translate(${creature || shape === 'straight' || shape === 'shoestring' ? 32 : 31} ${top - 26}) rotate(-5 18 26) scale(.37)">${finish(`<path d="M14 74L10 30L32 50L50 22L68 50L90 30L86 74Z" fill="#f7c02f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M15 66Q50 74 85 66L84 82Q50 90 16 82Z" fill="#f7c02f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="50" cy="60" r="7" fill="#d6283b" stroke="${INK}" stroke-width="4"/><circle cx="29" cy="60" r="5" fill="#2f86d6" stroke="${INK}" stroke-width="4"/><circle cx="71" cy="60" r="5" fill="#3aa655" stroke="${INK}" stroke-width="4"/>`)}</g>`
      : '';
  const gid = `glow${cls ? 'B' : 'A'}`;
  const glow = has('glow')
    ? `<radialGradient id="${gid}"><stop offset=".3" stop-color="#c8ff6b" stop-opacity=".85"/><stop offset="1" stop-color="#8fff4a" stop-opacity="0"/></radialGradient><ellipse class="fg-glow" cx="50" cy="50" rx="58" ry="60" fill="url(#${gid})"/>`
    : '';
  const flames =
    has('spicy') && !dead ? `${flame(26, 98, 1.05)}${flame(74, 98, 1.05)}${flame(50, 100, 1.2)}` : '';
  const fangs =
    has('vampire') && !dead
      ? `<path d="M44.5 ${faceY + 15}l2.2 6l2.4 -5.4M52 ${faceY + 16.4}l2.2 5.4l2.4 -6.6" fill="#fffdf6" stroke="${PUPIL}" stroke-width="1.3" stroke-linejoin="round"/>`
      : '';
  const shield = has('cheesy')
    ? finish(
        `<g transform="translate(92 62)"><path d="M0 -17Q15 -15 15 -5Q15 11 0 18Q-15 11 -15 -5Q-15 -15 0 -17Z" fill="#f6a21c" ${W}/><path d="M0 -11Q9.5 -10 9.5 -3Q9.5 7 0 12Q-9.5 7 -9.5 -3Q-9.5 -10 0 -11Z" fill="#ffc94a"/><circle cx="-3" cy="-2" r="2.6" fill="#e08d10"/><circle cx="4" cy="3" r="2" fill="#e08d10"/></g>`,
      )
    : '';
  const [la, ra] = ARMS[mood] || ARMS.idle;
  const legs = `${hose('M42 86C41 92 39 96 38 99')}${hose('M58 86C59 92 61 96 62 99')}${shoe(38, -1)}${shoe(62, 1)}`;
  return `<svg class="fryguy ${cls}" viewBox="-14 -20 128 132" overflow="visible" xmlns="http://www.w3.org/2000/svg" aria-label="${fry.name}">
    <g transform="${flip ? 'translate(100 0) scale(-1 1)' : ''}">
      ${glow}
      <ellipse class="fg-shadow" cx="50" cy="107" rx="34" ry="4.6" fill="#1c0a0c" opacity=".34"/>
      ${legs}
      <g class="fg-body">
        ${flames}
        <g class="fg-arms">${hose(la[0])}${hose(ra[0])}</g>
        ${main}
        ${face(mood, creature ? '' : shape, faceY)}
        ${fangs}
        ${shield}
        <g class="fg-arms">${glove(la[1], la[2], -1)}${glove(ra[1], ra[2], 1)}</g>
        ${crown}
      </g>
    </g>
  </svg>`;
}

/** Badges for a fry's traits. */
export function traitBadges(fry) {
  return fry.traits
    .map((t) => `<span class="trait" title="${TRAIT_MAP[t]?.desc || ''}">${TRAIT_MAP[t]?.name || t}</span>`)
    .join('');
}
