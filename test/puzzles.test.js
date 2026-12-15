import test from 'node:test';
import assert from 'node:assert/strict';
import { countAnswers, makeRound } from '../src/game/puzzles.js';
import * as M from '../src/game/moves.js';
import { GROUPS, GRID, SUDOKU } from '../src/data/levels.js';
import { WORDS } from '../src/data/words.js';

const GAMES = GROUPS.flatMap((g) => g[1]), LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const solve = {
  sudoku: (P) => P.sol.forEach((v, i) => { if (!P.given[i]) { M.pickCell(P, i); M.enterDigit(P, v); } }),
  pairs: (P) => [...new Set(P.tiles.map((x) => x.f))].forEach((f) => P.tiles.forEach((x, i) => { if (x.f === f) M.turnTile(P, i); })),
  next: (P) => { while (P.gaps.length) M.choose(P, P.row[P.gaps[0]]); },
  sums: (P) => P.key.forEach((i) => M.addNumber(P, i)),
  mirror: (P) => P.want.forEach((i) => M.place(P, i)),
  order: (P) => P.seq.forEach((x) => M.tapNext(P, P.items.indexOf(x)))
};
solve.steps = solve.grid = solve.next; solve.sort = solve.order;

for (const game of GAMES) test(`${game}: every level can be finished`, () => {
  for (const level of LEVELS) for (let n = 0; n < 15; n++) {
    const P = M.newPuzzle(game, level);
    for (let go = 0; !P.all; go++) {
      assert.ok(go < 5);
      if (go) M.nextRound(P);
      solve[game](P);
      assert.ok(P.done, `level ${level}`);
    }
  }
});

for (const game of GAMES) test(`${game}: hints never break a puzzle`, () => {
  for (const level of LEVELS) {
    const P = M.newPuzzle(game, level);
    for (let i = 0; i < 100; i++) M.hint(P);
    if (P.done) continue;
    if (P.sel) P.sel = [];
    solve[game](P);
    assert.ok(P.done, `level ${level}`);
  }
});

test('the right answer is always offered once', () => {
  for (const game of ['next', 'steps', 'grid']) for (const level of LEVELS) for (let n = 0; n < 200; n++) {
    const P = makeRound(game, level);
    assert.equal(new Set(P.options).size, P.options.length);
    assert.equal(P.options.length, game === 'grid' ? GRID[level - 1][3] : level > 4 ? 6 : 3);
    P.gaps.forEach((g) => assert.ok(P.options.includes(P.row[g])));
    if (game === 'grid') assert.equal(P.gaps.length, GRID[level - 1][2]);
  }
});

test('sudoku has exactly one answer', () => {
  for (const level of LEVELS) for (let n = 0; n < 5; n++) {
    const P = makeRound('sudoku', level), [size, br, bc, blanks] = SUDOKU[level - 1];
    assert.equal(countAnswers(P.val, size, br, bc), 1);
    if (size < 9) assert.equal(P.val.filter((v) => !v).length, blanks);
  }
});

test('every word is in both languages', () => {
  for (const [key, w] of Object.entries(WORDS)) assert.ok(w.length === 2 && w[0] && /[฀-๿]|^\{/.test(w[1]), key);
});
