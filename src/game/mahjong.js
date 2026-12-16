// Mahjong tiles and the stacked layout. Pure functions, like puzzles.js.
// Tiles: c1-c9 characters, d1-d9 circles, b1-b9 bamboo, we ws ww wn winds,
// rr rg rw dragons, fo fl fm fp flowers. Their pictures are in mahjong.svg.
import { shuffle } from './puzzles.js';

const suit = (s) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => s + n);
const HONOURS = ['we', 'ws', 'ww', 'wn', 'rr', 'rg', 'rw'], FLOWERS = ['fo', 'fl', 'fm', 'fp'];
export const TILES = [...suit('c'), ...suit('d'), ...suit('b'), ...HONOURS, ...FLOWERS];

/** easy: tiles that look very different. all: any tile. suit: one family, so they look alike. */
export function pool(kind, rnd) {
  if (kind === 'easy') return shuffle([...HONOURS, ...FLOWERS, 'b1', 'd1'], rnd);
  if (kind === 'suit') return shuffle(suit('cdb'[Math.floor(rnd() * 3)]), rnd);
  return shuffle(TILES.slice(), rnd);
}

// ---------- the stacked layout ----------
// A tile is 2 wide and 2 high, so that one can lie across the corners of four others.
const over = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;

/** A tile can be taken if nothing lies on it and its left or right side is open. */
export function isFree(tiles, i) {
  const a = tiles[i], rest = tiles.filter((b, j) => j !== i && !b.gone);
  if (a.gone || rest.some((b) => b.z > a.z && over(a, b))) return false;
  const beside = (d) => rest.some((b) => b.z === a.z && b.x === a.x + d && Math.abs(a.y - b.y) < 2);
  return !beside(-2) || !beside(2);
}

const freeOnes = (tiles) => tiles.map((_, i) => i).filter((i) => isFree(tiles, i));

/** Two tiles that are alike and can both be taken now, or null. */
export function findPair(tiles) {
  const free = freeOnes(tiles);
  for (const i of free) { const j = free.find((x) => x > i && tiles[x].f === tiles[i].f); if (j) return [i, j]; }
  return null;
}

/** Gives the tiles still on the table their faces by taking pairs away in a random order: that order always solves it. */
export function deal(tiles, faces, rnd) {
  for (let go = 0; go < 100; go++) {
    const left = tiles.map((x) => ({ ...x })), given = [];
    for (const f of shuffle(faces.slice(), rnd)) {
      const free = shuffle(freeOnes(left), rnd).slice(0, 2);
      if (free.length < 2) break;
      free.forEach((i) => { left[i].gone = true; given.push([i, f]); });
    }
    if (given.length === faces.length * 2) { given.forEach(([i, f]) => { tiles[i].f = f; }); return true; }
  }
  return false;
}

/** No pair can be taken any more: mix what is left so that it can be finished. */
export function mix(tiles, cols, rnd = Math.random) {
  const left = tiles.filter((x) => !x.gone), faces = [];
  left.map((x) => x.f).sort().forEach((f, i) => { if (i % 2) faces.push(f); });
  if (deal(tiles, faces, rnd)) return;
  left.forEach((x, i) => { x.z = 0; x.x = (i % cols) * 2; x.y = Math.floor(i / cols) * 2; }); // lay them flat, which always works
  deal(tiles, faces, rnd);
}

export function stack(layers, rnd) {
  const tiles = layers.flatMap(([x0, y0, cols, rows], z) =>
    Array.from({ length: cols * rows }, (_, i) => ({ x: x0 + (i % cols) * 2, y: y0 + Math.floor(i / cols) * 2, z, f: '', gone: false })));
  const pairs = tiles.length / 2, kinds = pool(pairs < 9 ? 'easy' : 'all', rnd).slice(0, Math.ceil(pairs * 2 / 3));
  deal(tiles, Array.from({ length: pairs }, (_, i) => kinds[i % kinds.length]), rnd);
  return tiles;
}

// ---------- a hand, as in the real game ----------
/** Sets of three (three alike, or three in a row) and, if the number asks for it, a pair. */
export function makeHand(n, rnd) {
  const used = {}, hand = [], take = (set) => {
    if (set.some((f) => (used[f] || 0) + set.filter((x) => x === f).length > 4)) return false;
    set.forEach((f) => { used[f] = (used[f] || 0) + 1; hand.push(f); });
    return true;
  };
  const pick = (a) => a[Math.floor(rnd() * a.length)], real = TILES.filter((f) => f[0] !== 'f');
  while (hand.length < n) {
    if (n - hand.length < 3) take(Array(n - hand.length).fill(pick(real)));
    else if (rnd() < 0.35) take(Array(3).fill(pick(real)));
    else { const s = pick(['c', 'd', 'b']), from = pick([1, 2, 3, 4, 5, 6, 7]); take([s + from, s + (from + 1), s + (from + 2)]); }
  }
  return hand;
}

/** Wrong answers: the closest relatives first, never a tile from the hand. */
export function lookalikes(f, hand, rnd) {
  const near = (x) => (x[0] === f[0] ? Math.abs((+x[1] || 0) - (+f[1] || 0)) : 20 + rnd());
  return shuffle(TILES.filter((x) => !hand.includes(x)), rnd).sort((a, b) => near(a) - near(b));
}
