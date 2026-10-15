import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDecks, saveDecks, upsertDeck } from '../src/game/session/deckStorage.js';
import { SAMPLE_DECKS } from '../src/lib/gameData.js';

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem() { return value; },
    setItem(_key, nextValue) { value = nextValue; },
  };
}

test('saved decks survive a reload and copy their card lists', () => {
  const storage = createStorage();
  const decks = [{ id: 'custom', name: 'Custom', cards: ['c004'], description: 'Test deck' }];

  assert.equal(saveDecks(decks, storage), true);
  const loaded = loadDecks(storage);
  assert.deepEqual(loaded, decks);
  loaded[0].cards.push('c009');
  assert.deepEqual(decks[0].cards, ['c004']);
});

test('missing or malformed storage falls back to fresh sample decks', () => {
  const missing = loadDecks(createStorage());
  const malformed = loadDecks(createStorage('{broken json'));

  assert.deepEqual(missing, SAMPLE_DECKS);
  assert.deepEqual(malformed, SAMPLE_DECKS);
});

test('returning from a match updates the saved deck without dropping other decks', () => {
  const incoming = { id: 'd001', name: 'Renamed Aggro', cards: ['c004'], description: 'Edited' };
  const decks = upsertDeck(SAMPLE_DECKS, incoming);

  assert.equal(decks.length, SAMPLE_DECKS.length);
  assert.deepEqual(decks.find(deck => deck.id === incoming.id), incoming);
  assert.notEqual(decks.find(deck => deck.id === incoming.id), SAMPLE_DECKS[0]);
});

test('malformed card identifiers cannot enter the deck builder from local storage', () => {
  const entries = [null, {}, 'unknown', '__proto__', 'constructor'];
  for (const id of entries) {
    const storage = createStorage(JSON.stringify([{ id: 'bad', name: 'Bad', cards: [id] }]));
    assert.deepEqual(loadDecks(storage), []);
  }
});
