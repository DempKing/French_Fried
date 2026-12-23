// Painted landscapes for each World, drawn in an 800x450 scene. Used for the world banner and as the
// battle backdrop. Each one is built back to front: sky, hazy distance, landmarks, then the ground the
// fighters stand on (from about y 330 down).

import { makeRng } from '../game/rng.js';
import { cel, circle, ellipse, f, mix, rrect, shade, smoothClosed, smoothOpen } from './paint.js';

const stops = (list) =>
  list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const lin = (id, list, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
const rad = (id, list, at = '') => `<radialGradient id="${id}" ${at}>${stops(list)}</radialGradient>`;
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

/** A soft pool of light. */
const glow = (id, x, y, r, color, a = 0.9, ry = r) =>
  `<defs>${rad(id, [
    [0, color, a],
    [0.4, color, a * 0.4],
    [1, color, 0],
  ])}</defs><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${id})"/>`;

const skyFill = (id, list) =>
  `<defs>${lin(id, list)}</defs><rect width="800" height="450" fill="url(#${id})"/>`;

/** Fluffy balls lit from the top left: clouds, candy floss, foam. */
function puffs(list, color, deep = mix(shade(color, -0.22), '#7a4a9a', 0.25)) {
  const id = `pf-${color.slice(1)}-${deep.slice(1)}`;
  return `<defs>${rad(
    id,
    [
      [0, mix(color, '#ffffff', 0.7)],
      [0.45, color],
      [1, deep],
    ],
    'cx=".36" cy=".26" r=".82"',
  )}</defs>${list.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id})"/>`).join('')}`;
}
const CLOUD = [
  [-46, 6, 17],
  [48, 7, 16],
  [-24, -7, 24],
  [27, -5, 22],
  [2, -15, 27],
  [-34, 9, 14],
  [-8, 8, 18],
  [20, 9, 17],
];
const cloud = (x, y, s, color, deep, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s} ${f(s * 0.82)})" opacity="${o}">${puffs(CLOUD, color, deep)}</g>`;

/** A lit bulb. */
const bulb = (x, y, r = 2, c = '#ffe9a0') =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.6)}" fill="${c}" opacity=".28"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fffbe6"/>`;

/** A ferris wheel strung with bulbs. */
function ferrisWheel(cx, cy, r, frame, colors, n = 12) {
  const at = (i, k = 1) => [
    cx + Math.cos((i / n) * Math.PI * 2) * r * k,
    cy + Math.sin((i / n) * Math.PI * 2) * r * k,
  ];
  const dark = shade(frame, -0.45);
  const leg = (dx) =>
    `<path d="M${cx} ${cy}L${f(cx + dx)} ${f(cy + r * 1.5)}" stroke="${dark}" stroke-width="7"/><path d="M${cx - 1} ${cy}L${f(cx + dx - 1)} ${f(cy + r * 1.5)}" stroke="${frame}" stroke-width="4"/>`;
  return `<g stroke-linecap="round" fill="none">${leg(-r * 0.6)}${leg(r * 0.6)}
    ${times(n, (i) => `<path d="M${cx} ${cy}L${at(i).map(f).join(' ')}" stroke="${mix(frame, '#ffffff', 0.25)}" stroke-width="1.6"/>`)}
    <circle cx="${cx}" cy="${cy}" r="${r}" stroke="${dark}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${r}" stroke="${frame}" stroke-width="3.4"/>
    <circle cx="${cx}" cy="${cy}" r="${f(r * 0.72)}" stroke="${frame}" stroke-width="2"/></g>
    ${times(n * 3, (i) => bulb(cx + Math.cos((i / n / 3) * Math.PI * 2) * r, cy + Math.sin((i / n / 3) * Math.PI * 2) * r, 1.3))}
    ${times(n, (i) => {
      const [x, y] = at(i);
      return (
        cel(
          `M${f(x - 9)} ${f(y + 5)}H${f(x + 9)}L${f(x + 7)} ${f(y + 16)}H${f(x - 7)}Z`,
          colors[i % colors.length],
          { depth: 2, sw: 1.4 },
        ) +
        cel(
          `M${f(x - 10)} ${f(y + 1)}Q${f(x)} ${f(y - 9)} ${f(x + 10)} ${f(y + 1)}Z`,
          shade(colors[i % colors.length], -0.15),
          { depth: 1.5, sw: 1.4 },
        )
      );
    })}
    ${cel(circle(cx, cy, r * 0.13), '#ffd257', { depth: 3, sw: 1.8 })}`;
}

/** Striped cloth stretched over a stall, with a scalloped edge. */
function stallAwning(w, h, color) {
  const n = 7;
  const c = (w * 2) / n;
  return times(n, (i) => {
    const x = -w + i * c;
    const t = (v) => v * 0.8;
    return cel(
      `M${f(t(x))} ${-h}H${f(t(x + c))}L${f(x + c)} -6A${f(c / 2)} 7 0 0 1 ${f(x)} -6Z`,
      i % 2 ? '#fff1d6' : color,
      { depth: 3, sw: 1.4 },
    );
  });
}

/** Zigzag sauce along a sausage from x -w to w. */
const zigzag = (w, y, color, sw) => {
  const pts = Array.from({ length: 13 }, (_, i) => [-w + (i * w) / 6, y + (i % 2 ? 3.4 : -3.4)]);
  const d = smoothOpen(pts);
  return `<path d="${d}" fill="none" stroke="${shade(color, -0.45)}" stroke-width="${sw + 1.8}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${f(sw * 0.25)}" stroke-linecap="round" opacity=".7" transform="translate(-.4 -.8)"/>`;
};
const hotdogSign = (y) => `<g transform="translate(0 ${y}) rotate(-4)">
    ${cel(rrect(-52, -15, 104, 28, 14), '#e8a852', { depth: 5, sw: 2 })}
    ${cel(rrect(-62, -10, 124, 17, 8.5), '#c4472c', { depth: 4, sw: 2, hl: [-34, -6, 12, 2, 0] })}
    ${cel(`M-52 0Q0 7 52 0V4Q52 15 38 15H-38Q-52 15 -52 4Z`, '#f3bd6c', { depth: 3, sw: 1.8 })}
    ${zigzag(46, -4, '#ffd02e', 3.4)}</g>`;

// Hotdog World: a seaside boardwalk at sunset
function hotdogScene(id) {
  const rng = makeRng('scene-hotdog');
  const stand = (x, y, s, color) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="54" rx="76" ry="8" fill="#3a1026" opacity=".45"/>
    ${cel(rrect(-58, -8, 116, 60, 3), '#8a3b2a', { depth: 6, sw: 2 })}
    <rect x="-49" y="-6" width="98" height="28" fill="url(#${id}w)"/>
    ${[-30, 0, 30].map((dx, i) => `<g transform="translate(${dx} 19) scale(${i === 1 ? 1 : 0.86})">${cel('M-6 0L-5 -13Q-4 -16 0 -16Q4 -16 5 -13L6 0Z', ['#d8301f', '#ffc62e', '#5da33a'][i], { depth: 2, sw: 1.2 })}<path d="M-1.6 -16L0 -22L1.6 -16Z" fill="#fff1d6"/></g>`).join('')}
    ${cel(rrect(-66, 19, 132, 8, 3), '#d99a56', { depth: 2.4, sw: 1.6 })}
    ${times(9, (i) => `<path d="M${-46 + i * 11.5} 29V50" stroke="#4a1420" stroke-width="1.6" opacity=".5"/>`)}
    ${stallAwning(74, 42, color)}
    ${hotdogSign(-60)}${times(9, (i) => bulb(-64 + i * 16, -44 + Math.abs(4 - i) * 0.4, 1.4))}</g>`;
  const bottle = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="4" cy="72" rx="30" ry="6" fill="#3a1026" opacity=".4"/>
    ${cel('M-3 -58L0 -76L3 -58Z', '#fff1d6', { depth: 1, sw: 1.4 })}${cel('M-12 -40L-6 -60H6L12 -40Z', shade(c, -0.12), { depth: 2.5, sw: 1.6 })}
    ${cel('M-23 -18Q-23 -38 -13 -41H13Q23 -38 23 -18L20 66Q19 72 12 72H-12Q-19 72 -20 66Z', c, { depth: 8, sw: 2, hl: [-12, -14, 3, 16, 4] })}
    ${cel(ellipse(0, 20, 15, 17), '#fff1d6', { depth: 3, sw: 1.4 })}<path d="M0 8q10 13 0 21q-10 -8 0 -21Z" fill="${c}"/></g>`;
  const wire = (x1, x2, y, sag) => {
    const at = (t) => [x1 + (x2 - x1) * t, y + sag * 4 * t * (1 - t)];
    return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}" fill="none" stroke="#4a1a34" stroke-width="1.6"/>${times(13, (i) => bulb(...at((i + 0.5) / 13), 2))}`;
  };
  return `${skyFill(`${id}s`, [
    [0, '#5b2a72'],
    [0.24, '#c4487a'],
    [0.44, '#ff8455'],
    [0.6, '#ffd07a'],
  ])}<defs>${lin(`${id}w`, [
    [0, '#ffd46a'],
    [1, '#fff3c0'],
  ])}${lin(`${id}e`, [
    [0, '#ffb870'],
    [0.3, '#c0607e'],
    [1, '#4a2f72'],
  ])}${lin(`${id}b`, [
    [0, '#c07a4c'],
    [0.35, '#94502f'],
    [1, '#4a1f26'],
  ])}</defs>
    ${glow(`${id}g`, 400, 246, 380, '#ffe58c', 0.95, 260)}
    ${times(9, (i) => `<path d="M400 246L${-200 + i * 150} -120H${-140 + i * 150}Z" fill="#fff0b0" opacity=".07"/>`)}
    ${cloud(150, 92, 1.25, '#ffb27a', '#a8447a', 0.95)}${cloud(238, 116, 0.6, '#ffc48a', '#c4587a', 0.9)}${cloud(640, 66, 1.45, '#ff9f78', '#8a3a78', 0.95)}${cloud(540, 128, 0.5, '#ffd59a', '#d9707a', 0.8)}
    <circle cx="400" cy="246" r="56" fill="#fff6cc"/>
    <path d="M0 250V214Q30 176 62 214T126 222Q150 190 176 226L214 238L300 250ZM800 250V206Q764 160 730 210T660 224Q640 200 612 236L540 250Z" fill="#a84c7c" opacity=".7"/>
    <path d="M0 250Q46 150 92 236M22 250Q60 196 98 250M708 250Q752 140 800 226" fill="none" stroke="#8a3a72" stroke-width="3" opacity=".8"/>
    <rect y="248" width="800" height="90" fill="url(#${id}e)"/>
    ${times(46, (i) => {
      const y = 251 + i * 1.6;
      const w = rng.range(6, 26 + i * 1.6);
      return `<rect x="${f(400 + rng.range(-1, 1) * (14 + i * 2.6) - w / 2)}" y="${f(y)}" width="${f(w)}" height="1.7" rx=".8" fill="#fff0b4" opacity="${f(rng.range(0.4, 0.95))}"/>`;
    })}
    ${times(26, () => `<rect x="${f(rng.range(0, 780))}" y="${f(rng.range(256, 322))}" width="${f(rng.range(14, 50))}" height="1.6" rx=".8" fill="#ffc9a0" opacity=".3"/>`)}
    ${ferrisWheel(556, 186, 84, '#d8455a', ['#e2321f', '#ffc62e', '#4fae62', '#4a8fe0'])}
    ${bottle(232, 262, 0.98, '#dc2c1e')}${bottle(286, 280, 0.72, '#ffbf24')}
    <path d="M0 330H800V450H0Z" fill="url(#${id}b)"/>
    ${times(33, (i) => {
      const x = -1200 + i * 100;
      return `<path d="M${f(400 + (x - 0) * 0.42)} 330L${f(400 + x * 1.25)} 450" stroke="#3a1420" stroke-width="2.4" opacity=".55"/><path d="M${f(402 + x * 0.42)} 330L${f(404 + x * 1.25)} 450" stroke="#ffcf94" stroke-width="1.2" opacity=".28"/>`;
    })}
    ${times(40, () => {
      const x = rng.range(0, 800);
      const y = rng.range(338, 446);
      return `<path d="M${f(x)} ${f(y)}l${f((x - 400) * 0.03)} ${f(rng.range(3, 8))}" stroke="#3a1420" stroke-width="1.4" opacity=".4"/>`;
    })}
    ${glow(`${id}f`, 400, 340, 300, '#ffd98a', 0.6, 70)}
    <path d="M0 300H800M0 314H800" stroke="#5a2430" stroke-width="5"/><path d="M0 298.500H800M0 312.500H800" stroke="#ffb87a" stroke-width="1.6"/>
    ${times(12, (i) => cel(rrect(i * 72 - 2, 291, 10, 44, 2), '#8c4a34', { depth: 2, sw: 1.4 }))}
    ${stand(104, 292, 1.12, '#dc2c1e')}${stand(706, 296, 1.18, '#e2571f')}
    ${wire(-20, 270, 116, 26)}${wire(270, 530, 92, 24)}${wire(530, 830, 104, 28)}`;
}

/** A sesame bun dome sitting on y, as a path. */
const dome = (cx, y, rx, h) =>
  `M${f(cx - rx)} ${f(y)}C${f(cx - rx * 1.04)} ${f(y - h * 0.78)} ${f(cx - rx * 0.6)} ${f(y - h)} ${f(cx)} ${f(y - h)}C${f(cx + rx * 0.6)} ${f(y - h)} ${f(cx + rx * 1.04)} ${f(y - h * 0.78)} ${f(cx + rx)} ${f(y)}Z`;
/** Sesame seeds scattered over a dome. */
function seeds(rng, cx, y, rx, h, n, s = 1) {
  return times(n, (i) => {
    const t = ((i + 0.5) / n) * 1.7 - 0.85;
    const x = cx + t * rx;
    const top = h * Math.sqrt(1 - t * t);
    const sy = y - top * rng.range(0.4, 0.9);
    const r = t * 60 + rng.range(-25, 25);
    return `<g transform="translate(${f(x)} ${f(sy)}) rotate(${f(r)}) scale(${s})"><ellipse cx="1" cy="1.6" rx="6" ry="3.4" fill="#6d3210" opacity=".5"/><ellipse rx="5.6" ry="3" fill="#fff0c8"/><ellipse cx="-1.2" cy="-.9" rx="3" ry="1.1" fill="#fff"/></g>`;
  });
}
/** A ruffled band, such as lettuce, from x1 to x2 hanging below y. */
function ruffle(x1, x2, y, h, waves, rng) {
  const top = [];
  const low = [];
  for (let i = 0; i <= waves * 2; i++) {
    const x = x1 + ((x2 - x1) * i) / (waves * 2);
    top.push([x, y - (i % 2) * 2]);
    low.unshift([x, y + (i % 2 ? h * rng.range(0.85, 1.15) : h * 0.4)]);
  }
  return smoothClosed([...top, ...low]);
}

// Burger World: rolling bun hills under a burger mountain, with a cheese river
function burgerScene(id) {
  const rng = makeRng('scene-burger');
  const far = (x, y, s, o) =>
    `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="${dome(0, -22, 60, 52)}" fill="#c99a8c"/><rect x="-66" y="-24" width="132" height="8" rx="4" fill="#9bb98c"/><rect x="-64" y="-17" width="128" height="12" rx="6" fill="#9a7484"/><path d="M-60 -6H60V8H-60Z" fill="#c99a8c"/></g>`;
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="6" cy="1" rx="34" ry="6" fill="#143a1c" opacity=".45"/>
    ${[
      [-15, -92, -9],
      [15, -88, 10],
      [-6, -106, -3],
      [7, -100, 4],
      [-20, -70, -15],
      [21, -72, 15],
      [0, -82, 0],
    ]
      .map(
        ([dx, top, r]) =>
          `<g transform="rotate(${r} ${dx} -40)">${cel(rrect(dx - 5, top, 10, -30 - top, 2), '#ffc548', { depth: 3, sw: 1.5 })}</g>`,
      )
      .join('')}
    ${cel('M-27 -48Q0 -40 27 -48L21 0Q0 4 -21 0Z', '#e2321f', { depth: 5, sw: 1.8 })}
    <path d="M-15 -44L-12 1M0 -43V2M15 -44L12 1" stroke="#fff1d6" stroke-width="4.6"/></g>`;
  const B = 556;
  const base = 322;
  const drip = `M${B - 154} ${base - 74}H${B + 154}Q${B + 160} ${base - 60} ${B + 128} ${base - 58}Q${B + 122} ${base - 30} ${B + 112} ${base - 34}Q${B + 104} ${base - 56} ${B + 70} ${base - 58}Q${B + 50} ${base - 56} ${B + 44} ${base - 18}Q${B + 36} ${base + 2} ${B + 20} ${base + 8}H${B - 26}Q${B - 24} ${base - 40} ${B - 48} ${base - 56}Q${B - 80} ${base - 60} ${B - 88} ${base - 42}Q${B - 96} ${base - 24} ${B - 104} ${base - 42}Q${B - 110} ${base - 60} ${B - 140} ${base - 60}Q${B - 160} ${base - 62} ${B - 154} ${base - 74}Z`;
  const river = `M${B - 28} 318Q${B - 20} 344 470 352Q376 364 420 392Q470 414 380 450H560Q610 420 520 390Q470 370 560 356Q600 348 ${B + 24} 318Z`;
  return `${skyFill(`${id}s`, [
    [0, '#2f8fd0'],
    [0.4, '#8fd3ea'],
    [0.66, '#fff0c0'],
  ])}<defs>${lin(`${id}m`, [
    [0, '#7cc04a'],
    [0.4, '#4a9238'],
    [1, '#1d4c26'],
  ])}${lin(`${id}r`, [
    [0, '#ffd84a'],
    [1, '#f09a1a'],
  ])}</defs>
    ${glow(`${id}g`, 210, 120, 330, '#fff4c0', 0.95)}<circle cx="210" cy="120" r="34" fill="#fffbe4"/>
    ${cloud(90, 78, 1.1, '#fff6ea', '#a4c0dc')}${cloud(356, 58, 1.35, '#fffaf0', '#9cc2e0')}${cloud(748, 74, 1, '#fff6ea', '#a4c0dc')}${cloud(300, 150, 0.5, '#fffaf0', '#b4d0e0', 0.9)}
    ${far(330, 268, 1.05, 0.75)}${far(756, 262, 1.25, 0.75)}${far(30, 262, 1.1, 0.7)}${far(432, 276, 0.62, 0.6)}
    <path d="M0 270Q200 240 400 268T800 258V340H0Z" fill="#a9cf8c" opacity=".9"/>
    ${cel(dome(300, 322, 96, 58), '#dd9238', { depth: 12, sw: 2 })}${seeds(rng, 300, 322, 90, 54, 9, 0.75)}
    ${cel(dome(132, 330, 150, 112), '#e8a146', { depth: 18, sw: 2.2, hl: [66, 248, 24, 7, -32] })}${seeds(rng, 132, 330, 142, 106, 13)}
    <ellipse cx="${B}" cy="${base + 4}" rx="176" ry="16" fill="#143a1c" opacity=".5"/>
    ${cel(rrect(B - 144, base - 30, 288, 36, 16), '#dd9238', { depth: 8, sw: 2.2 })}
    ${cel(rrect(B - 158, base - 62, 316, 38, 18), '#6b3320', { depth: 9, sw: 2.2 })}
    ${times(34, () => `<ellipse cx="${f(B + rng.range(-148, 148))}" cy="${f(base - rng.range(30, 54))}" rx="${f(rng.range(2, 6))}" ry="1.6" fill="${rng.chance(0.5) ? '#3e170f' : '#a05a34'}" opacity=".8"/>`)}
    ${cel(drip, '#ffc531', { depth: 5, sw: 2 })}
    ${cel(rrect(B - 150, base - 88, 300, 16, 8), '#e0402c', { depth: 4, sw: 1.8 })}
    ${cel(ruffle(B - 168, B + 168, base - 96, 20, 12, rng), '#6cbf3e', { depth: 5, sw: 2 })}
    ${cel(dome(B, base - 94, 152, 140), '#eaa040', { depth: 24, sw: 2.4, hl: [B - 78, base - 186, 30, 9, -36] })}
    ${seeds(rng, B, base - 94, 146, 134, 17, 1.1)}
    ${cel(`M${B - 2.5} ${base - 230}H${B + 2.5}L${B + 2} ${base - 278}H${B - 2}Z`, '#f0d3a0', { depth: 1, sw: 1.4 })}${cel(`M${B + 2} ${base - 277}Q${B + 20} ${base - 283} ${B + 44} ${base - 270}Q${B + 24} ${base - 262} ${B + 2} ${base - 254}Z`, '#e2321f', { depth: 3, sw: 1.6 })}
    <path d="M0 326Q160 306 330 324T620 322T800 316V450H0Z" fill="url(#${id}m)"/>
    ${times(70, () => {
      const x = rng.range(0, 800);
      const y = rng.range(334, 446);
      return `<path d="M${f(x)} ${f(y)}q4 -${f(4 + (y - 320) * 0.05)} 8 0q4 -${f(4 + (y - 320) * 0.05)} 8 0" fill="none" stroke="${rng.chance(0.5) ? '#a9e06c' : '#1c5226'}" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
    })}
    <path d="${river}" fill="#8a4a0c" transform="translate(0 4)" opacity=".7"/><path d="${river}" fill="url(#${id}r)"/>
    <path d="M${B - 8} 326Q${B - 10} 346 500 356Q414 368 450 392Q500 416 440 446" fill="none" stroke="#fff3b4" stroke-width="5" stroke-linecap="round" opacity=".75"/>
    ${tree(56, 352, 1.05)}${tree(286, 344, 0.62)}${tree(744, 356, 1.2)}${tree(690, 342, 0.7)}${tree(112, 340, 0.6)}
    ${cel(ruffle(-30, 190, 428, 60, 6, rng), '#3f8a34', { depth: 6, sw: 2 })}${cel(ruffle(630, 830, 426, 60, 6, rng), '#3f8a34', { depth: 6, sw: 2 })}`;
}

// Soda World: a fizzing cola lake with giant glasses, ice floes and soda geysers
function sodaScene(id) {
  const rng = makeRng('scene-soda');
  let n = 0;
  const fizz = (x1, x2, y1, y2, k, r = 3) =>
    times(k, () => {
      const [x, y, s] = [rng.range(x1, x2), rng.range(y1, y2), rng.range(r * 0.4, r)];
      return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="#fff" opacity=".3"/><circle cx="${f(x - s * 0.3)}" cy="${f(y - s * 0.35)}" r="${f(s * 0.4)}" fill="#fff" opacity=".95"/>`;
    });
  const ice = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M-20 -10L0 -19L20 -10L0 0Z" fill="#f6fdff"/><path d="M-20 -10L0 0V21L-20 10Z" fill="#a4ddf5"/><path d="M20 -10L0 0V21L20 10Z" fill="#6cb8e2"/>
    <path d="M-20 -10L0 -19L20 -10V10L0 21L-20 10ZM-20 -10L0 0L20 -10M0 0V21" fill="none" stroke="#2f7fb4" stroke-width="1.6" stroke-linejoin="round"/><path d="M-15 -4V5M-11 -2V2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const glass = (x, y, s, drink, straw, extra = '') => {
    const g = `${id}d${n++}`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><defs>${lin(
      g,
      [
        [0, mix(drink, '#ffffff', 0.35)],
        [0.5, drink],
        [1, shade(drink, -0.45)],
      ],
      0.3,
      1,
    )}</defs>
      <ellipse cx="0" cy="4" rx="62" ry="10" fill="#0c2c4a" opacity=".35"/>
      ${cel('M14 -20L40 -206H52L28 -20Z', '#fff4ea', { depth: 2.5, sw: 1.6 })}${times(8, (i) => `<path d="M${f(18 + i * 3)} ${f(-44 - i * 21)}l12 -9l1.3 -9l-12 9Z" fill="${straw}"/>`)}
      <path d="M-55 -150H55L43 2Q0 12 -43 2Z" fill="#e6f8ff" opacity=".35"/>
      <path d="M-51 -124Q0 -114 51 -124L41 -2Q0 7 -41 -2Z" fill="url(#${g})" opacity=".94"/>
      <ellipse cx="0" cy="-124" rx="51" ry="8" fill="${mix(drink, '#ffffff', 0.5)}"/>
      ${ice(-22, -122, 0.72, -12)}${ice(12, -118, 0.8, 10)}${ice(-6, -92, 0.6, 24)}
      ${fizz(-34, 34, -104, -10, 24, 3.4)}
      <path d="M-46 -138L-36 -10" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/><path d="M44 -136L37 -44" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
      <path d="M-55 -150L-43 2Q0 12 43 2L55 -150" fill="none" stroke="#2c6f9e" stroke-width="2.2"/><ellipse cx="0" cy="-150" rx="55" ry="8.5" fill="#fff" fill-opacity=".25" stroke="#2c6f9e" stroke-width="2.2"/><path d="M-50 -148Q-30 -142 -8 -142" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>${extra}</g>`;
  };
  const slice = (x, y, r, peel, flesh) => `<g transform="translate(${x} ${y}) rotate(14)">
      ${cel(circle(0, 0, r), peel, { depth: 4, sw: 1.8 })}<circle r="${f(r * 0.84)}" fill="#fffbe0"/>${times(8, (i) => `<path d="M0 ${f(-r * 0.1)}L${f(-r * 0.24)} ${f(-r * 0.68)}Q0 ${f(-r * 0.86)} ${f(r * 0.24)} ${f(-r * 0.68)}Z" fill="${flesh}" transform="rotate(${i * 45})"/>`)}</g>`;
  const geyser = (x, y, h, c) => {
    const t = y - h;
    const g = `${id}y${n++}`;
    const arc = (dx, k) =>
      `<path d="M${x} ${y - 6}Q${f(x + dx * 0.1)} ${f(t - k)} ${f(x + dx * 0.55)} ${f(t + 4)}T${x + dx} ${f(t + 70 + k)}" fill="none" stroke="url(#${g})" stroke-width="${f(10 - Math.abs(dx) * 0.06)}" stroke-linecap="round"/>`;
    return `<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${t - 20}" x2="0" y2="${y}">${stops(
      [
        [0, '#ffffff', 0.95],
        [0.3, mix(c, '#ffffff', 0.45), 0.95],
        [1, c],
      ],
    )}</linearGradient></defs>
      ${arc(-74, 10)}${arc(74, 6)}${arc(-46, 32)}${arc(44, 36)}
      <path d="M${x - 19} ${y}Q${x - 7} ${y - h * 0.5} ${x - 8} ${t}Q${x} ${t - 22} ${x + 8} ${t}Q${x + 7} ${y - h * 0.5} ${x + 19} ${y}Z" fill="url(#${g})"/><path d="M${x - 5} ${y - 14}Q${x - 2} ${y - h * 0.5} ${x - 3} ${t + 4}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
      ${puffs(
        Array.from({ length: 13 }, () => [x + rng.range(-30, 30), t + rng.range(-16, 12), rng.range(5, 12)]),
        '#fff4e4',
        mix(c, '#ffffff', 0.35),
      )}
      ${fizz(x - 84, x + 84, t - 34, t + 90, 26, 3.6)}
      ${puffs(
        Array.from({ length: 9 }, (_, i) => [x - 34 + i * 8.5, y + rng.range(-3, 5), rng.range(7, 11)]),
        '#fff4e4',
        '#d8a878',
      )}`;
  };
  const farBottle = (x, s) =>
    `<path transform="translate(${x} 292) scale(${s})" d="M-18 0V-62Q-18 -84 -8 -96V-124H8V-96Q18 -84 18 -62V0Z"/>`;
  return `${skyFill(`${id}s`, [
    [0, '#1266b8'],
    [0.38, '#4fc0e4'],
    [0.66, '#e4fbf2'],
  ])}<defs>${lin(`${id}l`, [
    [0, '#c86a34'],
    [0.22, '#7c321a'],
    [1, '#2a0c12'],
  ])}</defs>
    ${glow(`${id}g`, 400, 90, 360, '#ffffff', 0.7)}
    ${slice(400, 92, 48, '#ffd23a', '#ffe76a')}
    ${cloud(120, 76, 1.15, '#f6fdff', '#8cc0e4')}${cloud(560, 70, 0.8, '#f6fdff', '#8cc0e4')}${cloud(716, 62, 1.1, '#f6fdff', '#7cb4dc')}
    <g fill="#5fb4cf" opacity=".75">${farBottle(40, 0.9)}${farBottle(196, 1.15)}${farBottle(232, 0.8)}${farBottle(330, 0.7)}${farBottle(498, 0.75)}${farBottle(606, 1.05)}${farBottle(780, 1.2)}</g><path d="M0 292Q100 262 220 284T460 282T800 276V316H0Z" fill="#8fd6dc" opacity=".9"/>
    ${geyser(286, 312, 150, '#a4501e')}${geyser(516, 310, 118, '#5cba3c')}
    ${glass(122, 318, 1.22, '#e2303a', '#e2321f')}${glass(652, 318, 1.34, '#8a4ae0', '#7b3fd0')}${glass(760, 322, 0.86, '#ff9420', '#ff7a1a', slice(-50, -152, 20, '#ff9a2a', '#ffb84a'))}${glass(208, 322, 0.66, '#4cb84a', '#2f9a4a', slice(-46, -152, 20, '#7ac43c', '#c4ea7a'))}
    <path d="M0 322Q200 312 400 322T800 318V450H0Z" fill="url(#${id}l)"/>
    ${times(30, () => {
      const y = rng.range(340, 444);
      const w = (y - 320) * rng.range(0.3, 1.1) + 14;
      return `<path d="M${f(rng.range(-20, 780))} ${f(y)}q${f(w / 2)} ${f(rng.range(-4, 4))} ${f(w)} 0" fill="none" stroke="#f0a060" stroke-width="${f(1 + (y - 330) * 0.016)}" stroke-linecap="round" opacity=".5"/>`;
    })}
    ${glow(`${id}k`, 400, 344, 260, '#ffd9a0', 0.55, 40)}
    ${puffs(
      Array.from({ length: 74 }, (_, i) => [
        i * 11,
        321 + Math.sin(i * 0.8) * 3 + rng.range(-2, 3),
        rng.range(7, 13),
      ]),
      '#fff0dc',
      '#d49a68',
    )}
    ${fizz(0, 800, 346, 446, 70, 5)}
    ${[
      [70, 392, 1.5, -4],
      [262, 362, 0.9, 6],
      [730, 398, 1.7, 5],
      [566, 366, 1, -5],
      [404, 430, 1.4, 3],
    ]
      .map(
        ([x, y, s, r]) =>
          `<ellipse cx="${x}" cy="${f(y + 12 * s)}" rx="${f(27 * s)}" ry="${f(7 * s)}" fill="#fff0dc" opacity=".45"/>${ice(x, y, s, r)}`,
      )
      .join('')}`;
}

// Cotton Candy World: a carnival on floating candy-floss clouds
function cottonScene(id) {
  const rng = makeRng('scene-cc');
  const PINK = ['#ff9fd0', '#c8559c'];
  const BLUE = ['#9fdcff', '#5a8ed0'];
  const LILAC = ['#d3b4ff', '#8a63c8'];
  const heap = (cx, cy, w, h, n, [c, d]) =>
    puffs(
      Array.from({ length: n }, (_, i) => {
        const t = rng.range(-1, 1);
        return [
          cx + t * w,
          cy - h * (1 - t * t) * (1 - i / n) + rng.range(-3, 3),
          rng.range(0.24, 0.42) * h + 6,
        ];
      }).sort((a, b) => a[1] - b[1]),
      c,
      d,
    );
  const floss = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="4" cy="2" rx="18" ry="4" fill="#7a3a8a" opacity=".35"/>
    ${cel('M-9 -58H9L3 2H-3Z', '#fff4e4', { depth: 2.5, sw: 1.6 })}${times(4, (i) => `<path d="M${f(-8 + i * 0.9)} ${-50 + i * 12}l${f(16 - i * 1.8)} -6" stroke="#ff7cc0" stroke-width="3"/>`)}
    ${puffs(
      [
        [-22, -70, 17],
        [22, -70, 17],
        [0, -64, 18],
        [-17, -92, 19],
        [18, -92, 19],
        [0, -84, 22],
        [-6, -112, 17],
        [9, -110, 14],
        [1, -126, 9],
      ],
      ...col,
    )}
    <path d="M-24 -74Q0 -58 26 -76M-22 -94Q2 -80 24 -96M-12 -114Q2 -106 14 -114" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></g>`;
  const isle = (x, y, s, col, extra) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="52" rx="60" ry="9" fill="#fff" opacity=".35"/>${extra}${heap(0, 26, 66, 26, 26, col)}</g>`;
  const tent = `<g transform="translate(604 238)">
    ${cel('M-74 10H74L68 84H-68Z', '#fff1f8', { depth: 6, sw: 2 })}${[-58, -28, 32, 62].map((x) => `<path d="M${x - 8} 10H${x + 8}L${f(x * 0.92 + 7)} 84H${f(x * 0.92 - 7)}Z" fill="#ff6fb4" opacity=".9"/>`).join('')}
    <path d="M-20 84Q-18 30 0 22Q18 30 20 84Z" fill="#8a2a78"/><path d="M-20 84Q-24 40 0 22Q-6 58 -10 84ZM20 84Q24 40 0 22Q6 58 10 84Z" fill="#ffd257"/>
    ${times(8, (i) => {
      const a = -92 + i * 23;
      return cel(
        `M0 -86Q${f(a * 0.28)} -30 ${a} 4A11.5 9 0 0 0 ${a + 23} 4Q${f((a + 23) * 0.28)} -30 0 -86Z`,
        i % 2 ? '#fff1f8' : '#ff6fb4',
        { depth: 4, sw: 1.5 },
      );
    })}
    ${times(9, (i) => bulb(-92 + i * 23, 5, 2))}
    ${cel(circle(0, -88, 5), '#ffd257', { depth: 1.5, sw: 1.4 })}<path d="M0 -92V-116" stroke="#8a2a78" stroke-width="2.6"/>${cel('M1 -116Q18 -122 34 -110Q18 -104 1 -101Z', '#7b5cf0', { depth: 2, sw: 1.4 })}</g>`;
  const rainbow = ['#ff6f9f', '#ffab6a', '#ffe67a', '#8fe8a8', '#7cc8ff', '#b793ff']
    .map(
      (c, i) =>
        `<circle cx="400" cy="330" r="${306 - i * 13}" fill="none" stroke="${c}" stroke-width="13.5"/>`,
    )
    .join('');
  return `${skyFill(`${id}s`, [
    [0, '#6a4cc4'],
    [0.32, '#c07ce0'],
    [0.6, '#ffb4d8'],
    [0.76, '#ffe9d0'],
  ])}
    ${glow(`${id}g`, 400, 300, 420, '#fff2c8', 0.9, 260)}
    ${times(44, () => {
      const [x, y, r] = [rng.range(0, 800), rng.range(4, 180), rng.range(0.8, 2)];
      return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff" opacity="${f(rng.range(0.5, 1))}"/>`;
    })}
    ${times(9, () => `<path transform="translate(${f(rng.range(30, 770))} ${f(rng.range(20, 170))}) scale(${f(rng.range(0.5, 1.1))})" d="M0 -9Q1 -1 9 0Q1 1 0 9Q-1 1 -9 0Q-1 -1 0 -9Z" fill="#fff"/>`)}
    <g opacity=".5">${rainbow}</g><g opacity=".28" stroke="#fff"><circle cx="400" cy="330" r="309" fill="none" stroke-width="3"/></g>
    ${cloud(66, 176, 1.1, '#ffc4e4', '#a470c8', 0.85)}${cloud(742, 190, 1.2, '#ffd0ea', '#a470c8', 0.85)}${cloud(400, 66, 0.75, '#ffd9ee', '#9a6ad0', 0.8)}
    ${isle(120, 92, 0.86, PINK, floss(-20, 20, 0.62, BLUE) + floss(18, 22, 0.5, LILAC))}
    ${isle(694, 82, 0.76, BLUE, floss(0, 20, 0.66, PINK))}
    ${heap(400, 330, 460, 40, 70, ['#ffd3ea', '#c88ad0'])}
    ${ferrisWheel(222, 214, 86, '#e865b0', ['#ff6fb4', '#6cc4ff', '#ffd257', '#a884ff'])}
    ${tent}
    ${heap(180, 350, 250, 40, 60, LILAC)}${heap(640, 352, 260, 40, 60, BLUE)}${heap(400, 356, 300, 30, 60, PINK)}
    <defs>${lin(`${id}p`, [
      [0, '#ffe6f4'],
      [0.4, '#f2a4d4'],
      [1, '#8a4aa8'],
    ])}</defs><path d="M0 356Q200 342 400 354T800 350V450H0Z" fill="url(#${id}p)"/>
    ${times(46, () => {
      const y = rng.range(362, 440);
      const w = (y - 330) * 0.7;
      return `<path d="M${f(rng.range(-20, 800))} ${f(y)}q${f(w / 2)} ${f(-w * 0.16)} ${f(w)} 0" fill="none" stroke="#fff" stroke-width="${f(1 + (y - 350) * 0.03)}" stroke-linecap="round" opacity=".38"/>`;
    })}
    ${floss(62, 384, 1.05, PINK)}${floss(330, 356, 0.52, BLUE)}${floss(484, 356, 0.46, LILAC)}${floss(744, 388, 1.15, BLUE)}
    ${heap(40, 462, 150, 34, 26, BLUE)}${heap(770, 464, 150, 34, 26, PINK)}`;
}

// Alien Planet: a crystal valley at night under a ringed giant
function alienScene(id) {
  const rng = makeRng('scene-alien');
  const MINT = '#3fe8b8';
  const ROSE = '#ff6fd8';
  /** A cut crystal: a lit face, a shaded face and a bright ridge. */
  const crystal = (x, y, h, c, lean = 0) => {
    const w = h * 0.17;
    const tip = `${f(x + lean)} ${f(y - h)}`;
    const cut = y - h * 0.76;
    const ridge = `${f(x + lean * 0.7 - w * 0.2)} ${f(cut + 5)}`;
    return `<path d="M${f(x - w)} ${y}L${f(x - w + lean * 0.7)} ${f(cut)}L${tip}L${ridge}L${f(x - w * 0.2)} ${y}Z" fill="${mix(c, '#ffffff', 0.45)}"/><path d="M${f(x - w * 0.2)} ${y}L${ridge}L${tip}L${f(x + w + lean * 0.7)} ${f(cut)}L${f(x + w)} ${y}Z" fill="${shade(c, -0.28)}"/>
      <path d="M${f(x + w * 0.4)} ${y}L${f(x + w * 0.4 + lean * 0.7)} ${f(cut + 3)}L${tip}L${f(x + w + lean * 0.7)} ${f(cut)}L${f(x + w)} ${y}Z" fill="${shade(c, -0.52)}" opacity=".7"/><path d="M${f(x - w * 0.2)} ${y}L${ridge}L${tip}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>`;
  };
  let n = 0;
  const cluster = (x, y, s, a, b) =>
    `${glow(`${id}c${n++}`, x, y - 40 * s, 120 * s, a, 0.55)}${crystal(x - 32 * s, y, 74 * s, b, -14 * s)}${crystal(x + 30 * s, y, 92 * s, b, 13 * s)}${crystal(x, y + 2, 150 * s, a, 2)}${crystal(x - 16 * s, y + 4, 58 * s, a, -8 * s)}${crystal(x + 16 * s, y + 5, 46 * s, b, 9 * s)}`;
  const hab = (x, y, r) => `<g transform="translate(${x} ${y})">
    ${glow(`${id}h${n++}`, 0, -r * 0.3, r * 1.9, '#ffe08a', 0.55)}
    ${times(5, (i) => {
      const w = r * 0.24;
      const h = r * [0.44, 0.66, 0.82, 0.58, 0.38][i];
      const bx = -r * 0.66 + i * r * 0.27;
      return `<rect x="${f(bx)}" y="${f(-h)}" width="${f(w)}" height="${f(h)}" rx="${f(w * 0.4)}" fill="#3a2478"/>${times(3, (j) => `<rect x="${f(bx + w * 0.28)}" y="${f(-h + 5 + j * r * 0.14)}" width="${f(w * 0.44)}" height="${f(r * 0.07)}" rx="1" fill="#ffe08a"/>`)}`;
    })}
    <path d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z" fill="#a4f0ff" fill-opacity=".22" stroke="#c4f6ff" stroke-width="2"/><path d="M${f(-r * 0.8)} ${f(-r * 0.24)}A${f(r * 0.84)} ${f(r * 0.84)} 0 0 1 ${f(-r * 0.24)} ${f(-r * 0.8)}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>
    ${cel(rrect(-r - 7, -3, 2 * r + 14, 11, 5), '#8f86c8', { depth: 3, sw: 1.6 })}${times(7, (i) => bulb(-r + (i * r) / 3, 3, 1.4, MINT))}</g>`;
  const shroom = (
    x,
    y,
    s,
    c,
  ) => `<g transform="translate(${x} ${y}) scale(${s})">${glow(`${id}m${n++}`, 0, -40, 60, c, 0.6)}
    ${cel('M-5 0Q-2 -20 -5 -38H5Q3 -20 6 0Z', '#d9c8ff', { depth: 2, sw: 1.4 })}${cel('M-28 -34Q-26 -62 0 -64Q26 -62 28 -34Q0 -26 -28 -34Z', c, { depth: 6, sw: 1.8, hl: [-10, -54, 6, 2.4] })}${[
      [-12, -42, 3.4],
      [6, -52, 4],
      [15, -41, 2.8],
    ]
      .map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" opacity=".85"/>`)
      .join('')}</g>`;
  const ridge = (y, h, step, c, o) => {
    let d = `M-20 450V${y}`;
    for (let x = -20; x < 830; x += step)
      d += `L${f(x + step * 0.4)} ${f(y - h * rng.range(0.4, 1))}L${f(x + step)} ${f(y - h * rng.range(0, 0.25))}`;
    return `<path d="${d}V450Z" fill="${c}" opacity="${o}"/>`;
  };
  const rings = (half) =>
    [
      [132, '#ffe9a8', 6],
      [120, '#ffb46a', 9],
      [106, '#ff8ab4', 6],
      [97, '#ffe9a8', 2.4],
    ]
      .map(
        ([r, c, w]) =>
          `<path d="M${-r} 0A${r} ${f(r * 0.2)} 0 0 ${half === 'back' ? 1 : 0} ${r} 0" fill="none" stroke="${c}" stroke-width="${w}" opacity=".9"/>`,
      )
      .join('');
  return `${skyFill(`${id}s`, [
    [0, '#0a0628'],
    [0.36, '#2c1670'],
    [0.62, '#8a3cb4'],
    [0.76, '#ff8ac4'],
  ])}
    ${glow(`${id}n1`, 220, 90, 260, '#2fb4d8', 0.45, 110)}${glow(`${id}n2`, 480, 140, 300, '#d848c0', 0.4, 120)}
    ${times(110, () => `<circle cx="${f(rng.range(0, 800))}" cy="${f(rng.range(0, 250))}" r="${f(rng.range(0.5, 1.8))}" fill="${rng.pick(['#fff', '#fff', '#bff4ff', '#ffd8f4'])}" opacity="${f(rng.range(0.4, 1))}"/>`)}
    <defs>${lin(`${id}a`, [
      [0, MINT, 0],
      [0.7, MINT, 0.5],
      [1, '#8affd8', 0],
    ])}${lin(`${id}v`, [
      [0, '#6a3cc0'],
      [0.4, '#3c2080'],
      [1, '#160a3c'],
    ])}</defs>
    ${[
      [60, 120, 0.7],
      [104, 70, 0.45],
    ]
      .map(
        ([y, h, o]) =>
          `<path d="M0 ${y}C140 ${y + 70} 220 ${y - 60} 380 ${y}S640 ${y + 60} 800 ${y - 40}V${y + h - 40}C660 ${y + h + 50} 520 ${y + h - 40} 380 ${y + h}S140 ${y + h + 70} 0 ${y + h}Z" fill="url(#${id}a)" opacity="${o}"/>`,
      )
      .join('')}
    ${glow(`${id}pg`, 622, 112, 170, '#ffb48a', 0.6)}
    <g transform="translate(622 112) rotate(-16)">${rings('back')}<clipPath id="${id}pc"><circle r="70"/></clipPath><g clip-path="url(#${id}pc)"><rect x="-70" y="-70" width="140" height="140" fill="#ff9a6a"/>${[
      [-52, 16, '#ffc48a'],
      [-28, 12, '#e8697a'],
      [-8, 20, '#ffb87a'],
      [20, 10, '#d8567a'],
      [36, 16, '#ffa06a'],
      [56, 14, '#c0487a'],
    ]
      .map(
        ([y, h, c]) =>
          `<path d="M-72 ${y}Q-36 ${y + 7} 0 ${y}T72 ${y}V${y + h}Q36 ${y + h + 6} 0 ${y + h}T-72 ${y + h}Z" fill="${c}"/>`,
      )
      .join('')}<ellipse cx="24" cy="14" rx="15" ry="7" fill="#fff0c4" opacity=".8"/></g>
      <defs>${rad(
        `${id}ps`,
        [
          [0, '#fff', 0.5],
          [0.3, '#fff', 0],
          [0.6, '#2a0848', 0.25],
          [1, '#1a0438', 0.92],
        ],
        'cx=".3" cy=".3" r=".86"',
      )}</defs><circle r="70" fill="url(#${id}ps)"/>${rings('front')}</g>
    ${[
      [128, 84, 30, '#8fe4f0'],
      [212, 138, 13, '#ffb8e4'],
    ]
      .map(
        ([x, y, r, c]) =>
          `${cel(circle(x, y, r), c, { depth: r * 0.4, sw: 0 })}${[
            [-0.3, -0.2, 0.24],
            [0.3, 0.2, 0.3],
            [-0.1, 0.5, 0.15],
          ]
            .map(
              ([a, b, k]) =>
                `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(k * r)}" fill="${shade(c, -0.3)}"/><circle cx="${f(x + a * r + 1)}" cy="${f(y + b * r + 1)}" r="${f(k * r * 0.8)}" fill="${shade(c, -0.12)}"/>`,
            )
            .join('')}`,
      )
      .join('')}
    ${ridge(300, 110, 90, '#9a4cc4', 0.6)}${ridge(316, 80, 66, '#5a2ea0', 0.95)}
    ${glow(`${id}z`, 400, 318, 460, '#ff9ad8', 0.6, 54)}
    ${hab(452, 330, 46)}${hab(352, 332, 26)}
    ${cluster(104, 344, 1.05, MINT, ROSE)}${cluster(236, 336, 0.55, ROSE, MINT)}${cluster(706, 346, 1.15, ROSE, MINT)}${cluster(582, 338, 0.56, MINT, '#7ab4ff')}
    <path d="M0 340Q200 322 400 336T800 330V450H0Z" fill="url(#${id}v)"/><path d="M0 340Q200 322 400 336T800 330" fill="none" stroke="#e09aff" stroke-width="2.6" opacity=".7"/>
    ${[
      [150, 392, 60],
      [440, 376, 40],
      [640, 404, 72],
      [330, 428, 56],
    ]
      .map(
        ([x, y, r]) =>
          `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 0.24)}" fill="#1a0c48"/><ellipse cx="${x}" cy="${f(y + 2)}" rx="${f(r * 0.88)}" ry="${f(r * 0.17)}" fill="${MINT}" opacity=".85"/><ellipse cx="${f(x - r * 0.2)}" cy="${f(y + 1)}" rx="${f(r * 0.4)}" ry="${f(r * 0.06)}" fill="#e4fff4"/><path d="M${f(x - r)} ${y}A${r} ${f(r * 0.24)} 0 0 0 ${f(x + r)} ${y}" fill="none" stroke="#b48aff" stroke-width="2.4" opacity=".8"/>`,
      )
      .join('')}
    ${times(60, () => `<ellipse cx="${f(rng.range(0, 800))}" cy="${f(rng.range(350, 446))}" rx="${f(rng.range(2, 7))}" ry="1.5" fill="${rng.chance(0.5) ? '#140838' : '#a47ae8'}" opacity=".5"/>`)}
    ${shroom(40, 392, 0.9, '#ff7ad0')}${shroom(74, 404, 0.6, '#5fd8f0')}${shroom(764, 396, 0.95, '#5fd8f0')}${shroom(728, 410, 0.62, '#ff7ad0')}`;
}

/** The scene drawing for each world. */
const SCENES = {
  hotdog: hotdogScene,
  burger: burgerScene,
  soda: sodaScene,
  cottoncandy: cottonScene,
  alien: alienScene,
};

const drawn = new Map();
/** Full scene SVG. It covers its box (slice) so it works as a background at any size. */
export function worldScene(worldId, cls = '') {
  const key = SCENES[worldId] ? worldId : 'hotdog';
  if (!drawn.has(key)) {
    const id = `ws-${key}`;
    drawn.set(
      key,
      `${SCENES[key](id)}<defs>${rad(
        `${id}-v`,
        [
          [0.55, '#16061e', 0],
          [1, '#16061e', 0.5],
        ],
        'cx=".5" cy=".45" r=".78"',
      )}</defs><rect width="800" height="450" fill="url(#${id}-v)"/>`,
    );
  }
  return `<svg class="world-scene ${cls}" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${drawn.get(key)}</svg>`;
}
