import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ALL_CARDS } from '../src/lib/gameData.js';
import { cardView, unitView } from '../src/game/domain/engine.js';

test('every card has a distinct, optimized local WebP illustration', () => {
  const hashes = new Set();
  for (const card of ALL_CARDS) {
    assert.match(card.art, /^\/art\/cards\/[a-z]\d{3}\.webp$/);
    const data = readFileSync(new URL(`../public${card.art}`, import.meta.url));
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', card.id);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', card.id);
    assert.ok(data.length < 200_000, `${card.id} should stay below 200 kB`);
    const hash = createHash('sha256').update(data).digest('hex');
    assert.ok(!hashes.has(hash), `${card.id} should have its own artwork`);
    hashes.add(hash);
    assert.equal(cardView({ definitionId: card.id, instanceId: 'hand' }).art, card.art);
    assert.equal(unitView({ definitionId: card.id, instanceId: 'board', row: 'melee' }).art, card.art);
  }
  assert.equal(hashes.size, ALL_CARDS.length);
});
