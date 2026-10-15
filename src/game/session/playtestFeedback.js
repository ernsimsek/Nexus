import { readVersionedStorage, writeVersionedStorage } from './versionedStorage.js';

const STORAGE_KEY = 'nexus.rounds.playtest-feedback.v3';
const LEGACY_KEY = 'nexus.rounds.playtest-feedback.v2';
const FEEDBACK_LIMIT = 200;

function getBrowserStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

function isRating(value) {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

function isFeedback(value) {
  return Boolean(
    value
    && typeof value.matchId === 'string'
    && value.matchId.length > 0 && value.matchId.length <= 100
    && isRating(value.fun)
    && isRating(value.pace)
    && isRating(value.cardClarity)
    && isRating(value.aiPace)
    && (value.roundClarity === undefined || isRating(value.roundClarity))
    && typeof value.submittedAt === 'string' && value.submittedAt.length <= 40 && Number.isFinite(Date.parse(value.submittedAt))
    && (value.comment === undefined || (typeof value.comment === 'string' && value.comment.length <= 2000)),
  );
}

export function loadPlaytestFeedback(storage = getBrowserStorage()) {
  return readVersionedStorage(storage, STORAGE_KEY, LEGACY_KEY, parsed => Array.isArray(parsed)
    ? parsed.filter(isFeedback).slice(0, FEEDBACK_LIMIT) : [], []);
}

export function savePlaytestFeedback(feedback, storage = getBrowserStorage()) {
  if (!isFeedback(feedback)) return loadPlaytestFeedback(storage);
  const existing = loadPlaytestFeedback(storage);
  if (!storage) return existing;
  const updated = [feedback, ...existing.filter(entry => entry.matchId !== feedback.matchId)].slice(0, FEEDBACK_LIMIT);
  try {
    if (!writeVersionedStorage(storage, STORAGE_KEY, updated)) return existing;
  } catch {
    return existing;
  }
  return updated;
}

export function feedbackCsv(feedback) {
  const headers = ['matchId', 'submittedAt', 'fun', 'pace', 'cardClarity', 'aiPace', 'roundClarity', 'comment'];
  const quote = value => {
    const text = String(value ?? '');
    const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return [headers.map(quote).join(','), ...feedback.map(entry => headers.map(key => quote(entry[key])).join(','))].join('\r\n');
}
