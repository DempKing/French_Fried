// The Kitchen: hand of cards, the fry boat, and the big FRY IT! button.

import { renderBoat } from '../art/fries.js';
import { icon } from '../art/icons.js';
import { sfx } from '../audio.js';
import { CARDS, MAX_BOAT, TOTAL_RECIPES } from '../data/recipes.js';
import {
  bestKnownInHand,
  boatIds,
  buyRumor,
  chefPick,
  clearBoat,
  fry,
  knownReward,
  loadRecipe,
  playCard,
  possibleRecipes,
  redraw,
  REDRAW_COST,
  rumorCost,
  unplayCard,
} from '../game/kitchen.js';
import { discoveredCount, fmt } from '../game/state.js';
import { $, $$, cardHtml, chipHtml, closeModal, confetti, esc, openModal, toast } from './dom.js';

let fresh = null;

/** The heat lamp over the fry boat, with its cone of warm light. */
const heatLampSvg = () => `<svg class="heat-lamp" viewBox="0 0 320 320" aria-hidden="true">
  <defs><linearGradient id="hlC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffc35c" stop-opacity="0"/></linearGradient>
  <linearGradient id="hlS" x1="0" y1="0" x2="1" y2=".2"><stop offset="0" stop-color="#ff7b5c"/><stop offset=".4" stop-color="#d8301f"/><stop offset="1" stop-color="#7e1212"/></linearGradient></defs>
  <path class="cone" d="M104 14H216L330 300H-10Z" fill="url(#hlC)"/>
  <path d="M160 -1200V-34" stroke="#10181a" stroke-width="5"/>
  <path d="M146 -38H174L180 -20H140Z" fill="#7d8d8c" stroke="#26302f" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M138 -21H182Q194 0 224 12H96Q126 0 138 -21Z" fill="url(#hlS)" stroke="#4a0a10" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M136 -10Q124 2 112 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>
  <ellipse cx="160" cy="13" rx="62" ry="7" fill="#ffe9a8"/><ellipse cx="160" cy="13" rx="40" ry="4.4" fill="#fff"/></svg>`;

/** The kitchen screen. */
export function renderKitchen(app, root) {
  const k = app.kitchen;
  const ids = boatIds(k);
  const slots = Array.from({ length: MAX_BOAT }, (_, i) => {
    const c = k.boat[i];
    return c
      ? `<button class="slot filled" data-uid="${c.uid}" title="Remove ${esc(CARDS[c.id].name)}">${chipHtml(c.id)}<span>${esc(CARDS[c.id].name)}</span></button>`
      : `<div class="slot empty"><span>${i + 1}</span></div>`;
  }).join('');

  // Master Chef makes the cards for the best new recipe in this hand glow.
  const chef = chefPick(app.state, k);
  const chefUids = new Set(chef?.uids || []);
  // Shown above the hand on desktop and inside the info panel on phones (where the hand is sticky).
  const chefHtml = (where) =>
    app.state.unlocks.masterchef
      ? `<div class="chef-strip chef-${where} ${chef ? 'has' : ''}"><span class="chef-hat">${icon('chef')}</span>${
          chef
            ? `<span>${where === 'phone' ? `<b>Chef:</b> glowing cards = new recipe <b class="pay">${fmt(chef.reward)}</b>` : `<b>Master Chef:</b> the glowing cards make a <b>new recipe</b> worth <b class="pay">${fmt(chef.reward)}</b>${chef.extra ? '. Clear the boat first.' : ''}`}</span>${chef.uids.length || chef.extra ? '<button class="btn small" data-chef>Play them</button>' : `<span class="chef-ready">${where === 'phone' ? 'Fry it!' : "It's in the boat. Fry it!"}</span>`}`
            : `<span><b>${where === 'phone' ? 'Chef' : 'Master Chef'}:</b> no new recipes in this hand.${where === 'phone' ? '' : ' Try a redraw.'}</span>`
        }</div>`
      : '';
  const handHtml = k.hand
    .map((c, i) => {
      const isNew = app.newDrawn.has(c.uid);
      const extra = `<span class="hotkey">${i < 9 ? i + 1 : ''}</span>`;
      const off = i - (k.hand.length - 1) / 2;
      return `<div class="hand-slot" style="--i:${i};--rot:${off * 3}deg;--lift:${Math.abs(off) * 4}px">${cardHtml(c.id, { uid: c.uid, cls: `${isNew ? 'drawn' : ''} ${chefUids.has(c.uid) ? 'chef-pick' : ''}`, extra: extra + (chefUids.has(c.uid) ? `<span class="chef-badge">${icon('chef')}</span>` : '') })}</div>`;
    })
    .join('');
  app.newDrawn.clear();

  const canRedrawFree = app.state.money < REDRAW_COST;
  const best = bestKnownInHand(app.state, k);
  const poss = possibleRecipes(app.state, k);
  const found = discoveredCount(app.state);
  root.innerHTML = `
  <section class="kitchen">
    <div class="stage">
      <aside class="kitchen-info ticket">
        <h2 class="ticket-head">Order up!</h2>
        <div class="possible">
          <span title="Undiscovered recipes you can make from the cards in your hand right now">${icon('hand')}<em>In your hand</em><i><b>${poss.hand.fresh}</b> new</i><small>${poss.hand.total - poss.hand.fresh} known</small></span>
          <span title="Undiscovered recipes you can make from every card you own, benched cards included">${icon('cards')}<em>All your cards</em><i><b>${poss.owned.fresh}</b> new</i><small>${poss.owned.total - poss.owned.fresh} known</small></span>
        </div>
        ${chefHtml('phone')}
        <div class="book-progress"><span>Recipe book</span><b>${found.toLocaleString()} / ${TOTAL_RECIPES.toLocaleString()}</b>
          <div class="progress"><div style="width:${(found / TOTAL_RECIPES) * 100}%"></div></div></div>
        <button class="btn small" id="rumorBtn">${icon('spy')} Buy a rumor <span class="cost">${fmt(rumorCost(app.state))}</span></button>
      </aside>
      <div class="boat-wrap ${ids.length ? 'has' : ''}">
        ${heatLampSvg()}
        ${renderBoat(ids, { fresh, cls: 'big' })}
        ${ids.length ? '' : '<div class="boat-hint">Play cards from your hand to top the fries</div>'}
      </div>
      <div class="boat-side">
        <div class="slots">${slots}</div>
        <div class="actions">
          <button class="btn btn-fry" id="fryBtn" ${ids.length ? '' : 'disabled'}>${icon('flame')} Fry It!</button>
          <button class="btn btn-auto" id="autoBtn" ${best ? '' : 'disabled'} title="${best ? `Plays and fries your best-paying known recipe from this hand (A)` : 'No recipe you know can be made from this hand'}">${icon('bolt')}<span>${best ? `<small>Cook best known</small><b>${esc(best.name)}</b>` : '<small>Cook best known</small><b>Nothing in this hand</b>'}</span>${best ? `<span class="pay">+${fmt(knownReward(best))}</span>` : ''}</button>
          <button class="btn" id="clearBtn" ${ids.length ? '' : 'disabled'}>Clear</button>
          <button class="btn" id="redrawBtn">Redraw <span class="cost">${canRedrawFree ? 'free' : fmt(REDRAW_COST)}</span></button>
        </div>
      </div>
    </div>
    <div class="counter">
      <div class="pile draw-pile" title="${k.draw.length} cards in your draw pile"><i></i><b>${k.draw.length}</b><small>Draw</small></div>
      <div class="hand-wrap">${chefHtml('desk')}
        <div class="hand" aria-label="Your hand">${handHtml || '<div class="empty-hand">Your hand is empty. Redraw!</div>'}</div></div>
      <div class="pile discard-pile" title="${k.discard.length} cards in your discard pile"><i></i><b>${k.discard.length}</b><small>Discard</small></div>
    </div>
  </section>`;
  fresh = null;

  $$('.hand .card', root).forEach((el) => el.addEventListener('click', () => doPlay(app, +el.dataset.uid)));
  $$('.slot.filled', root).forEach((el) =>
    el.addEventListener('click', () => doUnplay(app, +el.dataset.uid)),
  );
  $('#fryBtn', root).onclick = () => doFry(app);
  $('#clearBtn', root).onclick = () => {
    clearBoat(k);
    sfx('remove');
    app.render();
  };
  $('#redrawBtn', root).onclick = () => doRedraw(app);
  $('#rumorBtn', root).onclick = () => doRumor(app);
  $('#autoBtn', root).onclick = () => doAutoCook(app);
  $$('[data-chef]', root).forEach(
    (b) =>
      (b.onclick = () => {
        loadRecipe(k, chef.recipe);
        sfx('card');
        app.render();
      }),
  );
}

/** Plays a card into the boat. */
function doPlay(app, uid) {
  const res = playCard(app.kitchen, uid);
  if (!res.ok) {
    sfx('error');
    toast(res.reason, 'warn');
    return;
  }
  fresh = res.card.id;
  sfx('card');
  app.render();
}

/** Takes a card out of the boat. */
function doUnplay(app, uid) {
  if (unplayCard(app.kitchen, uid).ok) {
    sfx('remove');
    app.render();
  }
}

/** Redraws the hand. */
function doRedraw(app) {
  const s = app.state;
  if (s.money >= REDRAW_COST) s.money -= REDRAW_COST;
  s.stats.redraws++;
  const drawn = redraw(app.kitchen);
  drawn.forEach((c) => app.newDrawn.add(c.uid));
  sfx('draw');
  app.commit();
}

/** Buys a recipe rumor (a hint). */
function doRumor(app) {
  const res = buyRumor(app.state, app.rng);
  if (!res.ok) {
    sfx('error');
    toast(res.reason, 'warn');
    return;
  }
  sfx('coin');
  const r = res.recipe;
  openModal(
    `${icon('spy', 'hero')}<h2>Psst... a rumor</h2>
    <p class="rumor-name">“${esc(r.name)}”</p>
    <p>Word on the street is it needs <b>${r.ids.length}</b> card${r.ids.length > 1 ? 's' : ''}, including:</p>
    <div class="chips big">${r.ids.map((id, i) => chipHtml(id, { unknown: i > 0 })).join('')}</div>
    <p class="muted">${esc(CARDS[r.ids[0]].name)} + ${r.ids.length - 1} more. It's marked in your Recipe Book.</p>
    <button class="btn btn-primary" data-close>Got it</button>`,
    { cls: 'center' },
  );
  $('[data-close]').onclick = closeModal;
  app.commit();
}

/** Fries the boat and shows the result. */
export function doFry(app) {
  const k = app.kitchen;
  if (!k.boat.length) return;
  const ids = boatIds(k);
  const res = fry(app.state, k);
  res.drawn.forEach((c) => app.newDrawn.add(c.uid));
  sfx('sizzle');
  const boat = renderBoat(ids, { cls: 'result-boat' });
  let html;
  if (res.type === 'new') {
    setTimeout(() => sfx('discover'), 350);
    html = `<div class="result new">
      <div class="burst"></div>
      <div class="badge-new">New recipe!</div>
      ${boat}
      <h2>${esc(res.recipe.name)}</h2>
      <p class="desc">${esc(res.recipe.desc)}</p>
      <div class="chips">${res.recipe.ids.map((id) => chipHtml(id)).join('')}</div>
      <p class="reward">+${fmt(res.reward)}</p>
      <p class="muted">${res.count.toLocaleString()} / ${TOTAL_RECIPES.toLocaleString()} discovered</p>
      <button class="btn btn-primary" data-close>Delicious!</button></div>`;
  } else if (res.type === 'known') {
    setTimeout(() => sfx('coin'), 300);
    html = `<div class="result known">
      ${boat}
      <h2>${esc(res.recipe.name)}</h2>
      <p class="muted">You already know this one. Sold to a hungry customer.</p>
      <p class="reward">+${fmt(res.reward)}</p>
      <button class="btn btn-primary" data-close>Ka-ching</button></div>`;
  } else {
    setTimeout(() => sfx('fail'), 300);
    let hint = '<p class="muted">That combo isn\'t a recipe. You ate it anyway (+$1 for the effort).</p>';
    if (res.hint?.type === 'missing')
      hint = `<p class="hint">${icon('think')} So close! This is <b>one ingredient short</b> of an undiscovered recipe.</p>`;
    if (res.hint?.type === 'extra')
      hint = `<p class="hint">${icon('think')} Too much going on! Remove <b>one ingredient</b> and you'd have something new.</p>`;
    html = `<div class="result fail">
      <div class="mush">${boat}</div>
      <h2>Mystery Mush</h2>
      ${hint}
      <button class="btn" data-close>Back to the kitchen</button></div>`;
  }
  openModal(html, {
    cls: `center result-modal ${res.type === 'new' ? 'is-new' : ''}`,
    onClose: () => app.render(),
  });
  $('[data-close]').onclick = closeModal;
  if (res.type === 'new') confetti($('.result'));
  app.commit({ silentRender: true });
}

/** Loads the best known recipe that can be made from the hand, and fries it. */
function doAutoCook(app) {
  const best = bestKnownInHand(app.state, app.kitchen);
  if (!best) {
    sfx('error');
    toast('No recipe you know can be made from this hand.', 'warn');
    return;
  }
  loadRecipe(app.kitchen, best);
  app.state.stats.autocooks = (app.state.stats.autocooks || 0) + 1;
  doFry(app);
}

/** Keyboard shortcuts in the kitchen. */
export function kitchenKeys(app, e) {
  const k = app.kitchen;
  if (e.key >= '1' && e.key <= '9') {
    const c = k.hand[+e.key - 1];
    if (c) doPlay(app, c.uid);
  } else if (e.key === 'Enter' || e.key === 'f' || e.key === 'F') {
    doFry(app);
  } else if (e.key === 'Backspace') {
    const last = k.boat[k.boat.length - 1];
    if (last) doUnplay(app, last.uid);
  } else if (e.key === 'a' || e.key === 'A') {
    doAutoCook(app);
  } else if (e.key === 'r' || e.key === 'R') {
    doRedraw(app);
  } else {
    return false;
  }
  return true;
}
