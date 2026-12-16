// What happens when the player taps something in a puzzle.
// P is the puzzle being played. Messages are [word key, ...values].
import { ROUNDS } from '../data/levels.js';
import { makeRound } from './puzzles.js';
import { findPair, isFree, mix } from './mahjong.js';

const tell = (P, kind, ...msg) => { P.kind = kind; P.msg = msg; };
const quiet = (P) => { P.kind = ''; P.msg = null; };
const won = (P) => { P.done = true; if (P.round === ROUNDS[P.game]) P.all = true; };

export function newPuzzle(game, level) {
  const P = { game, level, round: 1, all: false };
  return startRound(P);
}

function startRound(P) {
  return Object.assign(P, { done: false, msg: null, kind: '' }, makeRound(P.game, P.level));
}

export function nextRound(P) { P.round++; startRound(P); }

// ---------- sudoku ----------
function settle(P, ...msg) {
  if (P.val.every((v, i) => v === P.sol[i])) { tell(P, 'good', 'all'); P.at = -1; won(P); } else tell(P, 'good', ...msg);
}
export function pickCell(P, i) { if (P.done) return; P.at = i; quiet(P); }
export function enterDigit(P, v) {
  const i = P.at;
  if (i < 0 || P.given[i] || P.val[i] === P.sol[i]) return tell(P, '', 'mFull');
  P.val[i] = v;
  if (v === P.sol[i]) settle(P, 'good'); else tell(P, 'bad', 'bad');
}

// ---------- find the pairs ----------
function coverMisses(P) {
  if (!P.miss) return;
  P.turned.forEach((x) => { P.tiles[x].open = false; });
  P.turned = []; P.miss = false;
}
export function turnTile(P, i) {
  const tile = P.tiles[i];
  if (P.done || tile.found) return;
  P.mark = [];
  coverMisses(P);
  if (tile.open) return;
  tile.open = true; P.turned.push(i);
  if (P.tiles[P.turned[0]].f !== tile.f) { P.miss = true; return tell(P, 'bad', 'bad'); }
  if (P.turned.length < P.k) return quiet(P);
  P.turned.forEach((x) => { P.tiles[x].found = true; });
  P.turned = [];
  if (P.tiles.every((x) => x.found)) { tell(P, 'good', 'all'); won(P); } else if (P.game === 'mjpairs') tell(P, 'good', P.k === 3 ? 'mjTrio' : 'mjPair', 'm-' + tile.f); else tell(P, 'good', P.k === 3 ? 'trio' : 'pair');
}

// ---------- what comes next, number steps, finish the grid ----------
export function choose(P, option) {
  if (P.done) return;
  if (option !== P.row[P.gaps[0]]) { P.out.push(option); return tell(P, 'bad', 'bad'); }
  P.filled.push(P.gaps.shift()); P.out = [];
  tell(P, 'good', 'good');
  if (!P.gaps.length) won(P);
}

// ---------- remember the order, put in order ----------
export function tapNext(P, i) {
  const at = P.seq.indexOf(P.items[i]);
  if (P.done || (at >= 0 && at < P.at)) return;
  P.mark = -1;
  if (at !== P.at) { P.wrong = i; return tell(P, 'bad', 'bad'); }
  P.at++; P.wrong = -1;
  tell(P, 'good', 'good');
  if (P.at === P.seq.length) won(P);
}

// ---------- mirror the pattern ----------
export function place(P, i) {
  if (P.done || P.put.includes(i)) return;
  P.mark = -1;
  if (!P.want.includes(i)) { P.wrong = i; return tell(P, 'bad', 'bad'); }
  P.put.push(i); P.wrong = -1;
  tell(P, 'good', 'good');
  if (P.put.length === P.want.length) won(P);
}

// ---------- make the total ----------
export function addNumber(P, i) {
  if (P.done) return;
  if (P.sel.includes(i)) P.sel = P.sel.filter((x) => x !== i);
  else P.sel = P.sel.length === P.k ? [i] : [...P.sel, i];
  quiet(P);
  if (P.sel.length < P.k) return;
  if (P.sel.reduce((a, x) => a + P.nums[x], 0) === P.goal) { tell(P, 'good', 'good'); won(P); } else tell(P, 'bad', 'bad');
}

// ---------- mahjong: take pairs from the table ----------
export function takeTile(P, i) {
  const tile = P.tiles[i], first = P.tiles[P.at];
  if (P.done || tile.gone) return;
  P.mark = [];
  if (!isFree(P.tiles, i)) return tell(P, '', 'mjHeld');
  if (i === P.at) { P.at = -1; return quiet(P); }
  if (!first) { P.at = i; return quiet(P); }
  if (first.f !== tile.f) { P.at = i; return tell(P, 'bad', 'mjDiffer'); }
  first.gone = tile.gone = true; P.at = -1;
  if (P.tiles.every((x) => x.gone)) { tell(P, 'good', 'mjClear'); return won(P); }
  if (findPair(P.tiles)) return tell(P, 'good', 'mjPair', 'm-' + tile.f);
  mix(P.tiles, P.cols);
  tell(P, 'good', 'mjMixed');
}

// ---------- mahjong: which tile was it ----------
export function nameTile(P, f) {
  choose(P, f);
  if (P.kind === 'good') tell(P, 'good', 'mjWas', 'm-' + f);
}

// ---------- hints ----------
const hintOption = (word) => (P) => {
  const out = P.options.find((x) => x !== P.row[P.gaps[0]] && !P.out.includes(x));
  if (out !== undefined) { P.out.push(out); tell(P, '', word); }
};
const hintTap = (P) => { P.mark = P.items.indexOf(P.seq[P.at]); P.wrong = -1; tell(P, '', 'hTap'); };
function hintPairs(P) {
  coverMisses(P);
  const f = P.tiles[P.turned.length ? P.turned[0] : P.tiles.findIndex((x) => !x.found)].f;
  P.mark = P.tiles.map((x, i) => i).filter((i) => P.tiles[i].f === f);
  tell(P, '', P.game === 'mjpairs' ? 'mjHint' : 'hPairs');
}
const HINTS = {
  sudoku(P) {
    let i = P.at;
    if (i < 0 || P.val[i] === P.sol[i]) i = P.val.findIndex((v, x) => v !== P.sol[x]);
    P.at = i; P.val[i] = P.sol[i];
    settle(P, 'hSudoku', P.sol[i]);
  },
  pairs: hintPairs, mjpairs: hintPairs, mjhand: hintOption('hNumber'),
  mjtable(P) { P.mark = findPair(P.tiles); P.at = -1; tell(P, '', 'mjHint'); },
  next: hintOption('hNext'), grid: hintOption('hNext'), steps: hintOption('hNumber'),
  order: hintTap, sort: hintTap,
  mirror(P) { P.mark = P.want.find((i) => !P.put.includes(i)); P.wrong = -1; tell(P, '', 'hTap'); },
  sums(P) { P.sel = [P.key[0]]; tell(P, '', 'hSums', P.nums[P.key[0]]); }
};
export function hint(P) { if (!P.done) HINTS[P.game](P); }
