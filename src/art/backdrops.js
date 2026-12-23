// The places the game happens in: one full-window scene behind each screen, plus the
// Fryer's battle arena. All 1600x900, drawn to be cropped from the middle at any window shape.

import { makeRng } from '../game/rng.js';
import { CARDS } from '../data/recipes.js';
import { cardArtInner } from './cards.js';
import { cel, f, mix, rrect, shade } from './paint.js';

const lin = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops) =>
  `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

/** A glazed subway-tile wall. Tiles vary slightly so the wall doesn't look printed. */
function tiles(id, base, { w = 92, h = 44, y1 = 0, y2 = 900 } = {}) {
  const rng = makeRng(`tiles-${id}`);
  const grout = shade(base, -0.42);
  const odd = Array.from({ length: 70 }, () => {
    const row = Math.floor(rng.range(0, (y2 - y1) / h));
    const x = Math.floor(rng.range(-1, 18)) * w + (row % 2 ? w / 2 : 0);
    return `<rect x="${f(x + 2)}" y="${y1 + row * h + 2}" width="${w - 4}" height="${h - 4}" rx="4" fill="${rng.chance(0.5) ? '#fff' : '#000'}" opacity="${f(rng.range(0.03, 0.12))}"/>`;
  }).join('');
  const one = (x, y) =>
    `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="4" fill="url(#${id}t)"/><path d="M${x + 7} ${y + 6}H${x + w - 12}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".16"/>`;
  return `<defs>${lin(`${id}t`, [
    [0, mix(base, '#ffffff', 0.09)],
    [1, shade(base, -0.13)],
  ])}<pattern id="${id}p" width="${w}" height="${h * 2}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h * 2}" fill="${grout}"/>${one(0, 0)}${one(-w / 2, h)}${one(w / 2, h)}</pattern></defs>
    <rect y="${y1}" width="1600" height="${y2 - y1}" fill="url(#${id}p)"/>${odd}`;
}

/** Horizontal or vertical timber boards. */
function boards(id, base, { size = 90, vertical = false, y1 = 0, y2 = 900 } = {}) {
  const rng = makeRng(`boards-${id}`);
  const n = Math.ceil((vertical ? 1600 : y2 - y1) / size);
  return Array.from({ length: n }, (_, i) => {
    const c = mix(base, rng.chance(0.5) ? '#ffd9a0' : '#1c0808', rng.range(0.02, 0.13));
    const a = i * size;
    const grain = Array.from({ length: 4 }, () => {
      const p = a + rng.range(8, size - 8);
      const s = rng.range(0, 900);
      const l = rng.range(200, 700);
      return vertical
        ? `<path d="M${f(p)} ${f(s)}q${f(rng.range(-6, 6))} ${f(l / 2)} 0 ${f(l)}"/>`
        : `<path d="M${f(s)} ${f(y1 + p)}q${f(l / 2)} ${f(rng.range(-6, 6))} ${f(l)} 0"/>`;
    }).join('');
    const box = vertical
      ? `x="${a}" y="${y1}" width="${size}" height="${y2 - y1}"`
      : `x="0" y="${y1 + a}" width="1600" height="${size}"`;
    const seam = vertical ? `M${a} ${y1}V${y2}` : `M0 ${y1 + a}H1600`;
    return `<rect ${box} fill="${c}"/><g fill="none" stroke="${shade(c, -0.3)}" stroke-width="2.4" opacity=".4">${grain}</g><path d="${seam}" stroke="${shade(base, -0.62)}" stroke-width="4"/><path d="${seam}" stroke="#fff" stroke-width="1.6" opacity=".1" transform="translate(${vertical ? '3 0' : '0 3'})"/>`;
  }).join('');
}

/** A pool of light. */
const pool = (id, cx, cy, rx, ry, color, o = 1) =>
  `<defs>${rad(id, [
    [0, color, 0.75],
    [0.45, color, 0.28],
    [1, color, 0],
  ])}</defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${o}"/>`;

/** Darkens the corners so the middle of the room holds the eye. */
const vignette = (id, c = '#07090f', o = 0.8) =>
  `<defs>${rad(id, [
    [0.4, c, 0],
    [1, c, o],
  ])}</defs><rect x="-300" y="-250" width="2200" height="1400" fill="url(#${id})"/>`;

const thing = (id, x, y, s, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-50 -92)">${cardArtInner(CARDS[id])}</g>`;

/** A timber shelf with things standing on it. */
function shelf(x, y, w, ids, s = 0.95, c = '#7a4122') {
  const gap = w / ids.length;
  return `<rect x="${x + 8}" y="${y + 18}" width="${w - 16}" height="26" fill="#000" opacity=".28"/>
    ${ids.map((id, i) => (id ? thing(id, f(x + gap * (i + 0.5)), y + 1, s) : '')).join('')}
    ${cel(rrect(x, y, w, 18, 3), c, { depth: 4, sw: 2.4 })}
    ${[x + 34, x + w - 50].map((bx) => cel(`M${bx} ${y + 18}H${bx + 16}V${y + 42}Q${bx + 12} ${y + 50} ${bx + 8} ${y + 50}Q${bx + 4} ${y + 50} ${bx} ${y + 42}Z`, shade(c, -0.2), { depth: 2, sw: 2 })).join('')}`;
}

const SCENES = {
  // The kitchen wall after closing time: teal tile, a sauce shelf each side, orders on the rail.
  kitchen: () => `${tiles('kt', '#1c6467')}
    ${pool('kl', 800, 250, 760, 560, '#ffc86b')}
    ${shelf(-40, 210, 420, [null, 'vinegar', 'ketchup', 'mustard', 'salt', 'pepper'], 1.02)}
    ${shelf(1220, 210, 420, ['honey', 'sriracha', 'mayo', 'paprika', 'bbq'], 1.02)}
    ${shelf(-60, 420, 360, [null, 'rubberduck', 'chili', 'garlic'], 0.98)}
    ${shelf(1300, 420, 360, ['cactus', 'gravy', 'tomato', null], 0.98)}
    ${vignette('kv', '#04181c', 0.86)}`,

  book: () => `${boards('bk', '#6b3520', { size: 112 })}
    ${pool('bl', 800, 260, 820, 560, '#ffbe6a', 0.75)}
    ${thing('salt', 90, 330, 1.9, -12)}${thing('mustard', 1510, 420, 2, 14)}${thing('garlic', 70, 760, 1.7)}${thing('jalapeno', 1530, 800, 1.8, 18)}
    ${vignette('bv', '#1a0607', 0.82)}`,

  deck: () => `<rect width="1600" height="900" fill="#12574a"/>
    <defs><pattern id="felt" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0l3 3M5 2l2 2M1 6l2 -2" stroke="#fff" stroke-width=".8" opacity=".09"/><path d="M4 0l-2 3M6 5l-2 2" stroke="#000" stroke-width=".9" opacity=".22"/></pattern></defs>
    <rect width="1600" height="900" fill="url(#felt)"/>
    ${pool('dl', 800, 240, 900, 620, '#ffe08a', 0.5)}
    ${vignette('dv', '#031a16', 0.84)}`,

  // The pantry shop: floor-to-ceiling shelves of stock.
  shop: () => `${boards('sh', '#4b2a3f', { size: 100, vertical: true })}
    ${pool('sl', 800, 200, 900, 560, '#ffb765', 0.8)}
    ${shelf(-20, 190, 470, ['honey', 'mustard', 'pesto', 'ketchup', 'mayo', 'garlic'], 1)}
    ${shelf(1150, 190, 470, ['truffleoil', 'caviar', 'lobster', 'brie', 'bbq', 'sriracha'], 1)}
    ${shelf(-20, 400, 470, ['tomato', 'egg', 'cheddar', 'guac', 'bacon', 'pickle'], 1)}
    ${shelf(1150, 400, 470, ['gravy', 'chocolate', 'mozzarella', 'chili', 'lemon', 'curry'], 1)}
    ${shelf(-20, 610, 470, ['salt', 'pepper', 'paprika', 'vinegar', 'salsa', 'sesame'], 1)}
    ${shelf(1150, 610, 470, ['rosemary', 'jalapeno', 'wasabi', 'salt', 'ranch', 'egg'], 1)}
    ${vignette('sv', '#14060f', 0.86)}`,

  // The thrift store: wood paneling, a rail of coats and questionable lamps.
  thrift: () => `${boards('th', '#6a4a26', { size: 64, vertical: true })}
    <rect y="0" width="1600" height="30" fill="#2c1a10"/>
    ${pool('tl', 330, 250, 520, 480, '#ffcf72', 0.9)}${pool('tm', 1290, 250, 520, 480, '#ffcf72', 0.9)}
    <path d="M880 130H1570" stroke="#1d1210" stroke-width="13" stroke-linecap="round"/><path d="M880 127H1570" stroke="#b9a58c" stroke-width="4" stroke-linecap="round"/>
    ${['#8a3b52', '#3a6c74', '#c58a2f', '#5d4a8c', '#4f7340', '#a84a2e', '#2f4d78', '#b86a86']
      .map((c, i) => {
        const x = 925 + i * 84;
        const len = 210 + ((i * 53) % 90);
        return `<path d="M${x} 132q0 -14 10 -10" fill="none" stroke="#d8c6a8" stroke-width="4"/>${cel(`M${x - 12} 150L${x} 142L${x + 12} 150L${x + 40} 172L${x + 34} ${150 + len}H${x - 34}L${x - 40} 172Z`, c, { depth: 8, sw: 3 })}<path d="M${x} 146V${148 + len}" stroke="${shade(c, -0.45)}" stroke-width="3"/>`;
      })
      .join('')}
    ${shelf(30, 270, 560, ['robot', 'trophy', 'lavalamp', 'teddybear', 'crystalball'], 1.25)}
    ${shelf(30, 520, 480, ['bowlingball', 'skull', 'cactus', 'snowglobe'], 1.25)}
    ${shelf(1200, 610, 380, ['rubberchicken', 'football', 'trafficcone'], 1.25)}
    ${vignette('tv', '#170b06', 0.85)}`,

  // The Lab: green tile, pipes, and rows of growing vats.
  lab: () => `${tiles('lb', '#1d5a45', { w: 70, h: 70 })}
    ${pool('ll', 800, 360, 900, 560, '#8dffb0', 0.42)}
    ${[
      [90, 300, '#7be36b'],
      [230, 300, '#ffc62e'],
      [1370, 300, '#b06bff'],
      [1510, 300, '#4cc3ee'],
    ]
      .map(
        ([x, y, c], i) => `<defs>${lin(`v${i}`, [
          [0, mix(c, '#ffffff', 0.3), 0.85],
          [1, shade(c, -0.35), 0.95],
        ])}</defs>
      <ellipse cx="${x}" cy="${y + 170}" rx="120" ry="200" fill="${c}" opacity=".12"/>
      <rect x="${x - 48}" y="${y}" width="96" height="330" rx="44" fill="#0c2d26"/><rect x="${x - 48}" y="${y + 60}" width="96" height="270" rx="40" fill="url(#v${i})"/>
      ${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${x - 26 + ((k * 23) % 54)}" cy="${y + 100 + k * 34}" r="${3 + (k % 3) * 2}" fill="#fff" opacity=".5"/>`).join('')}
      <path d="M${x} ${y + 290}Q${x - 26} ${y + 230} ${x} ${y + 180}Q${x + 26} ${y + 230} ${x} ${y + 290}Z" fill="${shade(c, -0.55)}" opacity=".6"/>
      <rect x="${x - 36}" y="${y + 24}" width="13" height="270" rx="6" fill="#fff" opacity=".3"/>
      ${cel(rrect(x - 60, y - 16, 120, 34, 8), '#7f9490', { depth: 5, sw: 3 })}${cel(rrect(x - 64, y + 312, 128, 44, 8), '#7f9490', { depth: 6, sw: 3 })}`,
      )
      .join('')}
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-20 150H90V286M230 286V96H-20M1620 150H1510V286M1370 286V96H1620" stroke="#0d241e" stroke-width="28"/><path d="M-20 150H90V286M230 286V96H-20M1620 150H1510V286M1370 286V96H1620" stroke="#6f8a80" stroke-width="20"/><path d="M-20 145H86M-20 91H226M1620 145H1514M1620 91H1374" stroke="#d5eadf" stroke-width="4" opacity=".6"/></g>
    ${vignette('lv', '#03130e', 0.86)}`,

  fryer: () => arena(),

  worlds: () => space('w', '#2c1c66', '#0b0720'),

  hall: () => `<defs>${lin('hw', [
    [0, '#5e1626'],
    [1, '#2a0915'],
  ])}</defs><rect width="1600" height="900" fill="url(#hw)"/>
    ${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 80} 0Q${i * 80 + 26} 450 ${i * 80} 900H${i * 80 + 34}Q${i * 80 + 52} 450 ${i * 80 + 34} 0Z" fill="#000" opacity=".2"/><path d="M${i * 80 + 56} 0Q${i * 80 + 74} 450 ${i * 80 + 56} 900" fill="none" stroke="#ff8a7a" stroke-width="5" opacity=".14"/>`).join('')}
    ${pool('hl', 800, 180, 900, 640, '#ffd36b', 0.85)}
    ${[60, 330, 1270, 1540]
      .map(
        (x) =>
          `${cel(rrect(x - 44, 90, 88, 760, 4), '#d9c8a8', { depth: 14, sw: 3 })}${[-24, -4, 16].map((d) => `<path d="M${x + d} 110V840" stroke="#8d7450" stroke-width="7" opacity=".5"/>`).join('')}${cel(rrect(x - 66, 58, 132, 38, 6), '#f0b93a', { depth: 6, sw: 3 })}${cel(rrect(x - 66, 844, 132, 60, 6), '#f0b93a', { depth: 6, sw: 3 })}`,
      )
      .join('')}
    <path d="M0 0H1600V60Q1400 130 1200 60Q1000 130 800 60Q600 130 400 60Q200 130 0 60Z" fill="#a81f2c"/><path d="M0 60Q200 130 400 60Q600 130 800 60Q1000 130 1200 60Q1400 130 1600 60" fill="none" stroke="#f0b93a" stroke-width="9"/>
    ${vignette('hv', '#14030a', 0.8)}`,

  title: () => street(),
};

/** Deep space with drifting color and stars. */
function space(id, glow, dark) {
  const rng = makeRng(`space-${id}`);
  return `<rect width="1600" height="900" fill="${dark}"/>
    ${pool(`${id}1`, 420, 250, 800, 420, '#6b34c9', 0.7)}${pool(`${id}2`, 1220, 620, 820, 480, '#c23a7f', 0.42)}${pool(`${id}3`, 1050, 160, 620, 300, '#2a8ec4', 0.5)}${pool(`${id}4`, 260, 780, 560, 300, glow, 0.9)}
    ${Array.from({ length: 190 }, () => `<circle cx="${f(rng.range(0, 1600))}" cy="${f(rng.range(0, 900))}" r="${f(rng.range(0.6, 2.3))}" fill="${rng.pick(['#fff', '#ffe9c0', '#cfe6ff'])}" opacity="${f(rng.range(0.35, 1))}"/>`).join('')}
    ${Array.from({ length: 7 }, () => {
      const [x, y, s] = [rng.range(60, 1540), rng.range(60, 840), rng.range(7, 15)];
      return `<path d="M${f(x)} ${f(y - s)}Q${f(x)} ${f(y)} ${f(x + s)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + s)}Q${f(x)} ${f(y)} ${f(x - s)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - s)}Z" fill="#fff"/>`;
    }).join('')}`;
}

/** A rowdy crowd as silhouettes, one row per depth. */
function crowd(y, n, size, color, seed) {
  const rng = makeRng(seed);
  return Array.from({ length: n }, (_, i) => {
    const x = (i + 0.5) * (1600 / n) + rng.range(-14, 14);
    const h = size * rng.range(0.9, 1.35);
    const w = size * rng.range(0.34, 0.6);
    const kind = rng.int(0, 3);
    const body =
      kind === 0
        ? `<rect x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h + 40)}" rx="5"/>`
        : kind === 1
          ? `<path d="M${f(x - w)} ${f(y + 40)}V${f(y - h * 0.5)}Q${f(x - w)} ${f(y - h)} ${f(x)} ${f(y - h)}Q${f(x + w)} ${f(y - h)} ${f(x + w)} ${f(y - h * 0.5)}V${f(y + 40)}Z"/>`
          : `<path d="M${f(x - w * 0.8)} ${f(y - h * 0.8)}H${f(x + w * 0.8)}L${f(x + w * 0.6)} ${f(y + 40)}H${f(x - w * 0.6)}Z"/>`;
    const arm = rng.chance(0.55)
      ? `<path d="M${f(x)} ${f(y - h * 0.3)}Q${f(x + w * 1.4)} ${f(y - h * 0.6)} ${f(x + w * 1.1)} ${f(y - h * 1.3)}" fill="none" stroke="${color}" stroke-width="${f(size * 0.1)}" stroke-linecap="round"/><circle cx="${f(x + w * 1.1)}" cy="${f(y - h * 1.32)}" r="${f(size * 0.13)}"/>`
      : '';
    return `<g fill="${color}">${body}${arm}</g>`;
  }).join('');
}

/** The Fryer: a packed arena around a vat of bubbling oil. */
function arena(id = 'ar', { floor = false } = {}) {
  const beam = (x1, x2, w, o) =>
    `<path d="M${x1 - 14} -10H${x1 + 14}L${x2 + w} 900H${x2 - w}Z" fill="url(#${id}b)" opacity="${o}"/>`;
  const flags = Array.from({ length: 22 }, (_, i) => {
    const x = i * 76;
    const y = 96 + Math.sin((i / 21) * Math.PI * 3) * 22;
    return `<path d="M${x} ${f(y)}h44l-22 46Z" fill="${['#e2321f', '#ffc62e', '#fff3dc'][i % 3]}"/>`;
  }).join('');
  return `<defs>${lin(`${id}s`, [
    [0, '#210a16'],
    [0.55, '#6e1c1a'],
    [1, '#c8491a'],
  ])}${lin(`${id}b`, [
    [0, '#fff0b8', 0.62],
    [1, '#ffb347', 0],
  ])}</defs>
    <rect width="1600" height="900" fill="url(#${id}s)"/>
    ${beam(260, 620, 150, 0.8)}${beam(1340, 980, 150, 0.8)}${beam(800, 800, 220, 0.5)}
    <g opacity=".9">${flags}</g><path d="M0 96Q200 140 400 96T800 96T1200 96T1600 96" fill="none" stroke="#2a0d10" stroke-width="4"/>
    ${crowd(430, 30, 74, '#5a1a1c', `${id}1`)}${crowd(500, 24, 96, '#431216', `${id}2`)}${crowd(590, 18, 122, '#2c0b12', `${id}3`)}
    ${pool(`${id}o`, 800, 900, 1100, 420, '#ff9a2e', 1)}
    ${
      floor
        ? `<path d="M120 690H1480L1600 900H0Z" fill="#8c98a0"/><path d="M120 690H1480L1600 900H0Z" fill="url(#${id}f)"/><defs>${lin(
            `${id}f`,
            [
              [0, '#fff', 0.5],
              [0.12, '#5c2a1a', 0.1],
              [1, '#2a0d10', 0.72],
            ],
          )}</defs>${Array.from({ length: 15 }, (_, i) => `<path d="M${190 + i * 87} 690L${80 + i * 103} 900" stroke="#2a0d10" stroke-width="7" opacity=".5"/>`).join('')}<path d="M100 726H1500M66 780H1534M20 850H1580" stroke="#2a0d10" stroke-width="7" opacity=".5"/><path d="M120 690H1480" stroke="#fff3dc" stroke-width="6" opacity=".8"/>`
        : ''
    }
    ${vignette(`${id}v`, '#12040a', floor ? 0.62 : 0.85)}`;
}

/** The title screen: a quiet street at night, with room in the middle for the fry stand. */
function street() {
  const rng = makeRng('street-night');
  const block = (y, hMin, hMax, w, fill, lit, o) =>
    Array.from({ length: Math.ceil(1600 / w) + 1 }, (_, i) => {
      const x = i * w - 20;
      const h = rng.range(hMin, hMax);
      const ww = w * rng.range(0.86, 1.06);
      const windows = Array.from({ length: Math.floor(h / 34) * 4 }, (_, k) =>
        rng.chance(0.34)
          ? `<rect x="${f(x + 14 + (k % 4) * (ww / 4.6))}" y="${f(y - h + 18 + Math.floor(k / 4) * 32)}" width="${f(ww / 9)}" height="15" rx="1.5" fill="${rng.chance(0.8) ? lit : '#8fe0e6'}" opacity="${f(rng.range(0.45, 1) * o)}"/>`
          : '',
      ).join('');
      const roof = rng.chance(0.3)
        ? `<path d="M${f(x + ww * 0.3)} ${f(y - h)}v-26h${f(ww * 0.22)}v26M${f(x + ww * 0.7)} ${f(y - h)}v-44" fill="${fill}" stroke="${fill}" stroke-width="5"/>`
        : '';
      return `<rect x="${f(x)}" y="${f(y - h)}" width="${f(ww)}" height="${f(h)}" fill="${fill}"/>${roof}${windows}`;
    }).join('');
  const lampPost = (x, flip) =>
    `<g transform="translate(${x} 745) scale(${flip ? -1 : 1} 1)"><ellipse cx="66" cy="2" rx="190" ry="26" fill="#ffd987" opacity=".2"/><path d="M66 -330L-60 0H200Z" fill="url(#stL)"/><path d="M0 0V-320Q0 -356 40 -356H62" fill="none" stroke="#0a1420" stroke-width="13" stroke-linecap="round"/><path d="M-3 0V-320" stroke="#4c6b7c" stroke-width="2.4"/>${cel('M36 -356H94L104 -334H28Z', '#2f4a56', { depth: 4, sw: 3 })}<ellipse cx="66" cy="-332" rx="34" ry="6" fill="#fff3c4"/><rect x="-14" y="-18" width="28" height="20" rx="3" fill="#0a1420"/></g>`;
  return `<defs>${lin('stS', [
    [0, '#071a2c'],
    [0.45, '#164257'],
    [0.72, '#6d4a6b'],
    [0.86, '#e58a5a'],
  ])}${lin('stG', [
    [0, '#2b3b4a'],
    [1, '#0c141f'],
  ])}${lin('stL', [
    [0, '#ffe7a6', 0.5],
    [1, '#ffe7a6', 0],
  ])}</defs>
    <rect width="1600" height="900" fill="url(#stS)"/>
    ${Array.from({ length: 120 }, () => `<circle cx="${f(rng.range(0, 1600))}" cy="${f(rng.range(0, 420))}" r="${f(rng.range(0.7, 2))}" fill="#fff" opacity="${f(rng.range(0.3, 0.95))}"/>`).join('')}
    ${pool('stM', 1330, 150, 260, 260, '#ffe9b8', 0.8)}<circle cx="1330" cy="150" r="56" fill="#fff1cd"/><circle cx="1312" cy="138" r="10" fill="#e9cf9c"/><circle cx="1346" cy="168" r="14" fill="#e9cf9c"/><circle cx="1350" cy="126" r="6" fill="#e9cf9c"/>
    ${block(745, 170, 380, 118, '#2c3b5a', '#ffd987', 0.55)}${block(745, 90, 240, 150, '#17263d', '#ffc862', 0.95)}
    <rect y="742" width="1600" height="160" fill="url(#stG)"/><path d="M0 744H1600" stroke="#7d93a0" stroke-width="6"/><path d="M0 758H1600" stroke="#0a1420" stroke-width="5" opacity=".6"/>
    ${[100, 420, 1180, 1500].map((x) => `<path d="M${x} 760L${f(800 + (x - 800) * 1.5)} 900" stroke="#0a1420" stroke-width="4" opacity=".5"/>`).join('')}
    ${pool('stP', 800, 800, 820, 150, '#ffb347', 0.95)}
    ${lampPost(130, false)}${lampPost(1470, true)}
    ${vignette('stV', '#030a14', 0.7)}`;
}

const drawn = new Map();
/** The scene behind a screen, as an SVG that covers its box. */
export function backdrop(screen) {
  const key = SCENES[screen] ? screen : 'kitchen';
  if (!drawn.has(key)) drawn.set(key, SCENES[key]());
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${drawn.get(key)}</svg>`;
}

/** The home-world battle arena, seen from ringside. */
export function arenaScene() {
  if (!drawn.has('ringside')) drawn.set('ringside', arena('rs', { floor: true }));
  return `<svg class="world-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${drawn.get('ringside')}</svg>`;
}

/** The striped awning over the title screen's fry stand. */
export function awningSvg() {
  const n = 14;
  const w = 800 / n;
  return `<svg class="awning" viewBox="0 0 800 96" preserveAspectRatio="none" aria-hidden="true"><defs>${lin(
    'awS',
    [
      [0, '#fff', 0.28],
      [0.3, '#fff', 0],
      [0.72, '#3a0a14', 0.1],
      [1, '#3a0a14', 0.5],
    ],
  )}</defs>
    ${Array.from({ length: n }, (_, i) => {
      const x = i * w;
      const [a, b] = [40 + (x / 800) * 720, 40 + ((x + w) / 800) * 720];
      const c = i % 2 ? '#fff3dc' : '#e2321f';
      return `<path d="M${f(a)} 0H${f(b)}L${f(x + w)} 66V74A${f(w / 2)} 20 0 0 1 ${f(x)} 74V66Z" fill="${c}"/><path d="M${f(x)} 66H${f(x + w)}V74A${f(w / 2)} 20 0 0 1 ${f(x)} 74Z" fill="#3a0a14" opacity=".2"/>`;
    }).join('')}
    <path d="M40 0H760L800 66V80H0V66Z" fill="url(#awS)"/><path d="M0 66H800" stroke="#3a0a14" stroke-width="2.4" opacity=".4"/></svg>`;
}
