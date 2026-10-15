import { readVersionedStorage, writeVersionedStorage } from './versionedStorage.js';

const STORAGE_KEY = 'nexus.settings.v2';
const LEGACY_KEY = 'nexus.settings.v1';

export const DEFAULT_SETTINGS = {
  particleEffects: true,
  glowEffects: true,
  cardAnimations: true,
  reducedMotion: false,
};

function getBrowserStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function loadSettings(storage = getBrowserStorage()) {
  const fallback = { ...DEFAULT_SETTINGS };
  return readVersionedStorage(storage, STORAGE_KEY, LEGACY_KEY, parsed => ({
      particleEffects: typeof parsed?.particleEffects === 'boolean' ? parsed.particleEffects : DEFAULT_SETTINGS.particleEffects,
      glowEffects: typeof parsed?.glowEffects === 'boolean' ? parsed.glowEffects : DEFAULT_SETTINGS.glowEffects,
      cardAnimations: typeof parsed?.cardAnimations === 'boolean' ? parsed.cardAnimations : DEFAULT_SETTINGS.cardAnimations,
      reducedMotion: typeof parsed?.reducedMotion === 'boolean' ? parsed.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
    }), fallback);
}

export function saveSettings(settings, storage = getBrowserStorage()) {
  try {
    return writeVersionedStorage(storage, STORAGE_KEY, settings);
  } catch {
    return false;
  }
}
