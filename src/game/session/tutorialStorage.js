import { readVersionedStorage, writeVersionedStorage } from './versionedStorage.js';

const STORAGE_KEY = 'nexus.rounds.tutorial.v3';
const LEGACY_KEY = 'nexus.rounds.tutorial.v2';

function getBrowserStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function hasCompletedTutorial(storage = getBrowserStorage()) {
  return readVersionedStorage(storage, STORAGE_KEY, LEGACY_KEY, value => value === true || value === 'complete', false);
}

export function completeTutorial(storage = getBrowserStorage()) {
  try {
    return writeVersionedStorage(storage, STORAGE_KEY, true);
  } catch {
    return false;
  }
}
