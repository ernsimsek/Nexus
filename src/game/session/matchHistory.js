import { readVersionedStorage, writeVersionedStorage } from './versionedStorage.js';

const STORAGE_KEY = 'nexus.rounds.matches.v3';
const LEGACY_KEY = 'nexus.rounds.matches.v2';
const HISTORY_LIMIT = 50;

function getBrowserStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

function isMatchRecord(value) {
  const text = (key, limit) => value[key] === undefined || (typeof value[key] === 'string' && value[key].length <= limit);
  const count = (key, limit) => value[key] === undefined || (Number.isInteger(value[key]) && value[key] >= 0 && value[key] <= limit);
  return Boolean(value && typeof value.id === 'string' && value.id.length > 0 && value.id.length <= 100
    && ['victory', 'defeat', 'draw'].includes(value.result)
    && text('deckId', 100) && text('deckName', 80) && text('ruleset', 40)
    && text('playedAt', 40) && (value.playedAt === undefined || Number.isFinite(Date.parse(value.playedAt)))
    && count('turns', 200) && count('cardsPlayed', 200)
    && (value.rounds === undefined || (Array.isArray(value.rounds) && value.rounds.length <= 3 && value.rounds.every(round => round
      && Number.isInteger(round.number) && round.number >= 1 && round.number <= 3
      && [null, 'player', 'ai'].includes(round.winnerId)
      && ['player', 'ai'].every(id => Number.isInteger(round.scores?.[id]) && round.scores[id] >= 0 && round.scores[id] <= 1000)))));
}
const copyRecord = value => Object.fromEntries(['id', 'result', 'playedAt', 'deckId', 'deckName', 'ruleset', 'turns', 'cardsPlayed', 'rounds']
  .filter(key => value[key] !== undefined).map(key => [key, structuredClone(value[key])]));

export function loadMatchHistory(storage = getBrowserStorage()) {
  return readVersionedStorage(storage, STORAGE_KEY, LEGACY_KEY, parsed => Array.isArray(parsed)
    ? parsed.filter(isMatchRecord).slice(0, HISTORY_LIMIT).map(copyRecord) : [], []);
}

export function recordMatch(record, storage = getBrowserStorage()) {
  if (!isMatchRecord(record)) return loadMatchHistory(storage);
  const history = loadMatchHistory(storage);
  if (history.some(entry => entry.id === record.id)) return history;
  const updated = [copyRecord(record), ...history].slice(0, HISTORY_LIMIT);
  try {
    writeVersionedStorage(storage, STORAGE_KEY, updated);
  } catch {
    // Keep the session's result available to the current screen if storage is disabled.
  }
  return updated;
}

export function getMatchRecordStats(history) {
  history = history.filter(isMatchRecord);
  const wins = history.filter(match => match.result === 'victory').length;
  const losses = history.filter(match => match.result === 'defeat').length;
  const draws = history.filter(match => match.result === 'draw').length;
  const completed = history.filter(match => Number.isFinite(match.turns));
  const winsByTurn = history.filter(match => match.result === 'victory' && Number.isFinite(match.turns)).map(match => match.turns);
  const deckCounts = history.reduce((counts, match) => {
    if (match.deckName) counts[match.deckName] = (counts[match.deckName] || 0) + 1;
    return counts;
  }, Object.create(null));
  const chronological = [...history].reverse();
  let bestStreak = 0;
  let runningStreak = 0;
  let streakResult = null;
  chronological.forEach(match => {
    if (match.result === 'draw') {
      runningStreak = 0;
      streakResult = null;
    } else if (match.result === streakResult) runningStreak += 1;
    else {
      streakResult = match.result;
      runningStreak = 1;
    }
    bestStreak = Math.max(bestStreak, runningStreak);
  });
  let currentStreak = 0;
  if (history[0]?.result !== 'draw') {
    for (const match of history) {
      if (match.result !== history[0].result) break;
      currentStreak += 1;
    }
  }
  const mostPlayedDeck = Object.entries(deckCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return {
    wins,
    losses,
    draws,
    total: history.length,
    winRate: history.length ? Number((wins / history.length * 100).toFixed(1)) : null,
    cardsPlayed: history.reduce((totalCards, match) => totalCards + (match.cardsPlayed || 0), 0),
    averageTurns: completed.length ? Number((completed.reduce((totalTurns, match) => totalTurns + match.turns, 0) / completed.length).toFixed(1)) : null,
    fastestWinTurns: winsByTurn.length ? Math.min(...winsByTurn) : null,
    longestMatchTurns: completed.length ? Math.max(...completed.map(match => match.turns)) : null,
    currentStreak,
    currentStreakResult: currentStreak ? history[0].result : null,
    bestStreak,
    mostPlayedDeck,
    mostPlayedDeckCount: mostPlayedDeck ? deckCounts[mostPlayedDeck] : 0,
  };
}
