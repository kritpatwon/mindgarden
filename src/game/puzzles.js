// Builds the puzzles. Pure functions: no screen, no saved state.
import { BLOOMS } from '../data/shop.js';
import { lookalikes, makeHand, pool, stack } from './mahjong.js';
import { GRID, MIRROR, MJHAND, MJPAIRS, MJTABLE, NEXT, ORDER, PAIRS, SORT, STEPS, SUDOKU, SUMS } from '../data/levels.js';

const range = (n) => [...Array(n).keys()];

export function shuffle(a, rnd = Math.random) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** One round of a game. level is 1 to 9. */
export function makeRound(game, level, rnd = Math.random) {
  return MAKERS[game](level - 1, rnd);
}

const MAKERS = {
  sudoku: (l, rnd) => makeSudoku(...SUDOKU[l], rnd),

  pairs(l, rnd) {
    const [n, k, cols] = PAIRS[l];
    const set = shuffle([...BLOOMS, 'leaf'], rnd).slice(0, n);
    const tiles = set.flatMap((f) => range(k).map(() => ({ f, open: false, found: false })));
    return { k, cols, tiles: shuffle(tiles, rnd), turned: [], miss: false, mark: [] };
  },

  next(l, rnd) {
    const [pattern, len, anywhere] = NEXT[l];
    const pool = shuffle(BLOOMS.slice(), rnd), flower = {};
    [...new Set(pattern)].forEach((letter, i) => { flower[letter] = pool[i]; });
    const row = range(len).map((i) => flower[pattern[i % pattern.length]]);
    const gap = anywhere ? len / 2 + Math.floor(rnd() * (len / 2)) : len - 1;
    return { row, cols: 4, gaps: [gap], filled: [], out: [], options: shuffle(pool.slice(0, l > 3 ? 6 : 3), rnd) };
  },

  sums(l, rnd) {
    const [k, max] = SUMS[l];
    const nums = max >= 9 ? shuffle(range(max), rnd).slice(0, 9).map((x) => x + 1) : range(9).map(() => 1 + Math.floor(rnd() * max));
    const key = shuffle(range(9), rnd).slice(0, k);
    return { nums, key, k, goal: key.reduce((a, i) => a + nums[i], 0), sel: [] };
  },

  steps(l, rnd) {
    const pick = (a, b) => a + Math.floor(rnd() * (b - a + 1)), kind = STEPS[l];
    let x = [pick(1, 9), pick(1, 9), pick(1, 6) * 5, pick(30, 40), pick(2, 12), pick(1, 3), pick(1, 9), pick(1, 9), pick(1, 3)][l];
    const step = [1, 2, 5, -pick(2, 4), pick(3, 4)][l], a = pick(1, 3), b = a + pick(2, 4), row = [x];
    for (let i = 1; i < 6; i++) {
      if (kind === 'up' || kind === 'down') x += step;
      if (kind === 'double') x *= 2;
      if (kind === 'turns') x += i % 2 ? a : b;
      if (kind === 'grow') x += i;
      if (kind === 'add') x = i === 1 ? x + pick(0, 2) : row[i - 1] + row[i - 2];
      row.push(x);
    }
    const gap = l < 4 ? 5 : pick(2, 5), n = l < 4 ? 3 : 6, right = row[gap];
    const near = shuffle([-3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8].map((d) => right + d).filter((v) => v > 0 && !row.includes(v)), rnd);
    return { row, cols: 3, gaps: [gap], filled: [], out: [], options: shuffle([right, ...near.slice(0, n - 1)], rnd) };
  },

  grid(l, rnd) {
    const [n, how, holes, choices] = GRID[l];
    const pool = shuffle(BLOOMS.slice(), rnd), rs = shuffle(range(n), rnd), cs = shuffle(range(n), rnd);
    const row = range(n * n).map((i) => {
      const r = Math.floor(i / n), c = i % n;
      return pool[how === 'row' ? r : how === 'col' ? c : (rs[r] + cs[c]) % n];
    });
    let gaps = how === 'mix' ? [] : [n * n - 1];
    // Take squares out only while every gap can still be worked out, one after another.
    for (let go = 0; go < 60 && gaps.length < holes; go++) {
      gaps = [];
      for (const i of shuffle(range(n * n), rnd)) {
        if (gaps.length === holes) break;
        const sees = (j) => j !== i && (Math.floor(j / n) === Math.floor(i / n) || j % n === i % n);
        const seen = new Set(row.filter((f, j) => sees(j) && !gaps.includes(j)));
        if (seen.size === n - 1) gaps.unshift(i);
      }
    }
    return { row, cols: n, gaps, filled: [], out: [], options: shuffle(pool.slice(0, choices), rnd) };
  },

  mirror(l, rnd) {
    const [rows, half, n] = MIRROR[l], left = shuffle(range(rows * half), rnd).slice(0, n);
    const want = left.map((i) => Math.floor(i / half) * half + half - 1 - (i % half));
    return { rows, half, f: shuffle(BLOOMS.slice(), rnd)[0], left, want, put: [], wrong: -1, mark: -1 };
  },

  order(l, rnd) {
    const [n, from] = ORDER[l], items = shuffle([...BLOOMS, 'leaf'], rnd).slice(0, from);
    return { items, seq: shuffle(items.slice(), rnd).slice(0, n), at: 0, wrong: -1, mark: -1, show: true };
  },

  sort(l, rnd) {
    const [n, max, down] = SORT[l], items = shuffle(range(max), rnd).slice(0, n).map((x) => x + 1);
    return { items, down, seq: items.slice().sort((a, b) => (down ? b - a : a - b)), at: 0, wrong: -1, mark: -1 };
  },

  mjtable(l, rnd) {
    const [, , cols, rows] = MJTABLE[l][0];
    return { cols, rows, tiles: stack(MJTABLE[l], rnd), at: -1, mark: [] };
  },

  mjpairs(l, rnd) {
    const [n, k, cols, kind] = MJPAIRS[l];
    const tiles = pool(kind, rnd).slice(0, n).flatMap((f) => range(k).map(() => ({ f, open: false, found: false })));
    return { k, cols, tiles: shuffle(tiles, rnd), turned: [], miss: false, mark: [] };
  },

  mjhand(l, rnd) {
    const [n, holes, choices, cols] = MJHAND[l], row = makeHand(n, rnd);
    const gaps = shuffle(range(n), rnd).slice(0, holes).sort((a, b) => a - b);
    const right = [...new Set(gaps.map((i) => row[i]))];
    const wrong = lookalikes(right[0], row, rnd).slice(0, choices - right.length);
    return { row, cols, gaps, filled: [], out: [], options: shuffle([...right, ...wrong], rnd), show: true };
  }
};

/** Counts the answers of an n by n sudoku (0 = empty), stopping at two. */
export function countAnswers(grid, n, br, bc) {
  const g = grid.slice(), R = Array(n).fill(0), C = Array(n).fill(0), B = Array(n).fill(0);
  const box = (i) => Math.floor(Math.floor(i / n) / br) * br + Math.floor((i % n) / bc);
  const flip = (i, v) => { R[Math.floor(i / n)] ^= 1 << v; C[i % n] ^= 1 << v; B[box(i)] ^= 1 << v; };
  g.forEach((v, i) => { if (v) flip(i, v); });
  let found = 0;
  const walk = () => {
    let best = -1, fewest = 99, options = null;
    for (let i = 0; i < g.length; i++) if (!g[i]) {
      const used = R[Math.floor(i / n)] | C[i % n] | B[box(i)], o = [];
      for (let v = 1; v <= n; v++) if (!(used & (1 << v))) o.push(v);
      if (o.length < fewest) { fewest = o.length; best = i; options = o; if (!fewest) return; }
    }
    if (best < 0) { found++; return; }
    for (const v of options) {
      g[best] = v; flip(best, v); walk();
      g[best] = 0; flip(best, v);
      if (found > 1) return;
    }
  };
  walk();
  return found;
}

function makeSudoku(n, br, bc, blanks, rnd) {
  const order = (group) => shuffle(range(n / group), rnd).flatMap((x) => shuffle(range(group), rnd).map((y) => x * group + y));
  const rows = order(br), cols = order(bc), digits = shuffle(range(n), rnd);
  const sol = rows.flatMap((r) => cols.map((c) => digits[(bc * (r % br) + Math.floor(r / br) + c) % n] + 1));
  const val = sol.slice();
  let left = blanks;
  for (const i of shuffle(range(n * n), rnd)) {
    if (!left) break;
    const v = val[i];
    val[i] = 0;
    if (countAnswers(val, n, br, bc) === 1) left--; else val[i] = v;
  }
  return { n, br, bc, sol, given: val.map((v) => !!v), val, at: val.indexOf(0) };
}
