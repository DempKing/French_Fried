// French Fried! - app shell: navigation, top bar, saving, settings and title screen.

import { achievementIcon, CATEGORY } from './art/achievementIcons.js';
import { awningSvg, backdrop } from './art/backdrops.js';
import { renderBoat } from './art/fries.js';
import { renderFryGuy } from './art/fryguy.js';
import { icon } from './art/icons.js';
import { configureAudio, setMusicScene, sfx, unlockAudio } from './audio.js';
import { TOTAL_RECIPES } from './data/recipes.js';
import { ACHIEVEMENTS, checkAchievements } from './game/achievements.js';
import { addToKitchen, createKitchen } from './game/kitchen.js';
import { DIFFICULTY, difficultyUnlocked, letterEligible } from './game/lab.js';
import { makeRng } from './game/rng.js';
import { tickThrift } from './game/shop.js';
import {
  defaultState,
  discoveredCount,
  exportSave,
  fmt,
  importSave,
  load,
  save,
  UNLOCKS,
} from './game/state.js';
import { worldsUnlocked } from './game/worlds.js';
import { renderBook } from './ui/bookScreen.js';
import { renderHall } from './ui/cosmos.js';
import { renderDeck } from './ui/deckScreen.js';
import { $, $$, closeModal, esc, modalOpen, openModal, toast } from './ui/dom.js';
import { renderFryer } from './ui/fryerScreen.js';
import { kitchenKeys, renderKitchen } from './ui/kitchenScreen.js';
import { renderLab } from './ui/labScreen.js';
import { renderShop, renderThrift, thriftTick } from './ui/shopScreen.js';
import { renderWorlds } from './ui/worldsScreen.js';

/** localStorage, or an in-memory stand-in if it isn't available. */
const storage = (() => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
})();
const steam = globalThis.frenchFriedNative || null; // provided by the Electron preload

/** The screens and the function that draws each. */
const SCREENS = {
  kitchen: { label: 'Kitchen', icon: 'fries', render: renderKitchen },
  book: { label: 'Recipes', icon: 'book', render: renderBook },
  deck: { label: 'Deck', icon: 'cards', render: renderDeck },
  shop: { label: 'Shop', icon: 'shop', render: renderShop },
  thrift: { label: 'Thrift', icon: 'hanger', render: renderThrift, lock: 'thrift' },
  lab: { label: 'Lab', icon: 'flask', render: renderLab, lock: 'lab' },
  fryer: { label: 'Fryer', icon: 'flame', render: renderFryer, lock: 'fryer' },
  worlds: { label: 'Worlds', icon: 'globe', render: renderWorlds, lock: 'worlds', hidden: true },
  hall: { label: 'Hall', icon: 'hall', render: renderHall, lock: 'hall', hidden: true },
};

/** The music each screen plays (see src/music/): the Kitchen theme unless listed. */
const MUSIC = { lab: 'lab', fryer: 'fryer', worlds: 'cosmos', hall: 'cosmos' };

/** Is a screen still locked? */
const isLocked = (scr) => {
  if (!scr.lock) return false;
  if (scr.lock === 'worlds') return !worldsUnlocked(app.state);
  if (scr.lock === 'hall') return !difficultyUnlocked(app.state);
  return !app.state.unlocks[scr.lock];
};

/** The app: the save, the current screen, and saving/redrawing. */
const app = {
  state: load(storage),
  rng: makeRng(Date.now() ^ Math.floor(Math.random() * 1e9)),
  kitchen: null,
  screen: 'title',
  newDrawn: new Set(),

  render() {
    setMusicScene(MUSIC[app.screen] || 'kitchen');
    setBackdrop(app.screen);
    if (app.screen === 'title') return renderTitle();
    const scr = SCREENS[app.screen];
    renderTopbar();
    const root = $('#screen');
    root.className = `screen screen-${app.screen}`;
    scr.render(app, root);
  },

  go(name) {
    const scr = SCREENS[name];
    if (scr && isLocked(scr)) {
      sfx('error');
      if (scr.lock === 'hall') {
        toast(`${icon('lock')} Win the Champions of the Universe to open the Hall of Fame.`, 'warn');
        name = 'kitchen';
      } else if (scr.lock === 'worlds') {
        toast(`${icon('lock')} Win the Legendary Vat in The Fryer to discover Worlds.`, 'warn');
        name = 'fryer';
        if (isLocked(SCREENS.fryer)) name = 'shop';
      } else {
        toast(`${icon('lock')} ${UNLOCKS[scr.lock].name} is locked. Unlock it in the Shop.`, 'warn');
        name = 'shop';
      }
    }
    app.screen = name;
    sfx('click');
    app.render();
    $('#screen').scrollTop = 0;
  },

  // While a battle plays out, the HUD keeps showing this amount so the winnings aren't revealed early.
  moneyHold: null,

  /**
   * Save + achievements + redraw. Call after any state change.
   * `hold` saves right away (so reloading can't undo a fight) but keeps the HUD money at
   * `hold.money` and holds back achievements until `reveal()` is called once the player has seen the outcome.
   */
  commit({ silentRender = false, hold = null } = {}) {
    if (hold) {
      app.moneyHold = hold.money;
      save(app.state, storage);
      if (silentRender) renderTopbar();
      else app.render();
      return;
    }
    app.moneyHold = null;
    // Fighters holding every home-world and food-world trophy receive the mysterious letter.
    for (const f of app.state.lab.fries) {
      if (letterEligible(app.state, f)) {
        f.letter = true;
        toast(
          `${icon('scroll')} A mysterious letter arrived for <b>${esc(f.name)}</b>. Open it in the Lab.`,
          'achieve',
          5000,
        );
      }
    }
    save(app.state, storage);
    for (const a of checkAchievements(app.state)) {
      setTimeout(() => sfx('achievement'), 700);
      toast(
        `<span class="toast-ach">${achievementIcon(a)}<span><b>Achievement unlocked:</b> ${esc(a.name)}<br><small>${esc(a.desc)}</small></span></span>`,
        'achieve',
        4500,
      );
      try {
        steam?.unlockAchievement?.(a.id);
      } catch {
        /* optional */
      }
    }
    if (silentRender) renderTopbar();
    else app.render();
  },

  /** The battle is over: show the real money (with a little pop) and any achievements earned. */
  reveal({ silentRender = true } = {}) {
    const gained = app.moneyHold != null && app.state.money > app.moneyHold;
    app.commit({ silentRender });
    if (gained) $('#topbar .money')?.classList.add('pay');
  },

  rebuildKitchen() {
    app.kitchen = createKitchen(app.state, app.rng);
    app.kitchen.hand.forEach((c) => app.newDrawn.add(c.uid));
  },

  addCardsToKitchen(ids) {
    addToKitchen(app.kitchen, ids);
  },
};

let shownBackdrop = null;
/** Changes the scene behind the screen. It stays put while a screen redraws itself. */
function setBackdrop(screen) {
  if (shownBackdrop === screen) return;
  shownBackdrop = screen;
  const el = $('#backdrop');
  el.className = `backdrop backdrop-${screen}`;
  el.innerHTML = backdrop(screen);
}

/** The top bar: money and screen tabs. */
function renderTopbar() {
  const s = app.state;
  const n = discoveredCount(s);
  const nav = Object.entries(SCREENS)
    .map(([id, scr]) => {
      const locked = isLocked(scr);
      if (scr.hidden && locked) return '';
      return `<button class="nav ${app.screen === id ? 'on' : ''} ${locked ? 'locked' : ''}" data-go="${id}"><span>${icon(scr.icon)}${locked ? icon('lock', 'nav-lock') : ''}</span><em>${scr.label}</em></button>`;
    })
    .join('');
  $('#topbar').innerHTML = `
    <button class="logo" id="logoBtn" title="Main menu"><span>French</span> <span>Fried!</span></button>
    <nav>${nav}</nav>
    <div class="hud">
      <div class="money" title="Money">${fmt(app.moneyHold ?? s.money)}</div>
      <div class="found" title="Recipes discovered">${icon('book')}${n.toLocaleString()}<small>/${TOTAL_RECIPES.toLocaleString()}</small></div>
      <button class="icon-btn" id="settingsBtn" title="Settings">${icon('gear')}</button>
    </div>`;
  $$('[data-go]').forEach((b) => (b.onclick = () => app.go(b.dataset.go)));
  $('#logoBtn').onclick = () => {
    app.screen = 'title';
    app.render();
  };
  $('#settingsBtn').onclick = openSettings;
}

/** The title screen. */
function renderTitle() {
  $('#topbar').innerHTML = '';
  const root = $('#screen');
  root.className = 'screen screen-title';
  const hasSave = discoveredCount(app.state) > 0 || app.state.stats.cooks > 0;
  const boats = [
    ['truffleoil', 'parmesan', 'crown', 'sunglasses'],
    ['chili', 'cheddar', 'bacon', 'cowboyhat'],
    ['ketchup', 'mustard'],
  ];
  const mascot = (f) => renderFryGuy({ name: '', traits: [], titles: [], hue: 44, ...f }, { mood: 'happy' });
  root.innerHTML = `<div class="title">
    <div class="stand">
      <div class="sign">
        <h1 class="title-logo"><span>French</span> <span>Fried!</span></h1>
        <div class="bulbs" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
      </div>
      ${awningSvg()}
      <div class="stand-window">${boats.map((ids, i) => `<div class="tb tb${i}">${renderBoat(ids)}</div>`).join('')}</div>
      <div class="stand-front">
        <p class="tagline">Discover all ${TOTAL_RECIPES.toLocaleString()} french fry recipes</p>
        <div class="title-menu">
          <button class="btn btn-fry" id="playBtn">${hasSave ? 'Continue' : 'Start Frying'}</button>
          <div class="title-more">
            <button class="btn" id="howBtn">How to Play</button>
            <button class="btn" id="achBtn">Achievements</button>
            <button class="btn" id="setBtn">Settings</button>
            ${steam?.quit ? '<button class="btn" id="quitBtn">Quit</button>' : ''}
          </div>
        </div>
      </div>
      <div class="mascot mascot-l">${mascot({ traits: ['curly'] })}</div>
      <div class="mascot mascot-r">${mascot({ species: 'burger', creature: 'doubledecker' })}</div>
    </div>
    <p class="title-note">v1.0 · Progress saves automatically</p>
  </div>`;
  $('#playBtn').onclick = () => {
    unlockAudio();
    if (!app.state.tutorialDone) {
      showHowTo(true);
      return;
    }
    app.go('kitchen');
  };
  $('#howBtn').onclick = () => showHowTo(false);
  $('#achBtn').onclick = showAchievements;
  $('#setBtn').onclick = openSettings;
  const q = $('#quitBtn');
  if (q) q.onclick = () => steam.quit();
}

/** The how-to-play screen. */
function showHowTo(firstTime) {
  openModal(
    `<h2>How to Play</h2>
    <ol class="howto">
      <li><b>Play ingredient cards</b> from your hand onto the fry boat (up to 5). Watch the toppings pile on!</li>
      <li>Hit <b>Fry It!</b> If the combo is a recipe you haven't found, you discover it and earn big money.</li>
      <li>Known recipes sell for cash. Duds become <i>Mystery Mush</i>, but you'll get a hint if you're close.</li>
      <li>Spend money on <b>card packs</b> in the Shop. New cards shuffle into your deck.</li>
      <li>Discover enough recipes to unlock <b>Premium Packs</b>, the <b>Thrift Store</b> (weird objects!), <b>The Lab</b> and <b>The Fryer</b>.</li>
      <li>Goal: discover all <b>${TOTAL_RECIPES.toLocaleString()}</b> recipes. Some are... unusual.</li>
    </ol>
    <p class="muted">Keys: <kbd>1</kbd>–<kbd>7</kbd> play cards · <kbd>Enter</kbd> fry · <kbd>Backspace</kbd> undo · <kbd>R</kbd> redraw · <kbd>A</kbd> cook best known · <kbd>Esc</kbd> close</p>
    <button class="btn btn-primary" data-close>${firstTime ? "Let's fry!" : 'Got it'}</button>`,
    {
      cls: 'center',
      onClose: () => {
        if (firstTime) {
          app.state.tutorialDone = true;
          app.commit({ silentRender: true });
          app.go('kitchen');
        }
      },
    },
  );
  $('[data-close]').onclick = closeModal;
}

/** The achievements list. */
function showAchievements() {
  const s = app.state;
  const done = ACHIEVEMENTS.filter((a) => s.achievements[a.id]).length;
  const groups = Object.entries(CATEGORY)
    .map(([key, c]) => {
      const list = ACHIEVEMENTS.filter((a) => a.cat === key);
      const got = list.filter((a) => s.achievements[a.id]).length;
      return `<h3 class="ach-cat" style="--cc:${c.color}">${c.name} <small>${got}/${list.length}</small></h3>
      <div class="ach-list">${list.map((a) => `<div class="ach ${s.achievements[a.id] ? 'got' : ''}">${achievementIcon(a, { locked: !s.achievements[a.id] })}<div><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div></div>`).join('')}</div>`;
    })
    .join('');
  openModal(
    `<h2>Achievements <small>${done}/${ACHIEVEMENTS.length}</small></h2>
    <div class="ach-progress"><i style="width:${(done / ACHIEVEMENTS.length) * 100}%"></i></div>${groups}`,
    { cls: 'wide ach-modal' },
  );
}

/** The settings screen. */
function openSettings() {
  const st = app.state.settings;
  openModal(
    `<h2>Settings</h2>
    <label class="setting"><input type="checkbox" id="sfxT" ${st.sfx ? 'checked' : ''}> Sound effects</label>
    <label class="setting"><input type="checkbox" id="musT" ${st.music ? 'checked' : ''}> Music</label>
    <label class="setting">Volume <input type="range" id="volR" min="0" max="1" step="0.05" value="${st.volume}"></label>
    ${
      difficultyUnlocked(app.state)
        ? `<label class="setting">Difficulty <select id="diffSel">${Object.entries(DIFFICULTY)
            .map(
              ([k, d]) =>
                `<option value="${k}" ${(st.difficulty || 'normal') === k ? 'selected' : ''}>${d.name} (foes ×${d.power}, prizes ×${d.reward})</option>`,
            )
            .join('')}</select></label>`
        : `<p class="muted small">${icon('lock')} Difficulty settings unlock when a fighter wins the Champions of the Universe.</p>`
    }
    <div class="row wrap center">
      <button class="btn small" id="fsBtn">Toggle Fullscreen</button>
      <button class="btn small" id="achBtn2">Achievements</button>
      <button class="btn small" id="howBtn2">How to Play</button>
    </div>
    <h3>Save data</h3>
    <div class="row wrap center">
      <button class="btn small" id="expBtn">Export save</button>
      <button class="btn small" id="impBtn">Import save</button>
      <button class="btn small danger" id="resetBtn">Reset progress</button>
    </div>
    <textarea id="saveBox" rows="3" placeholder="Save code appears here / paste one to import" hidden></textarea>
    <p class="muted small">French Fried! v1.0. All art and audio generated in code.</p>`,
    { cls: 'center' },
  );
  const apply = () => {
    configureAudio(st);
    save(app.state, storage);
  };
  $('#sfxT').onchange = (e) => {
    st.sfx = e.target.checked;
    apply();
  };
  $('#musT').onchange = (e) => {
    st.music = e.target.checked;
    unlockAudio();
    apply();
  };
  $('#volR').oninput = (e) => {
    st.volume = +e.target.value;
    apply();
  };
  const ds = $('#diffSel');
  if (ds)
    ds.onchange = (e) => {
      st.difficulty = e.target.value;
      apply();
      toast(`Difficulty set to ${DIFFICULTY[st.difficulty].name}.`, 'info');
    };
  $('#fsBtn').onclick = toggleFullscreen;
  $('#achBtn2').onclick = showAchievements;
  $('#howBtn2').onclick = () => showHowTo(false);
  const box = $('#saveBox');
  $('#expBtn').onclick = () => {
    box.hidden = false;
    box.value = exportSave(app.state);
    box.select();
    navigator.clipboard?.writeText(box.value).then(
      () => toast('Save code copied!', 'good'),
      () => toast('Select the code above and copy it.', 'info'),
    );
  };
  $('#impBtn').onclick = () => {
    if (box.hidden || !box.value.trim()) {
      box.hidden = false;
      box.focus();
      toast('Paste a save code, then press Import again.', 'info');
      return;
    }
    try {
      app.state = importSave(box.value);
      app.rebuildKitchen();
      closeModal();
      app.commit();
      toast('Save imported!', 'good');
    } catch {
      toast('That save code is invalid.', 'warn');
    }
  };
  $('#resetBtn').onclick = () => {
    openModal(
      `<h2>Reset everything?</h2><p>All recipes, cards, fries and money will be lost.</p><div class="row center"><button class="btn" data-close>Cancel</button><button class="btn danger" id="yesReset">Reset</button></div>`,
      { cls: 'center' },
    );
    $('[data-close]').onclick = closeModal;
    $('#yesReset').onclick = () => {
      app.state = defaultState();
      app.rebuildKitchen();
      closeModal();
      save(app.state, storage);
      app.screen = 'title';
      app.render();
    };
  };
}

/** Toggles fullscreen. */
function toggleFullscreen() {
  if (steam?.toggleFullscreen) return steam.toggleFullscreen();
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}

/** Keyboard shortcuts. */
function onKey(e) {
  if (e.key === 'Escape') {
    if (modalOpen()) closeModal();
    return;
  }
  if (e.key === 'F11') {
    e.preventDefault();
    toggleFullscreen();
    return;
  }
  if (modalOpen() || /input|textarea/i.test(e.target.tagName)) return;
  if (app.screen === 'kitchen' && kitchenKeys(app, e)) e.preventDefault();
}

/** Starts the game. */
function boot() {
  configureAudio(app.state.settings);
  tickThrift(app.state, app.rng);
  app.rebuildKitchen();
  app.render();
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', () => unlockAudio(), { once: true });
  setInterval(() => thriftTick(app), 1000);
  window.addEventListener('beforeunload', () => save(app.state, storage));
  globalThis.__frenchFried = app; // handy for debugging & automated tests
}

boot();
