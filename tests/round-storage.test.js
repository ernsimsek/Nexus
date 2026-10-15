import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDecks, saveDecks } from '../src/game/session/deckStorage.js';
import { loadMatchHistory } from '../src/game/session/matchHistory.js';
import { hasCompletedTutorial } from '../src/game/session/tutorialStorage.js';
import { SAMPLE_DECKS } from '../src/lib/gameData.js';
test('new rules isolate old decks, history and tutorial while preserving old records', () => {
  const old = new Map([
    ['nexus.decks.v2', JSON.stringify({ schemaVersion: 2, data: [{ id: 'old', name: 'Mana deck', cards: ['c004'] }] })],
    ['nexus.matches.v2', JSON.stringify({ schemaVersion: 2, data: [{ id: 'old', result: 'victory' }] })],
    ['nexus.tutorial.v2', JSON.stringify({ schemaVersion: 2, data: true })],
  ]);
  const values = new Map(old);
  const storage = { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value) };
  assert.deepEqual(loadDecks(storage), SAMPLE_DECKS);
  assert.deepEqual(loadMatchHistory(storage), []);
  assert.equal(hasCompletedTutorial(storage), false);
  saveDecks(SAMPLE_DECKS, storage);
  for (const [key, value] of old) assert.equal(values.get(key), value);
});
