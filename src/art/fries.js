// The fry boat illustration. Each card played adds a layer: sauces drizzle,
// spices sprinkle, cheese melts, and thrift-store objects sit on (or beside) the boat.

import { CARDS } from '../data/recipes.js';
import { makeRng } from '../game/rng.js';
import { cardArtInner } from './cards.js';
import { finish } from './paint.js';
import { SAUCE_TYPES, TOP, TOPPING_TYPES } from './toppings.js';

const f = (n) => n.toFixed(1);

/** The fries' colors, from the pale cut ends to the deep-fried shadow side. */
const FRY = {
  cut: '#ffeeb0',
  pale: '#ffd968',
  gold: '#f8b52c',
  deep: '#d97f14',
  side: '#b9610f',
  line: '#7d3a0a',
};

/** Gradients shared by every boat. The ids are fixed because every copy is identical. */
const BOAT_DEFS = `<defs>
  <linearGradient id="fryF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FRY.pale}"/><stop offset=".35" stop-color="${FRY.gold}"/><stop offset="1" stop-color="${FRY.deep}"/></linearGradient>
  <linearGradient id="fryB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2b534"/><stop offset=".4" stop-color="#dc8f1b"/><stop offset="1" stop-color="#a9560d"/></linearGradient>
  <linearGradient id="fryS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dc8d1e"/><stop offset="1" stop-color="#8f430a"/></linearGradient>
  <linearGradient id="boatRed" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#f4513a"/><stop offset=".35" stop-color="#e2321f"/><stop offset="1" stop-color="#a81a17"/></linearGradient>
  <linearGradient id="boatShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a0d1c" stop-opacity=".34"/><stop offset=".16" stop-color="#4a0d1c" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset=".74" stop-color="#4a0d1c" stop-opacity=".12"/><stop offset="1" stop-color="#4a0d1c" stop-opacity=".5"/></linearGradient>
  <linearGradient id="boatDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a0d1c" stop-opacity=".42"/><stop offset=".2" stop-color="#4a0d1c" stop-opacity="0"/><stop offset=".72" stop-color="#4a0d1c" stop-opacity="0"/><stop offset="1" stop-color="#4a0d1c" stop-opacity=".36"/></linearGradient>
  <linearGradient id="boatIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e1b16"/><stop offset="1" stop-color="#3f0b10"/></linearGradient>
  <radialGradient id="boatGround"><stop offset="0" stop-color="#1c0a0c" stop-opacity=".62"/><stop offset=".6" stop-color="#1c0a0c" stop-opacity=".3"/><stop offset="1" stop-color="#1c0a0c" stop-opacity="0"/></radialGradient>
</defs>`;

/**
 * One fry: a square-cut stick with a lit front, a shadow side, a pale cut end and crisp browned edges.
 * It stands on (x, baseY), `w` wide and `h` tall, leaning by `lean` degrees.
 */
function fryStick(rng, x, baseY, w, h, lean, back) {
  const s = w * 0.36; // depth of the side face
  const top = baseY - h;
  const l = x - w / 2;
  const r = x + w / 2;
  const bow = rng.range(-2.4, 2.4); // fries are never quite straight
  const mid = baseY - h / 2;
  const front = `M${f(l)} ${f(baseY)}Q${f(l + bow)} ${f(mid)} ${f(l)} ${f(top)}L${f(r)} ${f(top)}Q${f(r + bow)} ${f(mid)} ${f(r)} ${f(baseY)}Z`;
  const side = `M${f(r)} ${f(baseY)}Q${f(r + bow)} ${f(mid)} ${f(r)} ${f(top)}L${f(r + s)} ${f(top - s * 0.7)}Q${f(r + s + bow)} ${f(mid)} ${f(r + s)} ${f(baseY)}Z`;
  const cut = `M${f(l)} ${f(top)}L${f(l + s)} ${f(top - s * 0.7)}L${f(r + s)} ${f(top - s * 0.7)}L${f(r)} ${f(top)}Z`;
  const outline = `M${f(l)} ${f(baseY)}Q${f(l + bow)} ${f(mid)} ${f(l)} ${f(top)}L${f(l + s)} ${f(top - s * 0.7)}L${f(r + s)} ${f(top - s * 0.7)}Q${f(r + s + bow)} ${f(mid)} ${f(r + s)} ${f(baseY)}`;
  const crisp = Array.from({ length: 3 }, () => {
    const y = top + rng.range(6, h * 0.6);
    const e = rng.chance(0.5) ? l + 1.4 : r - 1.8;
    return `<path d="M${f(e)} ${f(y)}q${f(rng.range(-0.8, 1.6))} ${f(rng.range(3, 6))} 0 ${f(rng.range(6, 11))}" fill="none" stroke="#a65210" stroke-width="${f(rng.range(1.2, 2.2))}" stroke-linecap="round" opacity=".6"/>`;
  }).join('');
  return `<g transform="rotate(${f(lean)} ${f(x)} ${f(baseY)})">
    <path d="${side}" fill="url(#fryS)"/><path d="${front}" fill="url(#${back ? 'fryB' : 'fryF'})"/>
    <path d="${cut}" fill="${back ? '#f6cf72' : FRY.cut}"/><path d="M${f(l)} ${f(top)}H${f(r)}" stroke="#c9731a" stroke-width="1.6" opacity=".8"/>
    ${crisp}<path d="M${f(l + w * 0.27)} ${f(top + 5)}Q${f(l + w * 0.27 + bow)} ${f(mid)} ${f(l + w * 0.27)} ${f(baseY - h * 0.25)}" fill="none" stroke="#fff6cf" stroke-width="${f(w * 0.17)}" stroke-linecap="round" opacity="${back ? 0.35 : 0.8}"/>
    <path d="${outline}" fill="none" stroke="${FRY.line}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>
  </g>`;
}

const layers = {};
/** The fries in the boat (back or front row). Drawn once, then reused. */
function friesLayer(back) {
  const key = back ? 'back' : 'front';
  if (layers[key]) return layers[key];
  const rng = makeRng(`stack-${key}`);
  const count = back ? 15 : 14;
  // Outer fries first, so the middle of the heap sits in front.
  const order = Array.from({ length: count }, (_, i) => i).sort(
    (a, b) => Math.abs(b - (count - 1) / 2) - Math.abs(a - (count - 1) / 2),
  );
  layers[key] = order
    .map((i) => {
      const t = i / (count - 1);
      const x = 76 + t * 164 + rng.range(-5, 5);
      const lean = (t - 0.5) * (back ? 34 : 48) + rng.range(-9, 9);
      // Domed pile: taller in the middle so toppings heap on top.
      const dome = 1 - (2 * t - 1) ** 2;
      const h = back ? 62 + dome * 36 + rng.range(-9, 9) : 46 + dome * 26 + rng.range(-7, 7);
      return fryStick(rng, x, back ? 152 : 162, rng.range(12, 15.5), h, lean, back);
    })
    .join('');
  return layers[key];
}

/** The back wall of the boat, with a sheet of checked deli paper tucked in behind the fries. */
function boatBack() {
  const paper =
    'M42 146L28 108L56 92L70 104L88 72L118 88L160 60L202 88L232 72L250 104L266 92L292 108L278 146L250 170H70Z';
  const checks = Array.from({ length: 15 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) =>
      (i + j) % 2 ? '' : `<rect x="${22 + i * 18.5}" y="${58 + j * 18.5}" width="18.5" height="18.5"/>`,
    ).join(''),
  ).join('');
  return `<clipPath id="deliPaper"><path d="${paper}"/></clipPath>
    <path d="${paper}" fill="#fff6e6"/>
    <g clip-path="url(#deliPaper)"><g fill="#e8503c" opacity=".78" transform="rotate(-8 160 130)">${checks}</g><path d="M40 176V128Q160 96 280 128V176Z" fill="#6d2214" opacity=".38"/></g>
    <path d="${paper}" fill="none" stroke="#a8503a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M56 148Q160 130 264 148L250 170H70Z" fill="url(#boatIn)" stroke="#5a0f14" stroke-width="2.4" stroke-linejoin="round"/>`;
}

/** The front of the fry boat: striped card with a folded lip, lit from the upper left. */
function boatFront() {
  const wall = 'M52 150Q160 166 268 150L234 246Q160 255 86 246Z';
  const stripes = Array.from({ length: 9 }, (_, i) => {
    const x1 = 56 + i * 23.5;
    const x2 = 88 + i * 16.3;
    return `<path d="M${f(x1)} 148L${f(x1 + 11.75)} 148L${f(x2 + 8.15)} 256L${f(x2)} 256Z"/>`;
  }).join('');
  return `<clipPath id="boatWall"><path d="${wall}"/></clipPath>
    <path d="${wall}" fill="url(#boatRed)"/>
    <g clip-path="url(#boatWall)"><g fill="#fff5e4">${stripes}</g>
      <rect x="50" y="148" width="222" height="110" fill="url(#boatShade)"/><rect x="50" y="148" width="222" height="110" fill="url(#boatDown)"/>
      <path d="M97 160L118 250M223 160L202 250" stroke="#4a0d1c" stroke-width="1.4" opacity=".22"/>
      <path d="M98.6 160L119.6 250M221.4 160L200.4 250" stroke="#fff" stroke-width="1.2" opacity=".3"/>
      <path d="M86 243Q160 252 234 243" fill="none" stroke="#fff" stroke-width="1.6" opacity=".28"/></g>
    <path d="${wall}" fill="none" stroke="#6d1016" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M52 150Q160 166 268 150" fill="none" stroke="#6d1016" stroke-width="6.4" stroke-linecap="round"/>
    <path d="M52 149.6Q160 165.6 268 149.6" fill="none" stroke="#fff7ea" stroke-width="3.6" stroke-linecap="round"/>`;
}

// Object placement
function objectLayer(card, slotIndex, anchor) {
  const art = cardArtInner(card);
  const place = (x, y, s, rot = 0) =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s}) translate(-50 -50)">${art}</g>`;
  switch (anchor) {
    case 'top': {
      const stacks = [
        [160, 40, 1.05, -4],
        [160, 14, 0.85, 6],
        [160, -8, 0.7, -8],
      ];
      const [x, y, s, r] = stacks[Math.min(slotIndex, 2)];
      return place(x, y, s, r);
    }
    case 'face': {
      const pos = {
        sunglasses: [160, 186, 0.9],
        googlyeyes: [160, 184, 0.75],
        mustache: [160, 214, 0.8],
        clownnose: [160, 202, 0.38],
        monocle: [182, 188, 0.6],
      }[card.id] || [160, 196, 0.6];
      return place(pos[0], pos[1], pos[2]);
    }
    case 'front': {
      if (card.id === 'lei') return place(160, 176, 1.25);
      return place(160, 232, 0.6);
    }
    case 'stick': {
      const xs = [
        [106, 30, -16],
        [214, 30, 16],
        [160, 18, 0],
        [130, 24, -6],
        [190, 24, 6],
      ];
      const [x, y, r] = xs[slotIndex % xs.length];
      return place(x, y, 0.62, r);
    }
    case 'side':
    default: {
      const sides = [
        [40, 214, 0.72, -8],
        [282, 214, 0.72, 8],
        [26, 150, 0.6, -12],
        [296, 150, 0.6, 12],
        [160, 262, 0.5, 0],
      ];
      const [x, y, s, r] = sides[slotIndex % sides.length];
      return place(x, y, s, r);
    }
  }
}

const drawnTops = new Map();
/** A topping's drawing on the pile. Drawn once per card, then reused. */
function toppingArt(card) {
  if (!drawnTops.has(card.id)) {
    const fn = TOP[card.top.t] || TOP.diced;
    drawnTops.set(card.id, finish(fn(card.top, makeRng(`top-${card.id}`), card)));
  }
  return drawnTops.get(card.id);
}

let filterSeq = 0;
/**
 * Render the full fry boat with the given card ids layered on, in order.
 * @param {string[]} ids
 * @param {{fresh?: string, cls?: string, idPrefix?: string}} opts
 */
export function renderBoat(ids, opts = {}) {
  const cards = ids.map((id) => CARDS[id]).filter(Boolean);
  const ingredients = cards.filter((c) => c.kind !== 'object');
  const objects = cards.filter((c) => c.kind === 'object');

  const BIG = new Set(['egg', 'scoop', 'item']);
  const layer = (sauce) =>
    ingredients
      .filter((c) => SAUCE_TYPES.has(c.top.t) === sauce)
      .sort((a, b) => BIG.has(a.top.t) - BIG.has(b.top.t))
      .map((card) => `<g class="topping${opts.fresh === card.id ? ' fresh' : ''}">${toppingArt(card)}</g>`)
      .join('');
  const fid = `ds${++filterSeq}`;
  const shadowDef = `<filter id="${fid}" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#5a2408" flood-opacity=".6"/></filter>`;
  const toppingSvg = ingredients.length
    ? `<defs>${shadowDef}</defs><g filter="url(#${fid})">${layer(true)}</g><g filter="url(#${fid})">${layer(false)}</g>`
    : '';

  const counts = {};
  const behind = [];
  const front = [];
  for (const o of objects) {
    const anchor = o.anchor;
    const idx = counts[anchor] || 0;
    counts[anchor] = idx + 1;
    const g = `<g class="topping obj${opts.fresh === o.id ? ' fresh' : ''}">${objectLayer(o, idx, anchor)}</g>`;
    (anchor === 'stick' ? behind : front).push(g);
  }

  const steam = ids.length
    ? `<g class="steam" opacity=".55">
      <path d="M120 40 q-8 -12 0 -22 t0 -22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M160 26 q-8 -12 0 -22 t0 -22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M200 40 q8 -12 0 -22 t0 -22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`
    : '';

  return `<svg class="boat ${opts.cls || ''}" viewBox="0 -40 320 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fry boat">
    ${BOAT_DEFS}<ellipse class="ground" cx="164" cy="250" rx="118" ry="15" fill="url(#boatGround)"/>
    ${steam}
    ${boatBack()}
    ${behind.join('')}
    ${friesLayer(true)}
    ${friesLayer(false)}
    ${toppingSvg}
    ${boatFront()}
    ${front.join('')}
  </svg>`;
}

/** The shape of a boat of fries, for recipes that haven't been found yet. */
export const boatSilhouette = () =>
  '<svg class="boat-shadow" viewBox="0 0 320 280" aria-hidden="true"><path d="M52 150L60 104L84 96L92 74L112 82L122 56L142 66L156 40L176 62L196 52L206 78L228 74L236 98L260 106L268 150L234 246Q160 254 86 246Z"/></svg>';

export { TOPPING_TYPES };
