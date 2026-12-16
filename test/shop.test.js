import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ITEMS, KINDS, MY_KINDS, WORN } from '../src/data/shop.js';
import { WORDS } from '../src/data/words.js';

const art = readFileSync(new URL('../src/data/art.svg', import.meta.url), 'utf8');

test('every item has a picture, a name, a price and a tab to find it in', () => {
  for (const [k, [tab, price, box, kind]] of Object.entries(ITEMS)) {
    assert.ok(art.includes(`id="d-${k}"`), k + ' picture');
    assert.ok(WORDS[k], k + ' name');
    assert.ok(price > 0 && box.split(' ').length === 4, k);
    assert.ok((tab === 'me' ? MY_KINDS : KINDS).some(([x]) => x === kind), k + ' kind');
    assert.equal(WORN.includes(k), tab === 'me', k + ' is drawn on the player');
  }
  for (const [, word] of [...KINDS, ...MY_KINDS]) assert.ok(WORDS[word], word);
});
