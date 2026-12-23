// The Fryer: bracket tournaments for lab fighters. Losers get fried.

import { icon } from '../art/icons.js';
import { sfx } from '../audio.js';
import {
  LEAGUES,
  LEAGUE_MAP,
  WORLD_ARENA_LIST,
  canEnter,
  champPrize,
  currentMatch,
  enterReason,
  fightRound,
  getFry,
  roundName,
  roundPrize,
  startRun,
  withdraw,
  worldOwned,
} from '../game/lab.js';
import { fmt } from '../game/state.js';
import { animateBattle, logHtml, ringHtml } from './battleView.js';
import { openLetter } from './cosmos.js';
import { $, $$, esc, toast } from './dom.js';
import { fryCardHtml, statBlock } from './labScreen.js';

const ui = { fry: null, league: 'rookie', animating: false, result: null };

export function selectLeague(id) {
  ui.league = id;
}

/** One line describing a league. */
function leagueLine(L) {
  const last = L.prize * (1 + (L.rounds - 2) * 0.5);
  return `${2 ** L.rounds}-fighter bracket · ${fmt(L.prize)}–${fmt(last)} per win · Champion ${fmt(L.champBonus)}`;
}

/** The button to enter a league. */
function leagueButton(s, L, fry) {
  const why = enterReason(s, L.id, fry);
  const open = !why;
  const champs = s.fryer.champions[L.id] || 0;
  const won = fry?.titles?.includes(L.id);
  return `<button class="league ${ui.league === L.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-league="${L.id}" ${open ? '' : 'disabled'}>
    <b>${open ? '' : icon('lock')}${L.name}${won ? ` <span class="won-badge">${icon('trophy')} won</span>` : ''}</b>
    <span>${leagueLine(L)}</span>
    <span class="muted">Entry ${L.entry ? fmt(L.entry) : 'free'}${champs ? ` · ${icon('crown')} ${champs}× champion` : ''}${!open ? ` · ${esc(why)}` : ''}</span>
  </button>`;
}

/** The Fryer screen. */
export function renderFryer(app, root) {
  const s = app.state;
  if (ui.result) return renderArena(app, root, ui.result);
  if (s.fryer.run) {
    if (!getFry(s, s.fryer.run.fryId)) {
      s.fryer.run = null;
      app.commit();
      return;
    }
    return renderArena(app, root, null);
  }
  const fries = s.lab.fries.filter((f) => !f.hof);
  if (!fries.some((f) => f.id === ui.fry)) ui.fry = fries[0]?.id ?? null;
  const fry = getFry(s, ui.fry);
  if (!canEnter(s, ui.league, fry))
    ui.league = [...LEAGUES, ...WORLD_ARENA_LIST].find((L) => canEnter(s, L.id, fry))?.id || 'rookie';
  const worldArenas = WORLD_ARENA_LIST.filter((L) => worldOwned(s, L.world) && L.world !== 'alien');
  const universe = WORLD_ARENA_LIST.filter((L) => L.world === 'alien' && worldOwned(s, 'alien'));
  root.innerHTML = `<section class="fryer">
    <div class="fryer-head"><h1>The Fryer</h1><p class="muted">Enter a fighter in a single-elimination bracket. Every round you win pays out; win the final to be crowned champion. Lose once and your fighter is <b>fried and discarded</b>.</p>
      <p>Record: <b>${s.fryer.wins}</b> wins · <b>${s.fryer.losses}</b> fighters lost</p></div>
    <div class="fryer-body">
      <div class="board"><h2>Choose a fighter</h2><div class="fry-list">${fries.map((f) => fryCardHtml(f, { selected: f.id === ui.fry })).join('') || '<p class="muted">Your Lab is empty. Grow a fry first!</p>'}</div></div>
      <div class="board"><h2>Choose a tournament</h2><div class="leagues">${LEAGUES.map((L) => leagueButton(s, L, fry)).join('')}</div>
        ${worldArenas.length ? `<h3>World Arenas</h3><div class="leagues">${worldArenas.map((L) => leagueButton(s, L, fry)).join('')}</div>` : ''}
        ${universe.length ? `<h3>${icon('ufo')} Alien Planet</h3><div class="leagues">${universe.map((L) => leagueButton(s, L, fry)).join('')}</div>` : ''}
        <p class="muted small">Each fighter earns its own way up: win a tournament to unlock the next one for that fighter.</p>
        <button class="btn btn-fry" id="enterBtn" ${fry && canEnter(s, ui.league, fry) ? '' : 'disabled'}>Enter the bracket</button></div>
    </div>
  </section>`;
  $$('[data-fry]', root).forEach(
    (b) =>
      (b.onclick = () => {
        ui.fry = +b.dataset.fry;
        sfx('click');
        app.render();
      }),
  );
  $$('[data-league]', root).forEach(
    (b) =>
      (b.onclick = () => {
        ui.league = b.dataset.league;
        sfx('click');
        app.render();
      }),
  );
  $('#enterBtn', root).onclick = () => {
    const res = startRun(s, ui.fry, ui.league);
    if (!res.ok) {
      sfx('error');
      toast(res.reason, 'warn');
      return;
    }
    sfx('sizzle');
    app.commit();
    $('#screen').scrollTop = 0;
  };
}

/** Classic bracket: one column per round; winners advance, losers are struck out. */
export function bracketHtml(slots, rounds, L, playerName) {
  const cols = [];
  for (let r = 0; r <= L.rounds; r++) {
    const alive = rounds[r];
    const title = r === L.rounds ? `${icon('crown')} Champion` : roundName(L, r);
    if (!alive) {
      const n = 2 ** (L.rounds - r);
      cols.push(
        `<div class="bcol"><h4>${title}</h4>${Array.from({ length: n / (r === L.rounds ? 1 : 2) }, () => `<div class="bmatch">${(r === L.rounds ? ['?'] : ['?', '?']).map(() => '<div class="bent tbd">?</div>').join('')}</div>`).join('')}</div>`,
      );
      continue;
    }
    const next = rounds[r + 1];
    const name = (i) => (i === 0 ? playerName : slots[i].name);
    const ent = (i) =>
      `<div class="bent ${i === 0 ? 'you' : ''} ${next ? (next.includes(i) ? 'won' : 'lost') : ''}" title="${esc(name(i))}">${i === 0 ? icon('fries') : ''}${esc(name(i))}</div>`;
    const groups = [];
    if (r === L.rounds) groups.push(`<div class="bmatch">${ent(alive[0])}</div>`);
    else
      for (let i = 0; i < alive.length; i += 2)
        groups.push(`<div class="bmatch">${ent(alive[i])}${ent(alive[i + 1])}</div>`);
    cols.push(`<div class="bcol"><h4>${title}</h4>${groups.join('')}</div>`);
  }
  return `<div class="bracket-wrap"><div class="bracket ${L.rounds >= 6 ? 'huge' : ''}">${cols.join('')}</div></div>`;
}

/** The arena during a tournament run. */
function renderArena(app, root, result) {
  const s = app.state;
  const run = s.fryer.run;
  const L = result ? result.league : LEAGUE_MAP[run.league];
  const fry = result ? result.fry : getFry(s, run.fryId);
  const opp = result ? result.opp : currentMatch(run).opp;
  const round = result ? result.round : run.round;
  const bracket = result ? result.bracket : { slots: run.slots, rounds: run.rounds };
  const isFinal = round === L.rounds - 1;
  const stake = isFinal
    ? `Win the final to be crowned champion: ${fmt(champPrize(s, fry, L))}`
    : `Win this round for ${fmt(roundPrize(s, fry, L, round))}`;
  const theme = L.world ? `world-${L.world}` : '';
  let verdict = '';
  if (result && !ui.animating) {
    if (result.fried)
      verdict = `<div class="verdict lose"><h2>Fried!</h2><p>${esc(fry.name)} lost in the ${roundName(L, round)} and was dunked in the deep fryer. Goodbye, brave fighter.</p><button class="btn" id="okBtn">Pour one out</button></div>`;
    else if (result.universe)
      verdict = `<div class="verdict win universe">${icon('galaxy', 'hero')}<h2>Champion of the Universe</h2><p>${esc(fry.name)} defeated 127 of the galaxy's fiercest fighters! +${fmt(result.bonus)}.</p><p><b>The Hall of Fame is open</b> and <b>difficulty settings</b> are unlocked in Settings.</p><button class="btn btn-primary" id="okBtn">Legendary!</button></div>`;
    else if (result.champion)
      verdict = `<div class="verdict win">${icon('crown', 'hero')}<h2>Champion!</h2><p>${esc(fry.name)} won the ${L.name} bracket! +${fmt(result.bonus)} champion purse.</p>${L.id === 'legend' ? '<p><b>New Worlds discovered!</b> Visit the Worlds tab to choose your first destination for free.</p>' : ''}${result.letter ? '<p><b>A mysterious letter has arrived for your champion...</b></p><button class="btn btn-primary" id="letterOpen">Open the letter</button> ' : ''}<button class="btn ${result.letter ? '' : 'btn-primary'}" id="okBtn">Glory!</button></div>`;
    else
      verdict = `<div class="verdict win"><h2>${roundName(L, round)} won!</h2><p>+${fmt(result.prize)}. Next up: the ${roundName(L, round + 1)}.</p><button class="btn btn-primary" id="okBtn">Continue</button></div>`;
  }
  const done = result && !ui.animating;
  const last = result?.battle.events.at(-1);
  root.innerHTML = `<section class="arena">
    <div class="arena-head"><h1>${L.name}</h1><p class="round-name">${roundName(L, round)}</p><p class="muted">${result ? '' : stake}</p></div>
    ${ringHtml(fry, opp, { theme, hp: done ? [last.hpA, last.hpB] : null, moodA: done && result.fried ? 'dead' : 'idle', moodB: done && !result.fried ? 'dead' : 'idle' })}
    ${verdict}
    ${
      !result
        ? `<div class="row center"><button class="btn btn-fry" id="fightBtn">${icon('swords')} Fight!</button><button class="btn" id="withdrawBtn">Withdraw (keep fighter)</button></div>
      <p class="muted">Scout your opponent, then fight. You can withdraw between rounds and keep your fighter (and your winnings).</p>
      <details class="scout"><summary>Scout the opponent</summary>${statBlock(opp)}</details>`
        : `<div class="battle-log" id="blog">${done ? logHtml(result.battle.events) : ''}</div>`
    }
    <div class="board bracket-board"><h2 class="center">Bracket</h2>
    ${bracketHtml(bracket.slots, done ? bracket.rounds : bracket.rounds.slice(0, round + 1), L, fry.name)}</div>
  </section>`;

  if (done) {
    if (result.fried) $('#fa', root).classList.add('fried');
    $('#okBtn', root).onclick = () => {
      ui.result = null;
      app.render();
    };
    const lo = $('#letterOpen', root);
    if (lo)
      lo.onclick = () => {
        ui.result = null;
        app.render();
        openLetter(app, fry);
      };
    return;
  }
  if (result) return;
  $('#fightBtn', root).onclick = () => fight(app);
  $('#withdrawBtn', root).onclick = () => {
    withdraw(s);
    toast(`You withdrew with ${fmt(run.earned)} in winnings. Your fighter lives on.`, 'info');
    app.commit();
  };
}

/** Fights the next round and animates it. */
function fight(app) {
  if (ui.animating) return;
  const before = app.state.money;
  const res = fightRound(app.state, app.rng);
  if (!res.ok) {
    toast(res.reason, 'warn');
    return;
  }
  ui.result = res;
  ui.animating = true;
  // Prize money and achievements stay hidden until the fight has played out.
  app.commit({ hold: { money: before } });
  const root = document.getElementById('screen');
  root.scrollTop = 0;
  animateBattle(root, res.battle, {
    log: $('#blog', root),
    onDone: (left) => {
      ui.animating = false;
      if (left) {
        app.reveal();
        return;
      }
      sfx(res.fried ? 'lose' : 'win');
      app.render();
      app.reveal();
    },
  });
}
