import { SAMPLE_DECKS, getCardById } from '@/lib/gameData';
import { readVersionedStorage, writeVersionedStorage } from './versionedStorage.js';

const STORAGE_KEY = 'nexus.rounds.decks.v3';
const LEGACY_KEY = 'nexus.rounds.decks.v2';

function getBrowserStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

function isDeck(value) {
  return Boolean(value && typeof value.id === 'string' && value.id.length > 0 && value.id.length <= 100
    && typeof value.name === 'string' && value.name.length <= 80
    && (value.description === undefined || (typeof value.description === 'string' && value.description.length <= 300))
    && Array.isArray(value.cards) && value.cards.length <= 20 && value.cards.every(id => typeof id === 'string' && getCardById(id)));
}
const copyDeck = ({ id, name, cards, description }) => ({ id, name, cards: [...cards], ...(description === undefined ? {} : { description }) });
function normalizeDecks(parsed) {
  const seen = new Set();
  return parsed.filter(isDeck).filter(deck => { if (seen.has(deck.id)) return false; seen.add(deck.id); return true; }).slice(0, 100).map(copyDeck);
}

export function loadDecks(storage = getBrowserStorage()) {
  const fallback = SAMPLE_DECKS.map(deck => ({ ...deck, cards: [...deck.cards] }));
  return readVersionedStorage(storage, STORAGE_KEY, LEGACY_KEY, (parsed) => Array.isArray(parsed)
    ? normalizeDecks(parsed) : fallback, fallback);
}

export function saveDecks(decks, storage = getBrowserStorage()) {
  try {
    if (!Array.isArray(decks) || decks.length > 100 || !decks.every(isDeck)) return false;
    return writeVersionedStorage(storage, STORAGE_KEY, normalizeDecks(decks));
  } catch {
    return false;
  }
}

export function upsertDeck(decks, incomingDeck) {
  if (!isDeck(incomingDeck)) return decks;
  const existingIndex = decks.findIndex(deck => deck.id === incomingDeck.id);
  if (existingIndex < 0) return decks.length >= 100 ? decks : [...decks, copyDeck(incomingDeck)];
  return decks.map((deck, index) => index === existingIndex
    ? copyDeck(incomingDeck)
    : deck);
}
