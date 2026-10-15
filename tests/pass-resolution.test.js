import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, applyCommand, getLegalActions, getScore, PLAYER, AI } from '../src/game/domain/engine.js';
import { chooseAiAction } from '../src/game/ai/chooseAction.js';
import { SAMPLE_DECKS, getCardById } from '../src/lib/gameData.js';

const card = (id, instanceId = id) => ({ definitionId: id, instanceId });
const unit = (id, sideId, instanceId = id) => ({ ...card(id, instanceId), sideId, ownerId: sideId, row: getCardById(id).row });
function fresh() {
  const state = applyCommand(createMatch(SAMPLE_DECKS[0].cards, SAMPLE_DECKS[1].cards, 42, PLAYER), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
  state.players[PLAYER].hand = [card('c004', 'saved-player-card')];
  return state;
}
function act(state, action) {
  assert.ok(getLegalActions(state, action.playerId).some(legal => JSON.stringify(legal) === JSON.stringify(action)));
  const result = applyCommand(state, action);
  assert.equal(result.error, undefined);
  return result.state;
}

test('passing preserves scores, cards and gems; insufficient AI strength still loses the round', () => {
  const original = fresh();
  original.players[PLAYER].board = [unit('c005', PLAYER, 'first'), unit('c005', PLAYER, 'second'), unit('c002', PLAYER)];
  original.players[AI].hand = [card('c005'), card('c007')];
  assert.equal(getScore(original, PLAYER), 20);
  let state = act(original, { type: 'PASS', playerId: PLAYER });
  assert.equal(state.phase, 'main'); assert.equal(state.winnerId, null);
  assert.equal(getScore(state, PLAYER), 20); assert.equal(getScore(state, AI), 0);
  assert.equal(state.players[PLAYER].lives, 2); assert.equal(state.players[AI].lives, 2);
  assert.deepEqual(state.players[PLAYER].hand, original.players[PLAYER].hand);
  const reserve = structuredClone(state.players[AI].deck);
  let steps = 0;
  while (state.phase === 'main' && steps++ < 4) state = act(state, chooseAiAction(state, AI));
  assert.equal(state.phase, 'roundEnd'); assert.equal(state.rounds[0].winnerId, PLAYER);
  assert.deepEqual(state.rounds[0].scores, { player: 20, ai: 12 });
  assert.deepEqual(state.players[AI].deck, reserve);
  assert.equal(original.players[PLAYER].passed, false);
});

test('AI beats a passed score by playing an affordable legal card, then passes and preserves its remaining hand', () => {
  let state = fresh(); state.players[PLAYER].board = [unit('c006', PLAYER)];
  state.players[AI].hand = [card('c005'), card('c012'), card('c010')];
  state = act(state, { type: 'PASS', playerId: PLAYER });
  const response = chooseAiAction(state, AI);
  assert.equal(response.type, 'PLAY_CARD'); assert.equal(response.cardInstanceId, 'c005');
  state = act(state, response);
  assert.equal(getScore(state, AI), 8); assert.equal(getScore(state, PLAYER), 6);
  assert.equal(state.activePlayerId, AI);
  const stop = chooseAiAction(state, AI); assert.equal(stop.type, 'PASS');
  state = act(state, stop);
  assert.equal(state.rounds[0].winnerId, AI);
  assert.deepEqual(state.players[AI].hand.map(c => c.definitionId), ['c012', 'c010']);
});

test('the reported 23–26 score ends in AI victory after both pass, without adding points or playing an extra card', () => {
  let state = fresh();
  state.players[PLAYER].board = [unit('c001', PLAYER, 'player-hero'), unit('c005', PLAYER, 'player-siege'), unit('c010', PLAYER, 'player-knight')];
  state.players[AI].board = [unit('c001', AI, 'ai-hero'), unit('c005', AI, 'ai-siege-one'), unit('c005', AI, 'ai-siege-two')];
  state.players[AI].hand = [card('c002'), card('c007')];
  assert.equal(getScore(state, PLAYER), 23); assert.equal(getScore(state, AI), 26);
  state = act(state, { type: 'PASS', playerId: PLAYER });
  const action = chooseAiAction(state, AI); assert.equal(action.type, 'PASS');
  const before = structuredClone(state.players[AI]); state = act(state, action);
  assert.equal(getScore(state, AI), 26); assert.deepEqual(state.players[AI].hand, before.hand);
  assert.equal(state.players[AI].stats.cardsPlayed, before.stats.cardsPlayed);
  assert.equal(state.rounds[0].winnerId, AI);
  assert.deepEqual(state.rounds[0].scores, { player: 23, ai: 26 });
});

test('the same pass rule lets the human keep playing and defeat an AI that has passed', () => {
  let state = fresh(); state.players[PLAYER].board = [unit('c006', PLAYER)];
  state.players[PLAYER].hand = [card('c002'), card('c004')];
  state.players[AI].board = [unit('c005', AI)]; state.players[AI].hand = [card('c001')]; state.activePlayerId = AI;
  state = act(state, { type: 'PASS', playerId: AI });
  state = act(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'c002', row: 'melee' });
  assert.equal(state.activePlayerId, PLAYER); assert.equal(getScore(state, PLAYER), 11);
  state = act(state, { type: 'PASS', playerId: PLAYER });
  assert.equal(state.rounds[0].winnerId, PLAYER);
  assert.deepEqual(state.rounds[0].scores, { player: 11, ai: 8 });
});
