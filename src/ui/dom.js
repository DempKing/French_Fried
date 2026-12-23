// Small DOM helpers shared by every screen.

import { cardArtSvg, cardTint } from '../art/cards.js';
import { icon } from '../art/icons.js';
import { CARDS } from '../data/recipes.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Escapes text for HTML. */
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

/** A short message that pops up and fades. */
export function toast(msg, kind = 'info', ms = 2600) {
  const box = $('#toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.innerHTML = msg;
  box.appendChild(el);
  while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 400);
}

let modalClose = null;
/** Opens a modal. */
export function openModal(html, { cls = '', onClose, dismissable = true } = {}) {
  closeModal();
  const root = $('#modal');
  root.innerHTML = `<div class="modal-backdrop"></div><div class="modal ${cls}" role="dialog" aria-modal="true">${dismissable ? `<button class="modal-x" aria-label="Close">${icon('cross')}</button>` : ''}${html}</div>`;
  root.classList.add('open');
  modalClose = onClose || null;
  if (dismissable) {
    $('.modal-backdrop', root).onclick = closeModal;
    $('.modal-x', root).onclick = closeModal;
  }
  return $('.modal', root);
}

/** Closes the modal. */
export function closeModal() {
  const root = $('#modal');
  if (!root || !root.classList.contains('open')) return;
  root.classList.remove('open');
  root.innerHTML = '';
  const cb = modalClose;
  modalClose = null;
  cb?.();
}

/** Throws a burst of fries and paper scraps out of the middle of an element. */
export function confetti(el, n = 34) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#ffc62e', '#e2321f', '#fff3dc', '#2f9a94', '#ff8fa8'];
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = 130 + Math.random() * 230;
    return `<i class="${i % 2 ? 'fry-bit' : ''}" style="--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(Math.sin(a) * d * 0.8 - 60)}px;--r:${Math.round(Math.random() * 900 - 450)}deg;--c:${colors[i % colors.length]};--t:${(0.9 + Math.random() * 0.7).toFixed(2)}s"></i>`;
  }).join('');
  el.appendChild(box);
  setTimeout(() => box.remove(), 1900);
}

export const modalOpen = () => $('#modal')?.classList.contains('open');

/** A card's tier name. */
export function tierLabel(card) {
  if (card.kind === 'object') return card.rarity;
  return card.tier;
}

const TIER_ICON = { basic: 'salt', premium: 'star' };

/** Full-size playing card. */
export function cardHtml(id, { uid, cls = '', extra = '', tag = 'button', count } = {}) {
  const c = CARDS[id];
  const tierCls = c.kind === 'object' ? `tier-object rarity-${c.rarity}` : `tier-${c.tier}`;
  const attrs = uid != null ? `data-uid="${uid}"` : `data-id="${id}"`;
  return `<${tag} class="card ${tierCls} ${cls}" style="--tint:${cardTint(c)}" ${attrs} title="${esc(c.name)}">
    <span class="card-art">${cardArtSvg(c)}</span>
    <span class="card-name">${esc(c.name)}</span>
    <span class="card-foot">${icon(TIER_ICON[c.tier] || 'toy')}${tierLabel(c)}${count != null ? `<b>×${count}</b>` : ''}</span>
    ${extra}
  </${tag}>`;
}

/** The back of a card: what an undiscovered card looks like. */
export function cardBackHtml(foot = '') {
  return `<div class="card card-back"><span class="back-badge">${icon('fries')}</span>${foot ? `<span class="card-foot">${foot}</span>` : ''}</div>`;
}

/** Small icon chip of a card. */
export function chipHtml(id, { unknown = false } = {}) {
  if (unknown) return '<span class="chip unknown" title="Unknown ingredient">?</span>';
  const c = CARDS[id];
  return `<span class="chip ${c.kind === 'object' ? 'tier-object' : `tier-${c.tier}`}" style="--tint:${cardTint(c)}" title="${esc(c.name)}">${cardArtSvg(c)}</span>`;
}

/** Card pack artwork: a crimped foil pouch with a window of fries. */
export function packArtSvg(kind) {
  const p = kind === 'premium';
  const id = `pk-${kind}`;
  const [hi, mid, lo, line] = p
    ? ['#6a5aa8', '#33265f', '#150d30', '#0b0620']
    : ['#ff7a55', '#dc2f1f', '#8c1413', '#4d0a10'];
  const crimp = (y, dir) =>
    `M12 ${y}${Array.from({ length: 12 }, (_, i) => `L${12 + i * 8 + 4} ${y + dir * 5}L${12 + (i + 1) * 8} ${y}`).join('')}`;
  const outline = `${crimp(12, -1)}L105 26Q110 82 105 138L108 150${crimp(150, 1)
    .replace('M12 150', '')
    .split('L')
    .filter(Boolean)
    .reverse()
    .map((q) => `L${q}`)
    .join('')}L12 150L15 138Q10 82 15 26Z`;
  const fries = [30, 40, 50, 60, 70, 80, 90]
    .map(
      (x, i) =>
        `<g transform="rotate(${(i - 3) * 7} ${x} 112)"><rect x="${x - 5}" y="${50 + Math.abs(i - 3) * 4 + (i % 2) * 4}" width="10" height="58" rx="1.6" fill="url(#${id}y)" stroke="#8a430c" stroke-width="1.6"/><rect x="${x - 3}" y="${56 + Math.abs(i - 3) * 4 + (i % 2) * 4}" width="2.4" height="30" rx="1.2" fill="#fff6cf" opacity=".8"/></g>`,
    )
    .join('');
  return `<svg class="pack-svg" viewBox="0 0 120 162" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="${id}f" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="${lo}"/><stop offset=".2" stop-color="${mid}"/><stop offset=".36" stop-color="${hi}"/><stop offset=".5" stop-color="${mid}"/><stop offset=".84" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
    <linearGradient id="${id}y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdc6e"/><stop offset="1" stop-color="#e0891a"/></linearGradient>
    <radialGradient id="${id}w"><stop offset="0" stop-color="${p ? '#ffe9a6' : '#fff3c9'}"/><stop offset="1" stop-color="${p ? '#c98717' : '#f4a81d'}"/></radialGradient><clipPath id="${id}c"><circle cx="60" cy="78" r="38"/></clipPath></defs>
    <path d="${outline}" fill="url(#${id}f)" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M15 24H105M15 140H105" stroke="${line}" stroke-width="1.6" opacity=".5"/><path d="M15 26H105M15 142H105" stroke="#fff" stroke-width="1.2" opacity=".35"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M${20 + i * 8} 13V23M${20 + i * 8} 141V150" stroke="${line}" stroke-width="1.4" opacity=".35"/>`).join('')}
    <circle cx="60" cy="78" r="41" fill="${p ? '#f6c445' : '#fff3dc'}" stroke="${line}" stroke-width="2"/><circle cx="60" cy="78" r="37" fill="url(#${id}w)"/>
    <g clip-path="url(#${id}c)">${Array.from({ length: 12 }, (_, i) => `<path d="M60 78L${60 + 60 * Math.cos((i * Math.PI) / 6)} ${78 + 60 * Math.sin((i * Math.PI) / 6)}L${60 + 60 * Math.cos((i * Math.PI) / 6 + 0.26)} ${78 + 60 * Math.sin((i * Math.PI) / 6 + 0.26)}Z" fill="#fff" opacity=".3"/>`).join('')}${fries}
    <path d="M24 88Q60 98 96 88L88 124H32Z" fill="#e2321f" stroke="#6d1016" stroke-width="2"/><path d="M36 91L42 124H49L45 93ZM56 94L57 124H64L65 94ZM76 93L72 124H79L85 91Z" fill="#fff5e4"/></g>
    <circle cx="60" cy="78" r="37" fill="none" stroke="${line}" stroke-width="1.6" opacity=".6"/>
    <path d="M28 14Q22 82 28 148" fill="none" stroke="#fff" stroke-width="5" opacity=".22" stroke-linecap="round"/>
    <text x="60" y="134" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="13" letter-spacing="2" fill="${p ? '#ffd65c' : '#fff3dc'}">${p ? 'PREMIUM' : 'BASIC'}</text>
    ${p ? '<path d="M96 40l2.6 -8l2.6 8l8 2.6l-8 2.6l-2.6 8l-2.6 -8l-8 -2.6Z" fill="#fff6c8"/><path d="M20 112l1.6 -5l1.6 5l5 1.6l-5 1.6l-1.6 5l-1.6 -5l-5 -1.6Z" fill="#fff6c8"/>' : ''}
  </svg>`;
}

/** "2h 5m" style text for a time left. */
export function countdown(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
