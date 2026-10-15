import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDecks, saveDecks } from '../src/game/session/deckStorage.js';
import { loadMatchHistory, getMatchRecordStats, recordMatch } from '../src/game/session/matchHistory.js';
import { loadPlaytestFeedback } from '../src/game/session/playtestFeedback.js';
import { SAMPLE_DECKS } from '../src/lib/gameData.js';
const storage = data => ({ getItem: () => JSON.stringify({ schemaVersion: 2, data }), setItem: () => {} });
test('deck persistence bounds payload size and strips unknown fields and duplicate deck IDs', () => {
  const good = { id: 'a', name: 'Safe', cards: ['c013'], description: 'test' };
  const entries = [null, { ...good, cards: Array(21).fill('c013') }, { ...good, name: 'x'.repeat(81) }, { ...good, description: {} }, { ...good, hidden: 'ignored' }, good];
  assert.deepEqual(loadDecks(storage(entries)), [good]);
  assert.equal(saveDecks(entries, storage(null)), false);
  assert.equal(loadDecks(storage(Array.from({ length: 110 }, (_, i) => ({ ...good, id: String(i) })))).length, 100);
});
test('oversized stored JSON fails safely before parsing, preserving stored data', () => {
  let writes = 0;
  const large = { getItem: () => ' '.repeat(2_000_001), setItem: () => { writes++; } };
  assert.deepEqual(loadDecks(large), SAMPLE_DECKS); assert.deepEqual(loadMatchHistory(large), []); assert.equal(writes, 0);
});
test('malformed numeric, date, nested round and text records cannot corrupt profile statistics', () => {
  const good = { id: 'ok', result: 'victory', turns: 20, cardsPlayed: 8 };
  const entries = [good, ...[{ turns: -1 }, { turns: '10' }, { cardsPlayed: {} }, { playedAt: 'invalid' }, { deckName: [] }, { rounds: [{ number: 1, winnerId: 'player', scores: { player: '9', ai: 0 } }] }].map((extra, i) => ({ ...good, id: 'bad' + i, ...extra }))];
  assert.deepEqual(loadMatchHistory(storage(entries)), [good]);
  const stats = getMatchRecordStats(entries); assert.equal(stats.cardsPlayed, 8); assert.equal(stats.averageTurns, 20); assert.equal(stats.total, 1);
});
test('match record persistence takes a copy instead of trusting later mutation by its caller', () => {
  const match = { id: 'copy', result: 'victory', rounds: [{ number: 1, winnerId: 'player', scores: { player: 10, ai: 5 } }], extra: 'ignored' };
  const history = recordMatch(match, null); match.rounds[0].scores.player = 999;
  assert.equal(history[0].rounds[0].scores.player, 10); assert.equal('extra' in history[0], false);
});
test('feedback loading rejects oversized comments, invalid dates and non-text comments', () => {
  const good = { matchId: 'ok', submittedAt: '2026-10-11T12:00:00Z', fun: 3, pace: 3, cardClarity: 3, aiPace: 3, comment: 'fine' };
  assert.deepEqual(loadPlaytestFeedback(storage([good, { ...good, comment: {} }, { ...good, comment: 'x'.repeat(2001) }, { ...good, submittedAt: 'never' }])), [good]);
});
