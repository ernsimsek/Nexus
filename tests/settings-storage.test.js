import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../src/game/session/settingsStorage.js';

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem() { return value; },
    setItem(_key, nextValue) { value = nextValue; },
  };
}

test('visual settings persist across reloads', () => {
  const storage = createStorage();
  const changed = { ...DEFAULT_SETTINGS, particleEffects: false, reducedMotion: true };

  assert.equal(saveSettings(changed, storage), true);
  assert.deepEqual(loadSettings(storage), changed);
});

test('settings restore defaults for missing, malformed, and unknown fields', () => {
  assert.deepEqual(loadSettings(createStorage()), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(createStorage('{bad')), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(createStorage(JSON.stringify({ glowEffects: false, unknown: true }))), {
    ...DEFAULT_SETTINGS,
    glowEffects: false,
  });
});

test('settings migrate from the v1 key into the versioned v2 record', () => {
  const storage = {
    values: new Map([['nexus.settings.v1', JSON.stringify({ ...DEFAULT_SETTINGS, glowEffects: false })]]),
    getItem(key) { return this.values.get(key) ?? null; },
    setItem(key, value) { this.values.set(key, value); },
  };
  assert.equal(loadSettings(storage).glowEffects, false);
  assert.deepEqual(JSON.parse(storage.values.get('nexus.settings.v2')), {
    schemaVersion: 2,
    data: { ...DEFAULT_SETTINGS, glowEffects: false },
  });
});
