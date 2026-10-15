import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDecks } from '../src/game/session/deckStorage.js';
import { loadSettings, DEFAULT_SETTINGS } from '../src/game/session/settingsStorage.js';
import { readVersionedStorage } from '../src/game/session/versionedStorage.js';

function readOnlyLegacy(key, value) {
  return {
    getItem(name) { return name === key ? JSON.stringify(value) : null; },
    setItem() { throw new Error('Quota exceeded'); },
  };
}

test('legacy decks remain readable when migration cannot write to browser storage', () => {
  const decks = [{ id: 'custom', name: 'My preserved deck', cards: ['c004'] }];
  assert.deepEqual(loadDecks(readOnlyLegacy('nexus.rounds.decks.v2', decks)), decks);
});

test('legacy visual preferences survive a failed migration write', () => {
  const settings = { ...DEFAULT_SETTINGS, reducedMotion: true, particleEffects: false };
  assert.deepEqual(loadSettings(readOnlyLegacy('nexus.settings.v1', settings)), settings);
});

test('storage read failures still use the supplied safe fallback', () => {
  const fallback = ['safe'];
  const storage = { getItem() { throw new Error('Access blocked'); } };
  assert.equal(readVersionedStorage(storage, 'new', 'old', value => value, fallback), fallback);
});
