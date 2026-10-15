import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, applyCommand, getLegalActions, getScore, getUnitStrength, validateDeck, getMatchSummary, PLAYER, AI } from '../src/game/domain/engine.js';
import { chooseAiAction } from '../src/game/ai/chooseAction.js';
import { SAMPLE_DECKS, ALL_CARDS } from '../src/lib/gameData.js';
const instance = (id, n = id) => ({ definitionId: id, instanceId: n });
const unit = (id, sideId = PLAYER, n = id, row = ALL_CARDS.find(c => c.id === id).row) => ({ ...instance(id, n), sideId, ownerId: sideId, row });
function fresh(seed = 42) {
  return applyCommand(createMatch(SAMPLE_DECKS[0].cards, SAMPLE_DECKS[1].cards, seed, PLAYER), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
}
function command(state, action) {
  const result = applyCommand(state, { playerId: state.activePlayerId, ...action });
  assert.equal(result.error, undefined);
  return result.state;
}
function play(state, id, extra = {}) {
  state.players[state.activePlayerId].hand = [instance(id), instance('c005', 'reserve-' + state.activePlayerId)];
  return command(state, { type: 'PLAY_CARD', cardInstanceId: id, ...extra });
}
test('both decks meet new unit, hero and special limits; obsolete stats are absent', () => {
  for (const deck of SAMPLE_DECKS) assert.equal(validateDeck(deck.cards).valid, true);
  const heroes = [...SAMPLE_DECKS[0].cards]; heroes[1] = 'c001';
  assert.equal(validateDeck(heroes).valid, false);
  const specials = Array.from({ length: 20 }, (_, i) => ALL_CARDS.filter(c => c.type !== 'character')[i % 10].id);
  assert.equal(validateDeck(specials).valid, false);
  assert.equal(validateDeck(['__proto__', ...SAMPLE_DECKS[0].cards.slice(1)]).valid, false);
  for (const card of ALL_CARDS) for (const field of ['cost', 'attack', 'health', 'keywords']) assert.equal(field in card, false);
});
test('10-card symmetric opening is deterministic with no automatic turn draw', () => {
  const state = fresh();
  assert.equal(state.players[PLAYER].hand.length, 10);
  assert.equal(state.players[AI].hand.length, 10);
  assert.deepEqual(state, fresh());
  const next = command(state, getLegalActions(state, PLAYER).find(a => a.type === 'PLAY_CARD' && a.cardInstanceId.startsWith('player')));
  assert.equal(next.activePlayerId, AI);
  assert.ok(next.players[AI].hand.length <= 10);
  assert.equal('mana' in next.players[PLAYER], false);
  assert.equal('health' in next.players[PLAYER], false);
});
test('exchange allows at most two cards and replacements cannot be the returned cards', () => {
  const state = createMatch(SAMPLE_DECKS[0].cards, SAMPLE_DECKS[1].cards, 20, AI);
  const ids = state.players[PLAYER].hand.slice(0, 2).map(c => c.instanceId);
  const original = structuredClone(state);
  assert.ok(applyCommand(state, { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [...ids, state.players[PLAYER].hand[2].instanceId] }).error);
  const next = command(state, { type: 'MULLIGAN', cardInstanceIds: ids });
  assert.equal(next.activePlayerId, AI);
  assert.equal(next.players[PLAYER].hand.length, 10);
  assert.ok(ids.every(id => !next.players[PLAYER].hand.some(c => c.instanceId === id)));
  assert.deepEqual(state, original);
});
test('invalid, forged and obsolete commands preserve the source state', () => {
  const state = fresh();
  for (const action of [null, {}, { type: 'PASS', playerId: '__proto__' }, { type: 'PASS', playerId: AI }, { type: 'END_TURN', playerId: PLAYER }, { type: 'NEXUS_PULSE', playerId: PLAYER }, { type: 'DECLARE_ATTACK', playerId: PLAYER }]) {
    const result = applyCommand(state, action);
    assert.ok(result.error); assert.equal(result.state, state);
  }
});
test('one play hands the turn over; a second consecutive play is rejected', () => {
  const state = fresh();
  state.players[PLAYER].hand = [instance('c005'), instance('c002')];
  const next = command(state, { type: 'PLAY_CARD', cardInstanceId: 'c005' });
  assert.equal(getScore(next, PLAYER), 8);
  assert.equal(next.activePlayerId, AI);
  assert.ok(applyCommand(next, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'c002' }).error);
});
test('agile units choose either row, other units reject forged row choices', () => {
  const state = fresh();
  state.players[PLAYER].hand = [instance('c006'), instance('c005')];
  assert.ok(applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'c005', row: 'melee' }).error);
  const next = command(state, { type: 'PLAY_CARD', cardInstanceId: 'c006', row: 'ranged' });
  assert.equal(next.players[PLAYER].board[0].row, 'ranged');
});
test('passing is permanent and the opponent can play repeatedly before passing', () => {
  let state = command(fresh(), { type: 'PASS' });
  assert.equal(state.players[PLAYER].passed, true);
  state.players[AI].hand = [instance('c005'), instance('c004'), instance('c006')];
  state = command(state, { type: 'PLAY_CARD', cardInstanceId: 'c005' });
  assert.equal(state.activePlayerId, AI);
  state = command(state, { type: 'PLAY_CARD', cardInstanceId: 'c004' });
  assert.equal(state.activePlayerId, AI);
  assert.ok(applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: state.players[PLAYER].hand[0].instanceId }).error);
  state = command(state, { type: 'PASS' });
  assert.equal(state.phase, 'roundEnd');
  assert.equal(state.players[PLAYER].lives, 1);
  assert.equal(state.rounds[0].scores[AI], 11);
});
test('next round clears board, weather and horns but preserves hands without drawing', () => {
  let state = fresh();
  state.players[PLAYER].board = [unit('c005')];
  state.players[AI].board = [unit('c009', AI, 'spy', 'melee')];
  state.players[AI].board[0].ownerId = PLAYER;
  state.players[PLAYER].horns = [{ row: 'siege', card: instance('a001') }];
  state.weather = [{ row: 'melee', ownerId: AI, card: instance('s001') }];
  state = command(state, { type: 'PASS' });
  state = command(state, { type: 'PASS' });
  const hands = [state.players[PLAYER].hand.length, state.players[AI].hand.length];
  state = command(state, { type: 'NEXT_ROUND', playerId: PLAYER });
  assert.equal(state.roundNumber, 2);
  assert.equal(state.activePlayerId, PLAYER);
  assert.deepEqual([state.players[PLAYER].hand.length, state.players[AI].hand.length], hands);
  assert.equal(state.players[PLAYER].board.length + state.players[AI].board.length + state.weather.length + state.players[PLAYER].horns.length, 0);
  assert.ok(state.players[PLAYER].graveyard.some(c => c.instanceId === 'spy'));
});
test('two round losses end the match; ties cost both players a gem', () => {
  let state = fresh();
  state = command(state, { type: 'PASS' }); state = command(state, { type: 'PASS' });
  assert.equal(state.players[PLAYER].lives, 1); assert.equal(state.players[AI].lives, 1);
  state = command(state, { type: 'NEXT_ROUND', playerId: PLAYER });
  state = command(state, { type: 'PASS' }); state = command(state, { type: 'PASS' });
  assert.equal(state.status, 'finished'); assert.equal(state.winnerId, null);
  assert.equal(getMatchSummary(state).result, 'draw');
});
test('split rounds reach a third round and two wins finish with a recorded summary', () => {
  let state = fresh();
  for (const winner of [PLAYER, AI, PLAYER]) {
    state.players[winner].board = [unit('c005', winner, 'win-' + state.roundNumber)];
    state = command(state, { type: 'PASS' }); state = command(state, { type: 'PASS' });
    if (state.phase === 'roundEnd') state = command(state, { type: 'NEXT_ROUND', playerId: PLAYER });
  }
  assert.equal(state.status, 'finished'); assert.equal(state.winnerId, PLAYER);
  assert.equal(getMatchSummary(state).roundsWon, 2);
  assert.equal(state.rounds.length, 3);
});
test('empty hands automatically pass and cannot stall a round', () => {
  let state = fresh();
  state.players[PLAYER].hand = [instance('c005')]; state.players[AI].hand = [];
  state = command(state, { type: 'PLAY_CARD', cardInstanceId: 'c005' });
  assert.equal(state.phase, 'roundEnd');
});
test('weather affects both sides, Heroes stay immune, clearing restores power', () => {
  let state = fresh();
  state.players[PLAYER].board = [unit('c010'), unit('c001')]; state.players[AI].board = [unit('c006', AI)];
  state = play(state, 's001');
  assert.equal(getScore(state, PLAYER), 11); assert.equal(getScore(state, AI), 1);
  state = play(state, 's006');
  assert.equal(getScore(state, PLAYER), 15); assert.equal(getScore(state, AI), 6);
  assert.equal(state.weather.length, 0);
});
test('bond then morale then horn scoring is consistent, including weather and Hero immunity', () => {
  const state = fresh();
  const wisp = unit('c004');
  state.players[PLAYER].board = [wisp, unit('c004', PLAYER, 'second'), unit('c002'), unit('c001')];
  state.players[PLAYER].horns = [{ row: 'melee', card: instance('a001') }];
  assert.equal(getUnitStrength(state, wisp), 14);
  assert.equal(getScore(state, PLAYER), 46);
  state.weather = [{ row: 'melee', ownerId: AI, card: instance('s001') }];
  assert.equal(getUnitStrength(state, wisp), 6);
  assert.equal(getScore(state, PLAYER), 24);
});
test('horn target must be friendly valid row and cannot stack', () => {
  let state = fresh();
  state.players[PLAYER].hand = [instance('a001'), instance('c005')];
  assert.ok(applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'a001', target: { kind: 'row', row: 'fake' } }).error);
  state = command(state, { type: 'PLAY_CARD', cardInstanceId: 'a001', target: { row: 'siege', kind: 'row' } });
  state.activePlayerId = PLAYER; state.players[PLAYER].hand = [instance('e001')];
  assert.ok(applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'e001', target: { kind: 'row', row: 'siege' } }).error);
});
test('scorch removes simultaneous strongest ties on both sides and protects Heroes', () => {
  let state = fresh();
  state.players[PLAYER].board = [unit('c005'), unit('c001')];
  state.players[AI].board = [unit('c005', AI, 'enemy'), unit('c010', AI)];
  state = play(state, 's004');
  assert.equal(state.players[PLAYER].board.length, 1); assert.equal(state.players[AI].board.length, 1);
  assert.equal(state.players[PLAYER].board[0].definitionId, 'c001');
});
test('spy counts for opponent and draws only available cards without fatigue', () => {
  let state = fresh();
  state.players[PLAYER].deck = [instance('c005', 'drawn')];
  state = play(state, 'c009');
  assert.equal(getScore(state, PLAYER), 0); assert.equal(getScore(state, AI), 1);
  assert.ok(state.players[PLAYER].hand.some(c => c.instanceId === 'drawn'));
  assert.equal(state.players[PLAYER].deck.length, 0);
});
test('decoy returns a unit, leaves zero strength and rejects Heroes', () => {
  let state = fresh();
  state.players[PLAYER].board = [unit('c005'), unit('c001')];
  state.players[PLAYER].hand = [instance('a002'), instance('c004')];
  assert.ok(applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'a002', target: { kind: 'unit', instanceId: 'c001' } }).error);
  state = command(state, { type: 'PLAY_CARD', cardInstanceId: 'a002', target: { kind: 'unit', instanceId: 'c005' } });
  assert.ok(state.players[PLAYER].hand.some(c => c.instanceId === 'c005'));
  assert.equal(getScore(state, PLAYER), 10);
  assert.equal(state.players[PLAYER].board.find(u => u.decoy).instanceId, 'a002');
});
test('medic revives a valid unit, reactivates spy and rejects forged and Hero targets', () => {
  let state = fresh();
  state.players[PLAYER].graveyard = [instance('c009'), instance('c001')];
  state.players[PLAYER].hand = [instance('c011'), instance('c005')];
  for (const id of ['fake', 'c001']) assert.ok(applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'c011', target: { kind: 'graveyard', instanceId: id } }).error);
  const before = state.players[PLAYER].hand.length;
  state = command(state, { type: 'PLAY_CARD', cardInstanceId: 'c011', target: { kind: 'graveyard', instanceId: 'c009' } });
  assert.equal(state.players[PLAYER].hand.length, before + 1);
  assert.equal(getScore(state, AI), 1);
  assert.ok(!state.players[PLAYER].graveyard.some(c => c.instanceId === 'c009'));
});
test('a medic with an empty pile can still be played for strength', () => {
  const state = play(fresh(), 'c011');
  assert.equal(getScore(state, PLAYER), 4);
});
test('reviving a medic chains through the first eligible discarded unit without duplicates', () => {
  let state = fresh();
  state.players[PLAYER].graveyard = [instance('c011', 'revived-medic'), instance('c005', 'revived-colossus')];
  state.players[PLAYER].hand = [instance('c011'), instance('c004')];
  state = command(state, { type: 'PLAY_CARD', cardInstanceId: 'c011', target: { kind: 'graveyard', instanceId: 'revived-medic' } });
  assert.equal(state.players[PLAYER].graveyard.length, 0);
  assert.equal(state.players[PLAYER].board.length, 3);
  assert.equal(getScore(state, PLAYER), 16);
});
test('AI passes after surpassing a passed opponent and never reads their hidden cards', () => {
  const state = fresh(); state.activePlayerId = AI; state.players[PLAYER].passed = true;
  state.players[AI].board = [unit('c005', AI)];
  assert.equal(chooseAiAction(state).type, 'PASS');
  state.players[PLAYER].passed = false;
  const changed = structuredClone(state);
  changed.players[PLAYER].hand = changed.players[PLAYER].hand.map(c => ({ ...c, definitionId: 'c001' }));
  assert.deepEqual(chooseAiAction(state), chooseAiAction(changed));
});
test('320 seeded games across all deck pairings preserve source state, legal actions and all 40 instances', () => {
  for (let seed = 1; seed <= 320; seed++) {
    const first = SAMPLE_DECKS[(seed - 1) % 4], second = SAMPLE_DECKS[Math.floor((seed - 1) / 4) % 4];
    let state = applyCommand(createMatch(first.cards, second.cards, seed, seed % 2 ? PLAYER : AI), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
    let steps = 0;
    while (state.status === 'playing' && steps++ < 200) {
      const before = structuredClone(state);
      const action = state.phase === 'roundEnd' ? { type: 'NEXT_ROUND', playerId: PLAYER } : chooseAiAction(state, state.activePlayerId);
      assert.ok(action);
      if (state.phase === 'main') assert.ok(getLegalActions(state, state.activePlayerId).some(a => JSON.stringify(a) === JSON.stringify(action)));
      const result = applyCommand(state, action);
      assert.equal(result.error, undefined); assert.deepEqual(state, before);
      assert.deepEqual(result, applyCommand(state, action));
      state = result.state;
      const cards = Object.values(state.players).flatMap(p => [...p.hand, ...p.deck, ...p.board, ...p.graveyard, ...p.horns.map(h => h.card)]).concat(state.weather.map(w => w.card));
      assert.equal(cards.length, 40);
      assert.equal(new Set(cards.map(c => c.instanceId)).size, 40);
      for (const id of [PLAYER, AI]) assert.ok(Number.isFinite(getScore(state, id)) && getScore(state, id) >= 0);
    }
    assert.equal(state.status, 'finished'); assert.ok(state.roundNumber <= 3);
  }
});
