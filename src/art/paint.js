// Shared drawing toolkit: color math, organic blob paths and cel shading.

export const INK = '#2b1d14';
export const f = (n) => (Math.round(n * 10) / 10).toString();

/** Hex color to [r, g, b]. */
export function toRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** [r, g, b] to a hex color. */
const toHex = (r, g, b) =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

/** Darken (amt < 0) or lighten (amt > 0) a hex color. */
export function shade(hex, amt) {
  const [r, g, b] = toRgb(hex);
  if (amt < 0) return toHex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
  return toHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
}

/** Mix two hex colors. */
export function mix(a, b, t) {
  const A = toRgb(a);
  const B = toRgb(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

/** Smooth closed path through points (Catmull-Rom -> cubic Bézier). */
export function smoothClosed(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

/** Smooth open path through points. */
export function smoothOpen(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** Organic lumpy blob outline. */
export function blobPts(rng, cx, cy, rx, ry, n = 8, jitter = 0.22, rot = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2;
    const k = 1 + rng.range(-jitter, jitter);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
}

export const blob = (rng, cx, cy, rx, ry, n, jitter, rot) =>
  smoothClosed(blobPts(rng, cx, cy, rx, ry, n, jitter, rot));

/** Angular chunk (diced / crumbled pieces). */
export function chunkPath(rng, cx, cy, r, n = 5, rot = rng() * 6) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2 + rng.range(-0.25, 0.25);
    const k = rng.range(0.75, 1.15);
    return `${f(cx + Math.cos(a) * r * k)},${f(cy + Math.sin(a) * r * k)}`;
  });
  return `M${pts.join(' L')}Z`;
}

export const circle = (cx, cy, r) =>
  `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
export const ellipse = (cx, cy, rx, ry) =>
  `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;
export const rrect = (x, y, w, h, r) =>
  `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;

/** The outline color for a fill: a deep, warm version of the color itself instead of flat black. */
export const edge = (hex) => mix(shade(hex, -0.62), '#33101c', 0.38);

/** A color's lit and shadowed ends: light leans warm, shadow leans plum. */
const lit = (hex, k = 0.3) => mix(hex, '#fff3cf', k);
const dim = (hex, k = 0.34) => mix(shade(hex, -k), '#4a1238', 0.16);

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const bare = (hex) => hex.slice(1).toLowerCase();
/** The shared volume gradient for a color. Its id depends only on the color, so copies are interchangeable. */
const volumeId = (hex) => `vol-${bare(hex)}`;
const volumeDef = (hex) =>
  `<linearGradient id="${volumeId(hex)}" x1=".22" y1="0" x2=".72" y2="1"><stop offset="0" stop-color="${lit(hex)}"/><stop offset=".42" stop-color="${hex}"/><stop offset="1" stop-color="${dim(hex, 0.26)}"/></linearGradient>`;

/** Line work with no fill of its own (limbs, cracks, casings) uses one warm brown. */
export const LINE = '#4a1c18';

/**
 * Turns flat, black-outlined drawing code into lit, painted shapes: every inked shape gets a volume
 * gradient in its own color and an outline in a deep shade of that color.
 */
export function finish(svg) {
  const used = new Set();
  const out = svg.replace(/<(path|rect|circle|ellipse|polygon)\b[^>]*>/g, (tag) => {
    if (!tag.includes(`stroke="${INK}"`)) return tag;
    const fill = tag.match(/ fill="([^"]*)"/)?.[1];
    if (!fill || !HEX.test(fill)) return tag.replace(`stroke="${INK}"`, `stroke="${LINE}"`);
    used.add(fill);
    return tag
      .replace(` fill="${fill}"`, ` fill="url(#${volumeId(fill)})"`)
      .replace(`stroke="${INK}"`, `stroke="${edge(fill)}"`)
      .replace(/stroke-width="([\d.]+)"/, (_, w) => `stroke-width="${f(w * 0.86)}"`);
  });
  return used.size ? `<defs>${[...used].map(volumeDef).join('')}</defs>${out}` : out;
}

let seq = 0;
/**
 * A lit, rounded shape: volume gradient, a soft shadow building toward the bottom-right edge, light
 * catching the top-left edge, a specular highlight, then an outline in a deep shade of the same color.
 */
export function cel(
  d,
  color,
  { sw = 2.5, depth = 5, dark = -0.24, light = 0.55, hl = null, ink = null } = {},
) {
  const id = `cl${(++seq).toString(36)}`;
  const g = `cg${seq.toString(36)}`;
  const k = Math.abs(dark);
  const shadow = dim(color, Math.min(0.6, k * 1.9));
  const inner = (w, o, dx, dy, c) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" opacity="${o}" transform="translate(${f(dx)} ${f(dy)})"/>`;
  const volume = depth
    ? inner(depth * 3.4, 0.3, -depth * 0.35, -depth * 0.5, shadow) +
      inner(depth * 1.7, 0.42, -depth * 0.25, -depth * 0.35, shadow) +
      inner(Math.max(1.2, depth * 0.42), 0.6, sw * 0.5 + 0.7, sw * 0.5 + 0.9, lit(color, 0.75))
    : '';
  const h = hl
    ? `<ellipse cx="${f(hl[0])}" cy="${f(hl[1])}" rx="${f(hl[2] * 1.5)}" ry="${f(hl[3] * 1.5)}" fill="#fff" opacity="${f(light * 0.4)}" transform="rotate(${hl[4] ?? -25} ${f(hl[0])} ${f(hl[1])})"/><ellipse cx="${f(hl[0])}" cy="${f(hl[1])}" rx="${f(hl[2] * 0.8)}" ry="${f(hl[3] * 0.8)}" fill="#fff" opacity="${Math.min(1, light + 0.25)}" transform="rotate(${hl[4] ?? -25} ${f(hl[0])} ${f(hl[1])})"/>`
    : '';
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath><linearGradient id="${g}" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${lit(color, Math.min(0.34, k * 1.3))}"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="${dim(color, k * 0.8)}"/></linearGradient></defs><path d="${d}" fill="url(#${g})"/><g clip-path="url(#${id})">${volume}${h}</g>${sw ? `<path d="${d}" fill="none" stroke="${ink || edge(color)}" stroke-width="${f(sw * 0.84)}" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`;
}

/**
 * Cheap lit piece for small topping bits (no clip path): a deep base with an outline, then a
 * lighter inset nudged up-left.
 */
export function bit(d, color, { sw = 1.4, dark = -0.28, cx, cy, inset = 0.78, hi = true } = {}) {
  const t =
    cx != null
      ? `translate(${f(cx * (1 - inset) - 0.9)} ${f(cy * (1 - inset) - 1.1)}) scale(${inset})`
      : 'translate(-1 -1)';
  return `<path d="${d}" fill="${dim(color, Math.abs(dark) * 1.1)}" stroke="${edge(color)}" stroke-width="${f(sw * 0.9)}" stroke-linejoin="round"/>
    <path d="${d}" fill="${color}" transform="${t}"/>
    ${hi && cx != null ? `<circle cx="${f(cx - 1.6)}" cy="${f(cy - 1.8)}" r="1.1" fill="#fff" opacity=".8"/>` : ''}`;
}
