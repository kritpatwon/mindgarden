import test from 'node:test';
import assert from 'node:assert/strict';
import { hz, makeTune } from '../src/game/tune.js';

// The same numbers every run, so a failure can be looked at again.
const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

test('hz turns a note number into a frequency', () => {
  assert.equal(hz(69), 440); // A4
  assert.equal(Math.round(hz(81)), 880); // an octave up
  assert.equal(hz(60), 440 / 2 ** (9 / 12)); // middle C
});

test('a tune is a short loop of seventh chords', () => {
  const tune = makeTune(seeded(7));
  assert.ok(Number.isInteger(tune.bpm) && tune.bpm >= 66 && tune.bpm <= 80, 'tempo ' + tune.bpm);
  assert.ok(tune.swing > 0 && tune.swing < 0.1, 'swing ' + tune.swing);
  assert.equal(tune.bars.length, 8);
  for (const bar of tune.bars) {
    assert.ok([0, 2, 5, 7, 9].includes(bar.degree), 'chord ' + bar.degree);
    assert.equal(bar.notes.length, 4); // root, third, fifth, seventh
    for (let i = 1; i < bar.notes.length; i++) assert.ok(bar.notes[i] > bar.notes[i - 1], 'chord notes rise');
    assert.ok(bar.notes[0] >= 60 && bar.notes[3] <= 82, 'chord sits near middle C');
    assert.equal(bar.bass, bar.notes[0] - 12);
    assert.equal(bar.melody.length, 8); // one chance to play on each eighth note
  }
});

test('every chord has the right third and seventh', () => {
  const { bars } = makeTune(seeded(3));
  const steps = (notes) => notes.slice(1).map((n) => n - notes[0]);
  for (const bar of bars) {
    const [third, fifth, seventh] = steps(bar.notes);
    assert.equal(fifth, 7);
    assert.equal(third, [0, 5, 7].includes(bar.degree) ? 4 : 3, 'major or minor third');
    assert.equal(seventh, bar.degree === 7 ? 10 : [0, 5].includes(bar.degree) ? 11 : 10, 'the seventh');
  }
});

test('melody notes come from the chord, an octave up', () => {
  const { bars } = makeTune(seeded(11));
  let played = 0;
  for (const bar of bars) {
    const pool = [bar.notes[0] + 12, bar.notes[1] + 12, bar.notes[2] + 12, bar.notes[0] + 14];
    for (const note of bar.melody) {
      if (note === null) continue;
      played++;
      assert.ok(pool.includes(note), note + ' in ' + pool);
    }
  }
  assert.ok(played > 10, 'the tune has some melody: ' + played);
});

test('every start is a different tune', () => {
  const a = JSON.stringify(makeTune(seeded(1)));
  const b = JSON.stringify(makeTune(seeded(2)));
  assert.notEqual(a, b);
});

test('a new tune can keep the key and tempo it was given', () => {
  const first = makeTune(seeded(5));
  const next = makeTune(seeded(6), first);
  assert.equal(next.tonic, first.tonic);
  assert.equal(next.bpm, first.bpm);
  assert.equal(next.swing, first.swing);
  assert.notEqual(JSON.stringify(next.bars), JSON.stringify(first.bars));
});
