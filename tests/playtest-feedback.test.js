import test from 'node:test';
import assert from 'node:assert/strict';
import { feedbackCsv, loadPlaytestFeedback, savePlaytestFeedback } from '../src/game/session/playtestFeedback.js';

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); },
  };
}

const entry = (matchId, overrides = {}) => ({
  matchId,
  submittedAt: '2026-09-26T12:00:00.000Z',
  fun: 4,
  pace: 3,
  cardClarity: 5,
  aiPace: 4,
  roundClarity: 4,
  comment: '',
  ...overrides,
});

test('playtest feedback persists valid ratings and replaces a response for the same match', () => {
  const storage = createStorage();
  savePlaytestFeedback(entry('match-1'), storage);
  const updated = savePlaytestFeedback(entry('match-1', { fun: 5 }), storage);

  assert.equal(updated.length, 1);
  assert.equal(updated[0].fun, 5);
  assert.equal(loadPlaytestFeedback(storage)[0].matchId, 'match-1');
});

test('playtest feedback ignores invalid records and tolerates unavailable storage', () => {
  const storage = createStorage({ 'nexus.rounds.playtest-feedback.v2': JSON.stringify([
    entry('valid'),
    entry('invalid', { aiPace: 6 }),
  ]) });

  assert.deepEqual(loadPlaytestFeedback(storage).map(item => item.matchId), ['valid']);
  assert.deepEqual(savePlaytestFeedback(entry('new'), null), []);
});

test('playtest feedback CSV escapes quotes and preserves comments', () => {
  const csv = feedbackCsv([entry('match-1', { comment: 'Fun, "fast" match' })]);
  assert.match(csv, /"Fun, ""fast"" match"/);
  assert.match(csv, /"matchId","submittedAt","fun","pace","cardClarity","aiPace","roundClarity","comment"/);
});

test('CSV neutralizes spreadsheet formulas including leading whitespace', () => {
  for (const comment of ['=1+1', '+SUM(A1)', '-1+2', '@SUM(A1)', ' \t=HYPERLINK("https://example.com")']) {
    assert.ok(feedbackCsv([entry('match-1', { comment })]).includes(`"'${comment.replaceAll('"', '""')}"`));
  }
});
