import test from 'node:test';
import assert from 'node:assert/strict';
import { getMatchRecordStats, loadMatchHistory, recordMatch } from '../src/game/session/matchHistory.js';

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem() { return value; },
    setItem(_key, nextValue) { value = nextValue; },
  };
}

test('match history persists results and does not record the same match twice', () => {
  const storage = createStorage();
  const match = { id: 'match-1', result: 'victory', playedAt: '2026-09-25T00:00:00Z' };

  recordMatch(match, storage);
  recordMatch(match, storage);

  assert.deepEqual(loadMatchHistory(storage), [match]);
  assert.deepEqual(getMatchRecordStats(loadMatchHistory(storage)), {
    wins: 1,
    losses: 0,
    draws: 0,
    total: 1,
    winRate: 100,
    cardsPlayed: 0,
    averageTurns: null,
    fastestWinTurns: null,
    longestMatchTurns: null,
    currentStreak: 1,
    currentStreakResult: 'victory',
    bestStreak: 1,
    mostPlayedDeck: null,
    mostPlayedDeckCount: 0,
  });
});

test('match history ignores malformed entries and keeps only the newest 50 matches', () => {
  const storage = createStorage();
  let history = [];
  for (let index = 0; index < 55; index += 1) {
    history = recordMatch({ id: `match-${index}`, result: index % 2 ? 'defeat' : 'victory' }, storage);
  }
  storage.setItem('nexus.matches.v1', JSON.stringify([{ id: 'bad', result: 'unknown' }, ...history]));

  const loaded = loadMatchHistory(storage);
  assert.equal(loaded.length, 50);
  assert.equal(loaded[0].id, 'match-54');
  assert.equal(loaded.some(match => match.id === 'bad'), false);
});

test('profile statistics are calculated from saved matches instead of sample counters', () => {
  const stats = getMatchRecordStats([
    { id: '4', result: 'victory', turns: 8, cardsPlayed: 4, deckName: 'Aggro' },
    { id: '3', result: 'victory', turns: 10, cardsPlayed: 6, deckName: 'Aggro' },
    { id: '2', result: 'defeat', turns: 12, cardsPlayed: 7, deckName: 'Control' },
    { id: '1', result: 'victory', turns: 6, cardsPlayed: 3, deckName: 'Control' },
  ]);

  assert.equal(stats.winRate, 75);
  assert.equal(stats.cardsPlayed, 20);
  assert.equal(stats.averageTurns, 9);
  assert.equal(stats.fastestWinTurns, 6);
  assert.equal(stats.longestMatchTurns, 12);
  assert.equal(stats.currentStreak, 2);
  assert.equal(stats.bestStreak, 2);
  assert.equal(stats.mostPlayedDeck, 'Aggro');
});

test('user deck names matching object prototype keys are counted correctly', () => {
  const stats = getMatchRecordStats([{ id: '1', result: 'victory', deckName: '__proto__' }, { id: '2', result: 'victory', deckName: '__proto__' }]);
  assert.equal(stats.mostPlayedDeck, '__proto__');
  assert.equal(stats.mostPlayedDeckCount, 2);
});
