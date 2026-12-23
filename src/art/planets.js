// Spinning 3D planets for each world. A seamless surface strip scrolls behind a
// round mask, and the CSS adds spherical shading, an atmosphere and an axial tilt.

import { makeRng } from '../game/rng.js';
import { blob, ellipse, f, mix, rrect, shade } from './paint.js';

const W = 200; // one full trip around the planet
const H = 100;

/** A wavy band edge that repeats exactly every W units, so the strip tiles seamlessly. */
function wave(y0, amp, k, ph, x0 = 0, x1 = W) {
  const pts = [];
  for (let x = x0; x <= x1; x += 5)
    pts.push(`${f(x)} ${f(y0 + amp * Math.sin((x / W) * Math.PI * 2 * k + ph))}`);
  return pts;
}
const band = (top, bot, color) =>
  `<path d="M${top[0]}L${top.slice(1).join('L')}L${bot.slice().reverse().join('L')}Z" fill="${color}"/>`;

/** Paints a shape so it stands up off the surface: a cast shadow, the shape, then a lit upper edge. */
const raised = (d, color, { lift = 1.3, edgeW = 0.8 } = {}) =>
  `<path d="${d}" fill="#1a0410" opacity=".38" transform="translate(${f(lift * 0.7)} ${lift})"/><path d="${d}" fill="${color}"/><path d="${d}" fill="none" stroke="${shade(color, -0.4)}" stroke-width="${edgeW}" opacity=".7"/><path d="${d}" fill="none" stroke="${mix(color, '#fff6d8', 0.6)}" stroke-width="${f(edgeW * 0.8)}" opacity=".7" transform="translate(${f(edgeW * 0.7)} ${edgeW}) " stroke-dasharray="14 9"/>`;
/** Long, loose currents in a planet's sea or sky. */
const currents = (rng, n, color, [y1, y2], width = 1.4) =>
  Array.from({ length: n }, () => {
    const l = rng.range(12, 34);
    // Ends before the tile does, so the next tile never cuts it off.
    const [x, y] = [rng.range(0, W - l - 2), rng.range(y1, y2)];
    return `<path d="M${f(x)} ${f(y)}q${f(l * 0.25)} ${f(rng.range(-4, 4))} ${f(l * 0.5)} 0t${f(l * 0.5)} 0" fill="none" stroke="${color}" stroke-width="${f(rng.range(0.4, 1) * width)}" stroke-linecap="round" opacity="${f(rng.range(0.3, 0.8))}"/>`;
  }).join('');
/** A layer whose lower edge throws a shadow onto whatever is beneath it. */
const layer = (top, bot, color) =>
  `<path d="M${bot.join('L')}" fill="none" stroke="#1a0410" stroke-width="4" opacity=".32" transform="translate(0 1.6)"/>${band(top, bot, color)}<path d="M${top.join('L')}" fill="none" stroke="${mix(color, '#fff6d8', 0.55)}" stroke-width="1.2" opacity=".75" transform="translate(0 1)"/><path d="M${bot.join('L')}" fill="none" stroke="${shade(color, -0.35)}" stroke-width="1.6" opacity=".6" transform="translate(0 -.6)"/>`;
/** A lit ball: candy-floss puffs and foam. */
const ball = (x, y, r, color) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${shade(color, -0.2)}"/><circle cx="${f(x - r * 0.1)}" cy="${f(y - r * 0.12)}" r="${f(r * 0.86)}" fill="${color}"/><circle cx="${f(x - r * 0.28)}" cy="${f(y - r * 0.32)}" r="${f(r * 0.46)}" fill="#fff" opacity=".6"/>`;

/** Each planet's surface drawing. */
const SURFACES = {
  hotdog(rng) {
    // A ketchup sea with hot dogs for continents, and relish at the poles.
    let s = `<rect width="${W}" height="${H}" fill="#cf2a1c"/>`;
    s += currents(rng, 34, '#8f1210', [12, 88], 2.4) + currents(rng, 30, '#ff7a56', [12, 88], 1.6);
    for (let i = 0; i < 5; i++) {
      const cx = i * 37 + rng.range(25, 27);
      const cy = i % 2 ? rng.range(60, 68) : rng.range(32, 42);
      const r = rng.range(-24, 24);
      const zig = Array.from({ length: 9 }, (_, j) => `${f(-12 + j * 3)} ${j % 2 ? 1.8 : -1.8}`).join('L');
      s += `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(r)})"><path d="${blob(rng, 0, 1, 21, 13.5, 11, 0.14)}" fill="#f0a24a" opacity=".45"/>
        ${raised(rrect(-18, -9, 36, 18, 9), '#eab062', { lift: 2 })}<path d="${rrect(-15, -7.6, 30, 5, 2.5)}" fill="#ffe0a0" opacity=".75"/>
        ${raised(rrect(-20, -4.4, 40, 8.8, 4.4), '#b23a20')}<path d="${rrect(-16, -3.2, 30, 2, 1)}" fill="#ff9a70" opacity=".8"/>
        <path d="M${zig}" fill="none" stroke="#8a5406" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M${zig}" fill="none" stroke="#ffd22e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    s += layer(wave(-2, 0, 1, 0), wave(11, 2.6, 4, 1), '#6fae35');
    s += band(wave(88, 2.6, 4, 2), wave(102, 0, 1, 0), '#6fae35');
    for (let i = 0; i < 60; i++) {
      const y = i % 2 ? rng.range(1, 10) : rng.range(91, 99);
      s += `<path d="${blob(rng, rng.range(0, W), y, 2.4, 1.6, 5, 0.3)}" fill="${rng.pick(['#4a8424', '#9fd45a', '#c4ea84'])}"/>`;
    }
    return s;
  },
  burger(rng) {
    // Stacked like a burger: bun, lettuce, tomato, cheese, patty, bun.
    const at = [-2, 26, 35, 43, 54, 78, 102];
    const edges = at.map((y, i) => wave(y, i && i < 6 ? 2.2 : 0, 2 + (i % 3), i));
    const colors = ['#eba347', '#66b937', '#dd3c2a', '#ffc32c', '#6a3420', '#e39a40'];
    // Painted from the bottom up so each layer shades the one below.
    let s = '';
    for (let i = 5; i >= 0; i--) {
      s += layer(edges[i], edges[i + 1], colors[i]);
      if (i === 5) s += currents(rng, 20, '#b8691f', [82, 98]) + currents(rng, 12, '#ffd084', [82, 98]);
      if (i === 4)
        for (let j = 0; j < 80; j++)
          s += `<ellipse cx="${f(rng.range(0, W))}" cy="${f(rng.range(57, 76))}" rx="${f(rng.range(1, 4))}" ry="${f(rng.range(0.6, 1.3))}" fill="${rng.pick(['#3a150c', '#3a150c', '#a05a34', '#c47a48'])}" opacity=".8"/>`;
      if (i === 3)
        for (let j = 0; j < 8; j++) {
          const x = j * 25 + rng.range(2, 12);
          const h = rng.range(7, 15);
          s += raised(
            `M${f(x - 5)} 51Q${f(x - 2.6)} 53 ${f(x - 2.6)} ${f(51 + h * 0.6)}Q${f(x)} ${f(54 + h)} ${f(x + 2.6)} ${f(51 + h * 0.6)}Q${f(x + 2.6)} 53 ${f(x + 5)} 51Z`,
            '#ffc32c',
          );
        }
      if (i === 1) {
        const frill = Array.from({ length: 41 }, (_, j) => `${j * 5} ${f(33 + (j % 2 ? 4.5 : 0))}`).join('L');
        s += `<path d="M${frill}" fill="none" stroke="#2f6f1c" stroke-width="3.4" stroke-linejoin="round"/><path d="M${frill}" fill="none" stroke="#a4e25c" stroke-width="1.8" stroke-linejoin="round" transform="translate(0 -1)"/>`;
      }
    }
    s += currents(rng, 16, '#c9782a', [8, 24], 1.8) + currents(rng, 12, '#ffd48a', [4, 18], 1.8);
    for (let i = 0; i < 26; i++) {
      const x = i * 7.7 + rng.range(-2, 2);
      const y = rng.range(3, 21);
      const t = `rotate(${f(rng.range(-50, 50))} ${f(x)} ${f(y)})`;
      s += `<path d="${ellipse(x + 0.5, y + 0.9, 2.5, 1.4)}" fill="#6d3210" opacity=".6" transform="${t}"/><path d="${ellipse(x, y, 2.4, 1.3)}" fill="#fff0c8" transform="${t}"/>`;
    }
    return s;
  },
  soda(rng) {
    // Ice floes drifting on a fizzing cola sea, with foam at the poles.
    let s = `<rect width="${W}" height="${H}" fill="#5a1f12"/>`;
    s +=
      band(wave(26, 5, 2, 0), wave(42, 5, 3, 1), '#7e321a') +
      band(wave(62, 4, 3, 2), wave(74, 4, 2, 3), '#7e321a');
    s += currents(rng, 40, '#2c0a0a', [10, 90], 3) + currents(rng, 34, '#d87a3c', [12, 88], 1.6);
    for (let i = 0; i < 6; i++) {
      const x = i * 33 + rng.range(12, 20);
      const y = i % 2 ? rng.range(60, 70) : rng.range(28, 40);
      const r = rng.range(8.5, 11.5);
      const p = (a, b) => `${f(a * r)} ${f(b * r)}`;
      s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rng.range(-14, 14))})"><ellipse cx="1.5" cy="${f(r * 0.72)}" rx="${f(r * 1.25)}" ry="${f(r * 0.45)}" fill="#ffd9b0" opacity=".5"/>
        <path d="M${p(-1, -0.45)}L${p(0, -0.92)}L${p(1, -0.45)}L${p(0, 0.05)}Z" fill="#f4fcff"/><path d="M${p(-1, -0.45)}L${p(0, 0.05)}V${f(r)}L${p(-1, 0.5)}Z" fill="#a8e0f6"/><path d="M${p(1, -0.45)}L${p(0, 0.05)}V${f(r)}L${p(1, 0.5)}Z" fill="#62b0dc"/>
        <path d="M${p(-0.78, -0.16)}V${f(r * 0.34)}M${p(-0.56, -0.05)}V${f(r * 0.1)}" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M${p(-1, -0.45)}L${p(0, 0.05)}L${p(1, -0.45)}M0 ${f(r * 0.05)}V${f(r)}" fill="none" stroke="#fff" stroke-width=".7" opacity=".9"/></g>`;
    }
    for (let i = 0; i < 60; i++) {
      const [x, y, r] = [rng.range(0, W), rng.range(14, 86), rng.range(0.6, 2.2)];
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#ffdcb4" opacity=".4"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.4)}" fill="#fff"/>`;
    }
    s += `<rect width="${W}" height="7" fill="#fff0dc"/><rect y="93" width="${W}" height="7" fill="#fff0dc"/>`;
    for (let i = 0; i < 50; i++) s += ball(i * 4, 7 + rng.range(-2, 3), rng.range(3, 5), '#fff0dc');
    for (let i = 0; i < 50; i++) s += ball(i * 4, 94 + rng.range(-2, 2), rng.range(3, 5), '#fff0dc');
    return s;
  },
  cottoncandy(rng) {
    // Spun-sugar bands with heaps of candy floss.
    let s = `<rect width="${W}" height="${H}" fill="#ff9fd0"/>`;
    s +=
      band(wave(16, 6, 2, 0), wave(34, 6, 2, 1.2), '#8fd0ff') +
      band(wave(50, 5, 3, 2), wave(66, 5, 2, 0.4), '#c4a0ff');
    s += band(wave(80, 4, 2, 1), wave(92, 4, 3, 0.4), '#8fd0ff');
    s += currents(rng, 46, '#ffffff', [4, 96], 2) + currents(rng, 26, '#c050a4', [4, 96], 1.4);
    for (let i = 0; i < 9; i++) {
      const cx = i * 22.2 + rng.range(4, 9);
      const cy = [24, 56, 78, 36, 66, 20, 82, 46, 62][i];
      const c = ['#ffc4e4', '#c4e8ff', '#e4d0ff'][i % 3];
      s += `<ellipse cx="${f(cx + 1.5)}" cy="${f(cy + 5)}" rx="13" ry="5" fill="#6a2a8a" opacity=".3"/>`;
      for (const [dx, dy, r] of [
        [-8, 1, 4.6],
        [8, 1.5, 4.4],
        [-3.5, -3.5, 5.4],
        [4, -3, 5.2],
        [0, 2, 5],
      ])
        s += ball(cx + dx, cy + dy + rng.range(-1, 1), r, c);
    }
    for (let i = 0; i < 40; i++) {
      const x = rng.range(0, W);
      const y = rng.range(6, 94);
      s += `<path d="M${f(x)} ${f(y - 1.8)}L${f(x + 0.4)} ${f(y - 0.4)}L${f(x + 1.8)} ${f(y)}L${f(x + 0.4)} ${f(y + 0.4)}L${f(x)} ${f(y + 1.8)}L${f(x - 0.4)} ${f(y + 0.4)}L${f(x - 1.8)} ${f(y)}L${f(x - 0.4)} ${f(y - 0.4)}Z" fill="#fff"/>`;
    }
    return s;
  },
  alien(rng) {
    // Craters, glowing green rivers and crystal fields.
    let s = `<rect width="${W}" height="${H}" fill="#5a2fc0"/>`;
    s +=
      band(wave(12, 5, 2, 0), wave(30, 6, 3, 1), '#7c4ae0') +
      band(wave(60, 6, 2, 2), wave(78, 5, 3, 0.5), '#3f1f98');
    s += currents(rng, 40, '#2a1070', [4, 96], 3) + currents(rng, 26, '#b48aff', [4, 96], 1.4);
    for (const [y, k, ph] of [
      [44, 2, 0.6],
      [70, 3, 2.2],
    ]) {
      const d = `M${wave(y, 5, k, ph).join('L')}`;
      s += `<path d="${d}" fill="none" stroke="#1c0a54" stroke-width="5"/><path d="${d}" fill="none" stroke="#28c890" stroke-width="3"/><path d="${d}" fill="none" stroke="#c4ffe4" stroke-width="1"/>`;
    }
    for (let i = 0; i < 11; i++) {
      const x = i * 18 + rng.range(2, 9);
      const y = [20, 58, 84, 30, 90, 14, 56, 82, 24, 60, 12][i];
      const r = rng.range(3.4, 7);
      s += `<path d="${ellipse(x, y, r, r * 0.86)}" fill="#2a1070"/><path d="${ellipse(x + r * 0.14, y + r * 0.18, r * 0.78, r * 0.62)}" fill="#4a26a8"/><path d="M${f(x - r)} ${f(y)}A${f(r)} ${f(r * 0.86)} 0 0 0 ${f(x + r)} ${f(y)}" fill="none" stroke="#c4a0ff" stroke-width="1.1"/>`;
    }
    for (let i = 0; i < 7; i++) {
      const x = i * 28.5 + rng.range(4, 12);
      const y = i % 2 ? rng.range(66, 72) : rng.range(36, 42);
      const c = i % 2 ? '#ff6fd8' : '#4af0c0';
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="9" ry="4" fill="${c}" opacity=".35"/>`;
      for (const [dx, h, w] of [
        [-4, 8, 1.6],
        [4, 9, 1.7],
        [0, 14, 2.2],
      ])
        s += `<path d="M${f(x + dx - w)} ${f(y)}L${f(x + dx - w)} ${f(y - h * 0.7)}L${f(x + dx)} ${f(y - h)}L${f(x + dx)} ${f(y)}Z" fill="${mix(c, '#ffffff', 0.5)}"/><path d="M${f(x + dx + w)} ${f(y)}L${f(x + dx + w)} ${f(y - h * 0.7)}L${f(x + dx)} ${f(y - h)}L${f(x + dx)} ${f(y)}Z" fill="${shade(c, -0.3)}"/>`;
    }
    for (let i = 0; i < 30; i++)
      s += `<circle cx="${f(rng.range(0, W))}" cy="${f(rng.range(4, 96))}" r=".7" fill="#d8fff0"/>`;
    return s;
  },
};

/** Each planet's glow color. */
const GLOW = {
  hotdog: '#ffb36b',
  burger: '#ffd27a',
  soda: '#9fdcff',
  cottoncandy: '#ffc4ea',
  alien: '#9b7bff',
};
const RINGS = { alien: '#ffe36d' };

const cache = new Map();
/** A stripe across a planet. */
function strip(id) {
  if (!cache.has(id)) {
    const tile = SURFACES[id](makeRng(`planet-${id}`));
    const tiles = [-1, 0, 1, 2].map((i) => `<g transform="translate(${i * W} 0)">${tile}</g>`).join('');
    cache.set(
      id,
      `<svg class="planet-strip" viewBox="0 0 ${W * 2} ${H}" preserveAspectRatio="none" aria-hidden="true">${tiles}</svg>`,
    );
  }
  return cache.get(id);
}

/** The ring's bands from the outside in: [size, color, width]. */
const ringBands = (color) => [
  [1, shade(color, -0.3), 1.4],
  [0.955, color, 6],
  [0.885, mix(color, '#ff8a5a', 0.5), 5],
  [0.82, mix(color, '#ffffff', 0.4), 2],
  [0.77, mix(color, '#c04a9a', 0.45), 5],
];
/** Half of a planet's ring, centered on cx, 50. The back half sits behind the ball, the front half crosses it. */
const ringHalf = (color, half, cx) =>
  ringBands(half === 'back' ? shade(color, -0.22) : color)
    .map(([k, c, w]) => {
      const r = 94 * k;
      return `<path d="M${f(cx - r)} 50A${f(r)} ${f(r * 0.235)} 0 0 ${half === 'back' ? 1 : 0} ${f(cx + r)} 50" fill="none" stroke="${c}" stroke-width="${w}"/>`;
    })
    .join('');
const ring = (color, half) =>
  `<svg class="planet-ring ${half}" viewBox="0 0 200 100" aria-hidden="true">${ringHalf(color, half, 100)}</svg>`;

/** A slowly rotating planet for a world. */
export function planet(id, { cls = '' } = {}) {
  if (!SURFACES[id]) return '';
  const r = RINGS[id];
  return `<span class="planet planet-${id} ${r ? 'ringed' : ''} ${cls}" style="--glow:${GLOW[id]}">
    ${r ? ring(r, 'back') : ''}
    <span class="planet-ball">${strip(id)}<span class="planet-shade"></span></span>
    ${r ? ring(r, 'front') : ''}
  </span>`;
}

/** A still planet as a standalone SVG fragment (for achievement icons and exports). */
export function planetSvg(id, { x = 0, y = 0, size = 100 } = {}) {
  if (!SURFACES[id]) return '';
  const tile = SURFACES[id](makeRng(`planet-${id}`));
  const k = `pl-${id}-${Math.round(x)}-${Math.round(y)}`;
  const r = RINGS[id];
  const ring = (half) => (r ? `<g transform="rotate(-14 50 50)">${ringHalf(r, half, 50)}</g>` : '');
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible">
    <defs><clipPath id="${k}c"><circle cx="50" cy="50" r="48"/></clipPath>
      <radialGradient id="${k}g"><stop offset=".74" stop-color="${GLOW[id]}" stop-opacity=".8"/><stop offset="1" stop-color="${GLOW[id]}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${k}h" cx="30%" cy="25%" r="42%"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${k}s" cx="36%" cy="32%" r="74%"><stop offset=".42" stop-color="#12042c" stop-opacity="0"/><stop offset=".78" stop-color="#12042c" stop-opacity=".5"/><stop offset="1" stop-color="#12042c" stop-opacity=".92"/></radialGradient></defs>
    <circle cx="50" cy="50" r="62" fill="url(#${k}g)"/>
    ${ring('back')}
    <g clip-path="url(#${k}c)"><g transform="rotate(-14 50 50) translate(-30 0)">${tile}<g transform="translate(${W} 0)">${tile}</g></g><circle cx="50" cy="50" r="48" fill="url(#${k}s)"/><circle cx="50" cy="50" r="48" fill="url(#${k}h)"/>
    <circle cx="50" cy="50" r="47" fill="none" stroke="${GLOW[id]}" stroke-width="2" opacity=".55"/></g>
    ${ring('front')}
  </svg>`;
}
