// The whole state of the app, kept on this phone in localStorage.
// S is the player who is logged in. Everyone who has logged out is in `players`.
import { useSyncExternalStore } from 'react';
import { WORDS } from '../data/words.js';
import { BLOOMS, ITEMS, SEEDS } from '../data/shop.js';
import { newPuzzle } from './moves.js';

const KEY = 'mindgarden-1', PLAYERS = 'mindgarden-players';
/** Open the site with ?preview to get the "skip to tomorrow" button and all levels. */
export const PREVIEW = new URLSearchParams(location.search).has('preview');

const fresh = () => ({
  lang: (navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en',
  leaves: 10, coins: 0, // enough for a first marigold
  skipped: 0, // days skipped with ?preview
  lvl: { sudoku: 1, pairs: 1, next: 1, sums: 1, steps: 1, grid: 1, mirror: 1, order: 1, sort: 1, mjtable: 1, mjpairs: 1, mjhand: 1 },
  beds: [], // { k: flower, w: days watered, last: day last watered, got: coins collected }
  owned: ['curtains', 'rug', 'glasses'], on: ['curtains', 'rug'],
  id: '', me: null, form: { name: '', age: '', gender: '', avatar: '' }, missing: '',
  screen: 'login', from: 'home', editFrom: 'settings', game: 'sudoku', pick: 1, tab: 'house', kind: 'curtain', myKind: 'hat',
  note: null, got: 0, winArt: 'lotus', P: null, day: 0
});

export const S = fresh();
let players = [];
try { players = JSON.parse(localStorage.getItem(PLAYERS) || '[]'); } catch { /* nobody kept */ }
/** Players who can log in again, the latest one first. */
export const others = () => players.filter((p) => p.id !== S.id);

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
try {
  const kept = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (kept) {
    Object.assign(S, kept, { lvl: { ...S.lvl, ...kept.lvl }, note: null, missing: '' });
    const unfinished = S.screen === 'play' && S.P;
    if (S.me && S.day !== realDay() && !unfinished) S.screen = 'home';
  }
} catch { /* nothing kept, or storage is off: start fresh */ }
if (S.me && !S.id) S.id = newId(); // saved before there were several players
if (!S.me && !['lang', 'login', 'players'].includes(S.screen)) S.screen = 'login';
if (!S.me && S.screen === 'login' && players.length) S.screen = 'players';
if (S.screen === 'play' && !S.P) S.screen = 'levels';

// ---------- saving and redrawing ----------
let version = 0;
const watchers = new Set();
export function save() {
  S.day = realDay();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage is off: keep playing */ }
  redraw();
}
function redraw() { version++; watchers.forEach((f) => f()); }
export const useStore = () => useSyncExternalStore((f) => { watchers.add(f); return () => watchers.delete(f); }, () => version);
/** Wraps a change so that it is saved and drawn. */
export const act = (f) => (...args) => { f(...args); save(); };

// ---------- days ----------
export function realDay() { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
export const today = () => realDay() + S.skipped;
// A phone often keeps the page open overnight: draw again when it is looked at.
document.addEventListener('visibilitychange', () => { if (!document.hidden) redraw(); });

// ---------- words ----------
export function t(key, ...args) {
  const w = WORDS[key];
  return w ? w[S.lang === 'th' ? 1 : 0].replace(/\{(\d)\}/g, (m, i) => args[+i]) : String(key);
}
/** A message is [word key, ...values], where a value can be a word key too. */
export const say = (m) => (m ? t(m[0], ...m.slice(1).map((x) => (Object.hasOwn(WORDS, x) ? t(x) : x))) : '');

// ---------- moving between screens ----------
// The browser's history is kept as deep as the screen, so the phone's own
// Back button always goes one screen up and leaves the app only from home.
const parent = (screen) => ({ levels: 'home', play: 'levels', win: 'home', shop: 'home', house: 'home', settings: 'home', lang: S.from, login: S.me ? S.editFrom : players.length ? 'players' : null })[screen] || null;
const depth = (screen) => { let n = 0; for (let p = parent(screen); p && n < 5; p = parent(p)) n++; return n; };
// history.go() answers later, with a popstate event. Until then (moving) nothing
// else may touch the history; the event brings it up to date with the screen.
let moving = false;
const here = () => history.state?.depth || 0;

function syncHistory() {
  if (moving) return;
  const want = depth(S.screen);
  if (want < here()) { moving = true; history.go(want - here()); return; }
  for (let d = here(); d < want; d++) history.pushState({ depth: d + 1 }, '');
}
function show(screen) { S.screen = screen; S.note = null; if (screen !== 'play') S.P = null; save(); window.scrollTo(0, 0); }

export function go(screen) {
  if (screen === 'lang') S.from = S.screen;
  show(screen);
  syncHistory();
}
window.addEventListener('popstate', () => {
  if (moving) { moving = false; return syncHistory(); }
  const now = depth(S.screen);
  if (here() > now) return syncHistory(); // the Forward button: stay here
  let screen = S.screen;
  for (let n = now; n > here(); n--) screen = parent(screen);
  if (screen !== S.screen) show(screen);
});
history.scrollRestoration = 'manual';
syncHistory();

// ---------- details ----------
export function editMe() { S.form = { ...S.me }; S.missing = ''; S.editFrom = S.screen; go('login'); }
export const leaveLogin = () => go(S.me ? S.editFrom : 'players');
export function saveMe() {
  const f = S.form, age = +f.age;
  S.missing = !f.name.trim() ? 'lName' : !(age >= 1 && age <= 120) ? 'lAge' : !f.gender ? 'lGender' : !f.avatar ? 'lAvatar' : '';
  if (S.missing) return save();
  const editing = !!S.me;
  S.me = { ...f, name: f.name.trim() };
  if (!editing) { S.id = newId(); return go('home'); }
  go(S.editFrom);
  S.note = ['saved'];
  save();
}

// ---------- players ----------
export function logOut() {
  players = [{ ...S, screen: 'home', note: null, P: null }, ...others()];
  try { localStorage.setItem(PLAYERS, JSON.stringify(players)); } catch { /* storage is off */ }
  Object.assign(S, fresh(), { lang: S.lang });
  go('players');
}
export function logIn(id) {
  const p = structuredClone(players.find((x) => x.id === id)), start = fresh();
  Object.assign(S, start, p, { lvl: { ...start.lvl, ...p.lvl } });
  go('home');
}
export function newPlayer() { Object.assign(S, fresh(), { lang: S.lang }); go('login'); }

// ---------- puzzles ----------
export const reward = (level) => 5 + level * 5;
export const openLevels = (game) => (PREVIEW ? 9 : S.lvl[game]);
export function chooseGame(game) { S.game = game; S.pick = S.lvl[game]; go('levels'); }
export function play(level = S.pick) { S.pick = level; S.P = newPuzzle(S.game, level); go('play'); }
export function finish() {
  S.got = reward(S.pick); S.leaves += S.got;
  S.winArt = BLOOMS[Math.floor(Math.random() * BLOOMS.length)];
  if (S.lvl[S.game] === S.pick && S.pick < 9) S.lvl[S.game]++;
  go('win');
}

// ---------- garden ----------
export const full = (b) => b.w >= SEEDS[b.k][0];
export const thirsty = (b) => !full(b) && b.last < today();
export const ready = (b) => full(b) && !b.got;
function water(b) { b.w++; b.last = today(); S.note = full(b) ? ['gBloom', b.k] : ['gWatered']; }
export const waterAll = act(() => S.beds.filter(thirsty).forEach(water));
export const tapBed = act((b) => {
  if (b.got) S.note = ['gStays', b.k];
  else if (full(b)) { const coins = SEEDS[b.k][2]; S.coins += coins; b.got = true; S.note = ['gCoins', coins]; }
  else if (thirsty(b)) water(b);
  else S.note = ['gAlready'];
});
export const skipDay = act(() => { S.skipped++; S.note = ['gNewDay']; });
export function buySeed(k) {
  const price = SEEDS[k][1];
  if (S.leaves < price) { S.note = ['sMore', price - S.leaves]; return save(); }
  S.leaves -= price;
  S.beds.push({ k, w: 0, last: today() - 1 });
  S.tab = 'garden';
  go('house');
  S.note = ['gPlanted', k];
  save();
}

// ---------- house ----------
export const setTab = act((tab) => { S.tab = tab; S.note = null; });
export const setKind = act((kind) => { S[S.tab === 'me' ? 'myKind' : 'kind'] = kind; S.note = null; });
function wear(k) {
  const kind = ITEMS[k][3];
  S.on = [...S.on.filter((x) => !kind || kind === 'more' || kind === 'extra' || ITEMS[x][3] !== kind), k];
}
export const useItem = act((k) => {
  const price = ITEMS[k][1];
  S.note = null;
  if (S.on.includes(k)) S.on = S.on.filter((x) => x !== k);
  else if (S.owned.includes(k)) wear(k);
  else if (S.coins < price) S.note = ['hMore', price - S.coins];
  else { S.coins -= price; S.owned.push(k); wear(k); S.note = ['hNew', k]; }
});
