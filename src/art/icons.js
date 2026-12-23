// The game's icon set, drawn in the same lit style as everything else (32x32 viewBox).

import { bit, cel, circle, ellipse, finish, LINE, rrect } from './paint.js';

const L = (d, w = 1.8, c = LINE) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const o = { depth: 1.6, sw: 1.7 };

const star = (cx, cy, r) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const k = i % 2 ? r * 0.48 : r;
    return `${(cx + Math.cos(a) * k).toFixed(1)} ${(cy + Math.sin(a) * k).toFixed(1)}`;
  }).join('L')}Z`;

const gear = `M${Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2 - 0.1;
  const r = i % 4 < 2 ? 13.4 : 9.8;
  return `${(16 + Math.cos(a) * r).toFixed(1)} ${(16 + Math.sin(a) * r).toFixed(1)}`;
}).join('L')}Z`;

const helix = (s) =>
  `M${Array.from({ length: 21 }, (_, i) => `${(16 + s * 7 * Math.sin((i / 20) * Math.PI * 2.2)).toFixed(1)} ${(3 + i * 1.3).toFixed(1)}`).join('L')}`;

const DRAW = {
  fries: () =>
    [
      [7, 9, -14],
      [11.5, 5, -6],
      [16, 3.4, 0],
      [20.5, 5, 6],
      [25, 9, 14],
    ]
      .map(
        ([x, y, r]) =>
          `<g transform="rotate(${r} ${x} 26)">${cel(rrect(x - 2.3, y, 4.6, 18, 0.8), '#ffc53a', { depth: 1, sw: 1.5, dark: -0.16 })}</g>`,
      )
      .join('') +
    cel('M4 16Q16 19.6 28 16L25 29Q16 30.6 7 29Z', '#e2321f', o) +
    `<path d="M10.4 18L11.8 29.4H14.6L14 18.4ZM18 18.4L17.4 29.4H20.2L21.6 18Z" fill="#fff5e4"/>`,
  book: () =>
    cel('M3 7Q10 4 16 8Q22 4 29 7V26Q22 23 16 27Q10 23 3 26Z', '#b5281f', o) +
    cel('M5 5.4Q11 3 16 7V24Q11 20.6 5 23Z', '#fff3dc', { depth: 1, sw: 1.5, dark: -0.1 }) +
    cel('M27 5.4Q21 3 16 7V24Q21 20.6 27 23Z', '#fff3dc', { depth: 1, sw: 1.5, dark: -0.1 }) +
    L(
      'M8 9q3 -1 5.4 .6M8 13q3 -1 5.4 .6M8 17q3 -1 5.4 .6M24 9q-3 -1 -5.4 .6M24 13q-3 -1 -5.4 .6',
      1.3,
      '#c08a55',
    ),
  cards: () =>
    `<g transform="rotate(-14 16 28)">${cel(rrect(4, 5, 14, 20, 2.4), '#2f8f8a', o)}</g><g transform="rotate(10 16 28)">${cel(rrect(12, 5, 15, 21, 2.4), '#fff3dc', { ...o, dark: -0.1 })}${cel(star(19.5, 15, 5), '#f4a81d', { depth: 0.8, sw: 1.3 })}</g>`,
  shop: () =>
    cel('M6 11H26L28 28Q28 29.6 26.4 29.6H5.6Q4 29.6 4 28Z', '#c98a4e', o) +
    L('M11 14V9Q11 3.4 16 3.4Q21 3.4 21 9V14', 2.4) +
    cel(circle(16, 21, 4.6), '#fff3dc', { depth: 0.8, sw: 1.4, dark: -0.1 }) +
    `<path d="M16 18.4v5.2M17.8 19.4q-3.6 -1.2 -3.6 .5q0 1.2 1.8 1.2t1.8 1.2q0 1.6 -3.6 .4" fill="none" stroke="#2a8a4a" stroke-width="1.2" stroke-linecap="round"/>`,
  hanger: () =>
    L('M16 9V8Q19.4 7.4 18.8 4.8Q18 2.4 15.6 3Q13.8 3.6 13.8 5.2', 2) +
    cel('M10.6 9.4L16 11.6L21.4 9.4L29 14L26 20L23 18.4V29H9V18.4L6 20L3 14Z', '#8a5bd0', o) +
    `<path d="M16 12V29" stroke="#5a3596" stroke-width="1.4"/><circle cx="18" cy="17" r="1" fill="#ffd34d"/><circle cx="18" cy="21.6" r="1" fill="#ffd34d"/>`,
  flask: () =>
    `<path d="M12.6 4V12L4.6 25.6Q3 29.4 7 29.4H25Q29 29.4 27.4 25.6L19.4 12V4Z" fill="#dff6f4" opacity=".9"/>` +
    cel('M9.4 17.8H22.6L27 25.6Q28.2 28.8 25 28.8H7Q3.8 28.8 5 25.6Z', '#6fd25a', { depth: 1.6, sw: 0 }) +
    `<path d="M12.6 4V12L4.6 25.6Q3 29.4 7 29.4H25Q29 29.4 27.4 25.6L19.4 12V4" fill="none" stroke="#24524e" stroke-width="1.8" stroke-linejoin="round"/>` +
    cel(rrect(10.4, 2, 11.2, 3.2, 1.4), '#c9d6d4', { depth: 0.6, sw: 1.4 }) +
    `<circle cx="13" cy="23" r="1.6" fill="#e4ffd6"/><circle cx="19" cy="25" r="1.1" fill="#e4ffd6"/><circle cx="17" cy="20.6" r="1" fill="#e4ffd6"/>`,
  flame: () =>
    cel(
      'M16 30C7 30 3.4 23.6 5.4 16.6C6.8 12.4 10.6 10.4 11 4C16 6.6 18.4 10.6 17.8 15C19.8 13.6 20.6 11.4 20.4 9C25.6 13 27.8 17.4 26.8 22.4C25.6 27.6 21.6 30 16 30Z',
      '#ff5a1f',
      { depth: 2, sw: 1.7, dark: -0.2 },
    ) +
    `<path d="M16 29C11.4 29 9.6 25.6 11 22C12 19.6 14.2 18.6 14.6 15.6C18.4 18 20.8 20.6 20.8 24C20.8 27.4 19 29 16 29Z" fill="#ffc62e"/><path d="M16 29C13.8 29 13 27 13.8 25.2C14.4 24 15.4 23.6 15.8 22C17.6 23.4 18.6 24.8 18.4 26.6C18.2 28.2 17.4 29 16 29Z" fill="#fff3b8"/>`,
  globe: () =>
    cel(circle(16, 16, 11), '#2f86d6', { depth: 2.4, sw: 1.7 }) +
    `<path d="M8 11q3 -5 7 -4q3 2 0 4q-3 0 -3 3q-2 2 -4 -3ZM17 16q5 -3 8 0q1 5 -3 7q-3 0 -3 -3q-2 -1 -2 -4ZM9 20q3 -1 4 2q0 3 -1 2.6Z" fill="#6fce5c"/>` +
    `<ellipse cx="16" cy="17" rx="15" ry="4.4" fill="none" stroke="${LINE}" stroke-width="3.4" transform="rotate(-18 16 17)" stroke-dasharray="41 21" stroke-dashoffset="-1"/><ellipse cx="16" cy="17" rx="15" ry="4.4" fill="none" stroke="#ffc94a" stroke-width="1.8" transform="rotate(-18 16 17)" stroke-dasharray="41 21" stroke-dashoffset="-1"/>`,
  hall: () =>
    [7, 14, 21]
      .map((x) => cel(rrect(x, 13, 4, 12, 0.6), '#fff3dc', { depth: 0.8, sw: 1.4, dark: -0.14 }))
      .join('') +
    cel('M3 12.4L16 3L29 12.4Z', '#f4b62c', o) +
    cel(rrect(3, 25, 26, 4, 1), '#e8d3a6', { depth: 0.8, sw: 1.5 }) +
    `<circle cx="16" cy="9" r="1.8" fill="#c8372a"/>`,
  lock: () =>
    L('M10 15V10.6Q10 4 16 4Q22 4 22 10.6V15', 5) +
    L('M10 15V10.6Q10 4 16 4Q22 4 22 10.6V15', 2.4, '#c9d6d4') +
    cel(rrect(6, 14, 20, 15, 3), '#f4b62c', o) +
    `<path d="M16 19.4a2.2 2.2 0 0 1 1.2 4L18 26.4H14L14.8 23.4a2.2 2.2 0 0 1 1.2 -4Z" fill="#5a2a12"/>`,
  gear: () => cel(gear, '#b9c9c8', o) + cel(circle(16, 16, 4.6), '#5f7573', { depth: 0.8, sw: 1.5 }),
  trophy: () =>
    L('M9 8H5Q4 15 11 16M23 8H27Q28 15 21 16', 3.6) +
    L('M9 8H5Q4 15 11 16M23 8H27Q28 15 21 16', 1.7, '#f4b62c') +
    cel('M8.6 4H23.4Q24 18 16 19Q8 18 8.6 4Z', '#ffc62e', { ...o, hl: [12, 9, 1.2, 3, 0] }) +
    cel(rrect(14, 18, 4, 5, 0.6), '#e09c1c', { depth: 0.6, sw: 1.4 }) +
    cel(rrect(9, 23, 14, 6, 1.4), '#7a4526', { depth: 1, sw: 1.6 }),
  dna: () =>
    [6.4, 9, 18, 20.6, 26].map((y) => L(`M11 ${y}H21`, 1.8, '#f2d9a8')).join('') +
    L(helix(1), 5.4, '#0f4a63') +
    L(helix(1), 3, '#45c3ee') +
    L(helix(-1), 5.4, '#7a1746') +
    L(helix(-1), 3, '#ff6fa8'),
  bolt: () => cel('M19 2L6 18H14L11.6 30L26 12.6H17.4Z', '#ffc62e', o),
  chef: () =>
    cel(
      'M9 19Q3 18 3.6 12.4Q4.6 7.4 9.6 8Q11 3.4 16 3.4Q21 3.4 22.4 8Q27.4 7.4 28.4 12.4Q29 18 23 19Z',
      '#fffaf0',
      {
        ...o,
        dark: -0.14,
      },
    ) +
    cel('M9 18.6H23V27.4Q16 29.6 9 27.4Z', '#fffaf0', { ...o, dark: -0.14 }) +
    L('M13 20.6V25M16 21V25.6M19 20.6V25', 1.2, '#cbb7a4'),
  spy: () =>
    cel('M9.6 12.4Q10 4 13 4.6Q16 6.4 19 4.6Q22 4 22.4 12.4Z', '#6b4a35', o) +
    cel(ellipse(16, 13, 14, 3.2), '#7d583f', { depth: 0.8, sw: 1.7 }) +
    `<path d="M9.8 10.4Q16 12.6 22.2 10.4V12.4Q16 14.4 9.8 12.4Z" fill="#c8372a"/>` +
    cel(circle(9.6, 22, 5), '#bfe6ee', { depth: 1, sw: 2 }) +
    cel(circle(22.4, 22, 5), '#bfe6ee', { depth: 1, sw: 2 }) +
    L('M14.4 21.4Q16 20 17.6 21.4', 2),
  hand: () =>
    [-22, 0, 22]
      .map(
        (r, i) =>
          `<g transform="rotate(${r} 16 32)">${cel(rrect(10, 6, 12, 17, 2), ['#e2533b', '#ffc62e', '#2f8f8a'][i], o)}</g>`,
      )
      .join('') +
    cel('M8 24Q16 18 24 24Q25 31 16 31Q7 31 8 24Z', '#fffaf0', { depth: 1.4, sw: 1.7, dark: -0.14 }),
  salt: () =>
    cel('M9.6 11H22.4L24.4 27.4Q24.4 29.6 22 29.6H10Q7.6 29.6 7.6 27.4Z', '#f3f6f5', { ...o, dark: -0.16 }) +
    cel('M9.4 11.4Q9.4 3 16 3Q22.6 3 22.6 11.4Z', '#a9bab8', o) +
    `<circle cx="13.4" cy="7.6" r="1" fill="#33403f"/><circle cx="16" cy="6" r="1" fill="#33403f"/><circle cx="18.6" cy="7.6" r="1" fill="#33403f"/><rect x="11" y="17" width="10" height="6" rx="1" fill="#e2533b"/>`,
  star: () => cel(star(16, 17, 14), '#ffc62e', { ...o, hl: [12, 13, 1.6, 2.4, 30] }),
  toy: () =>
    cel('M5 21Q4.6 29 15 29.4Q27.4 29.4 28 21.4Q28 16.4 23.4 17Q20 17.8 18 18.4Q12 16 5 21Z', '#ffcf2e', o) +
    cel(circle(18.6, 11.6, 6.8), '#ffcf2e', o) +
    cel('M24.4 11.6Q30 11 30.4 13.4Q28.4 15.6 24 14.8Z', '#f28c28', { depth: 0.6, sw: 1.4 }) +
    `<circle cx="20.6" cy="10" r="1.4" fill="#2b1014"/>`,
  check: () => L('M6 17L13 24L26 8', 7, '#145a30') + L('M6 17L13 24L26 8', 4, '#5fd068'),
  cross: () => L('M8 8L24 24M24 8L8 24', 6.6, '#6d1016') + L('M8 8L24 24M24 8L8 24', 3.6, '#ff6a4d'),
  pencil: () =>
    `<g transform="rotate(45 16 16)">${cel('M12.4 6H19.6V23L16 30L12.4 23Z', '#ffc62e', { depth: 1, sw: 1.6 })}${cel(rrect(12.4, 1.6, 7.2, 5, 1.4), '#ff7f8f', { depth: 0.8, sw: 1.5 })}<path d="M14.6 27.2L16 30L17.4 27.2Z" fill="#2b1014"/></g>`,
  scroll: () =>
    cel(rrect(3, 7, 26, 18, 2), '#f3e0b8', { ...o, dark: -0.12 }) +
    L('M4 8.6L16 18L28 8.6', 1.8) +
    cel(circle(16, 18, 4.4), '#7b45d6', { depth: 0.8, sw: 1.5 }) +
    `<path d="${star(16, 18, 2.8)}" fill="#ffe36d"/>`,
  ufo: () =>
    `<path d="M11 21L6 31H26L21 21Z" fill="#fff08a" opacity=".6"/>` +
    cel('M9.4 14Q9.4 4 16 4Q22.6 4 22.6 14Z', '#8fe3f2', { depth: 1.4, sw: 1.6 }) +
    cel(ellipse(16, 16.4, 14, 5), '#a7b8c4', o) +
    [6.6, 16, 25.4]
      .map((x, i) => `<circle cx="${x}" cy="${i === 1 ? 18.4 : 16.8}" r="1.5" fill="#ffe36d"/>`)
      .join(''),
  heart: () =>
    cel(
      'M16 28C6 21 2.6 15.6 4.4 10.4C6.4 5.4 13 5.4 16 10.4C19 5.4 25.6 5.4 27.6 10.4C29.4 15.6 26 21 16 28Z',
      '#ee3b45',
      {
        ...o,
        hl: [10, 11, 2.2, 1.6],
      },
    ),
  crown: () =>
    cel('M5 26L3 9L10.6 16L16 5L21.4 16L29 9L27 26Z', '#ffc62e', o) +
    `<circle cx="16" cy="20.6" r="2.2" fill="#d6283b"/><circle cx="9.4" cy="21" r="1.5" fill="#2f86d6"/><circle cx="22.6" cy="21" r="1.5" fill="#3aa655"/>`,
  swords: () =>
    [45, -45]
      .map(
        (r) =>
          `<g transform="rotate(${r} 16 16)">${cel('M14 4L16 0L18 4V21H14Z', '#d3e0e2', { depth: 0.8, sw: 1.5 })}${cel(rrect(10.4, 20.4, 11.2, 3, 1.4), '#ffc62e', { depth: 0.6, sw: 1.4 })}${cel(rrect(14.2, 23, 3.6, 7.4, 1.4), '#8a4a2a', { depth: 0.6, sw: 1.4 })}</g>`,
      )
      .join(''),
  stadium: () =>
    cel('M3 13Q16 5 29 13V24Q16 31 3 24Z', '#d8893c', o) +
    cel(ellipse(16, 13.6, 13, 5), '#6b2a18', { depth: 1, sw: 1.7 }) +
    cel(ellipse(16, 14.6, 7.6, 2.4), '#ffc62e', { depth: 0.4, sw: 0 }) +
    [6, 12, 18, 24]
      .map(
        (x, i) =>
          `<rect x="${x - 1}" y="${i % 3 ? 21.4 : 19.4}" width="3.4" height="4.4" rx="1.6" fill="#6b2a18"/>`,
      )
      .join('') +
    L('M16 8.4V2', 1.6) +
    `<path d="M16 2l6 1.8l-6 1.8Z" fill="#e2321f"/>`,
  refresh: () =>
    L('M6 14A10.4 10.4 0 0 1 24.4 9.6M26 18A10.4 10.4 0 0 1 7.6 22.4', 6.2, '#0e4a55') +
    `<path d="M20.4 11.4L29 12.6L27.6 3.4ZM11.6 20.6L3 19.4L4.4 28.6Z" fill="#0e4a55" stroke="#0e4a55" stroke-width="2.4" stroke-linejoin="round"/>` +
    L('M6 14A10.4 10.4 0 0 1 24.4 9.6M26 18A10.4 10.4 0 0 1 7.6 22.4', 3.4, '#4cc3cf') +
    `<path d="M20.4 11.4L29 12.6L27.6 3.4ZM11.6 20.6L3 19.4L4.4 28.6Z" fill="#4cc3cf"/>`,
  sprout: () =>
    L('M16 28Q16 20 16 13', 4.6) +
    L('M16 28Q16 20 16 13', 2.4, '#6fbf4a') +
    cel('M16 15Q6 15 4 5Q14 4 16 15Z', '#6fce4c', o) +
    cel('M16 17Q26 18 28.6 8Q18 6 16 17Z', '#4fae3e', o) +
    cel('M5 29Q16 22 27 29Z', '#8a5230', { depth: 1, sw: 1.6 }),
  compass: () =>
    cel(circle(16, 17, 13), '#e8a02a', o) +
    cel(circle(16, 17, 9.4), '#fff6e2', { depth: 1, sw: 1.4, dark: -0.1 }) +
    `<path d="M21.6 11L18 19L14 15Z" fill="#e2321f" stroke="#6d1016" stroke-width=".8" stroke-linejoin="round"/><path d="M10.4 23L18 19L14 15Z" fill="#3c6f8f" stroke="#17384c" stroke-width=".8" stroke-linejoin="round"/>` +
    cel(rrect(13.6, 1, 4.8, 4, 1.4), '#e8a02a', { depth: 0.6, sw: 1.4 }),
  guide: () =>
    cel('M6 3H24Q27 3 27 6V29H8Q5 29 5 26V4Z', '#4f9a45', o) +
    cel('M8 24H27V29H8Q5.6 29 5.6 26.6Q5.6 24 8 24Z', '#fff3dc', { depth: 0.8, sw: 1.4, dark: -0.1 }) +
    `<path d="M16 7Q22 7 21.4 13Q20.6 19 16 20Q11.4 19 10.6 13Q10 7 16 7Z" fill="#fff3dc"/><circle cx="13.8" cy="12.4" r="1.6" fill="#1f4f1c"/><circle cx="18.2" cy="12.4" r="1.6" fill="#1f4f1c"/>`,
  think: () =>
    cel(circle(16, 13.4, 10.4), '#ffe08a', { ...o, dark: -0.18, hl: [11, 9, 2, 3, 30] }) +
    L('M12.4 13.4L14.6 16V22M19.6 13.4L17.4 16V22', 1.4, '#d97f14') +
    cel(rrect(11.4, 22.4, 9.2, 7, 2), '#a9bab8', { depth: 1, sw: 1.6 }) +
    L('M11.8 25.8H20.2', 1.2, '#4d5f5e'),
  galaxy: () =>
    cel(circle(16, 16, 13), '#2b1a66', o) +
    L('M16 16q6 -5 8 1t-8 6q-10 0 -9 -8t11 -8', 2.6, '#b49bff') +
    `<circle cx="16" cy="16" r="2.8" fill="#ffe36d"/><circle cx="8" cy="22" r=".9" fill="#fff"/><circle cx="24" cy="9" r=".9" fill="#fff"/><circle cx="22" cy="24.6" r=".7" fill="#fff"/>`,
  party: () =>
    cel('M4 28L11 10L22 21Z', '#ff6fa8', o) +
    L('M9.4 14.6L17.4 22.6M7 21L11 25', 2.2, '#ffd34d') +
    [
      [20, 5, '#4cc3cf'],
      [27, 10, '#ffc62e'],
      [25, 17, '#6fce4c'],
      [14, 5, '#ff5a1f'],
      [28, 3, '#8a5bd0'],
    ]
      .map(([x, y, c]) => bit(circle(x, y, 2), c, { cx: x, cy: y, sw: 1, hi: false }))
      .join(''),
  ticket: () =>
    cel('M7 2H25V28L22 26L19 28.6L16 26L13 28.6L10 26L7 28Z', '#fffaf0', { ...o, dark: -0.1 }) +
    L('M11 8H21M11 12.6H21M11 17.2H17', 1.6, '#b98d6a'),
  sound: () =>
    cel('M4 12H10L18 5V27L10 20H4Z', '#ffc62e', o) +
    L('M22 11Q25 16 22 21M25.6 7.6Q30.4 16 25.6 24.4', 2.4, '#4cc3cf'),
  music: () =>
    L('M11 24V7L25 4V21', 4.4) +
    L('M11 24V7L25 4V21', 2, '#ff6fa8') +
    cel(ellipse(8.4, 24.4, 4.4, 3.4), '#ff6fa8', { depth: 0.8, sw: 1.6 }) +
    cel(ellipse(22.4, 21.4, 4.4, 3.4), '#ff6fa8', { depth: 0.8, sw: 1.6 }),
  tomb: () =>
    cel('M7 28V14Q7 4 16 4Q25 4 25 14V28Z', '#9fb0ae', o) +
    L('M16 9V19M12 12.6H20', 2, '#4d5f5e') +
    cel(rrect(4, 26, 24, 4, 1.6), '#5a8a44', { depth: 0.8, sw: 1.5 }),
};

const drawn = new Map();
/** An icon as inline SVG. Unknown names throw, so a typo can't ship as a blank space. */
export function icon(name, cls = '') {
  if (!DRAW[name]) throw new Error(`Unknown icon: ${name}`);
  if (!drawn.has(name)) drawn.set(name, finish(DRAW[name]()));
  return `<svg class="ico ${cls}" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${drawn.get(name)}</svg>`;
}

export const ICONS = Object.keys(DRAW);
