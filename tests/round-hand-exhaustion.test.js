import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, applyCommand, getLegalActions, PLAYER, AI } from '../src/game/domain/engine.js';
import { chooseAiAction } from '../src/game/ai/chooseAction.js';
import { SAMPLE_DECKS } from '../src/lib/gameData.js';
import { translate } from '../src/i18n/messages.js';

const card = (definitionId, instanceId) => ({ definitionId, instanceId });
function firstRoundWin(playerHand, aiHand) {
  let state = applyCommand(createMatch(SAMPLE_DECKS[0].cards, SAMPLE_DECKS[1].cards, 42, PLAYER), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
  state.players[PLAYER].board = [{ ...card('c001', 'winner'), ownerId: PLAYER, sideId: PLAYER, row: 'melee' }];
  state.players[PLAYER].hand = playerHand;
  state.players[AI].hand = aiHand;
  state.activePlayerId = PLAYER;
  state = applyCommand(state, { type: 'PASS', playerId: PLAYER }).state;
  if (state.phase === 'main') state = applyCommand(state, { type: 'PASS', playerId: AI }).state;
  assert.equal(state.rounds[0].winnerId, PLAYER);
  assert.equal(state.phase, 'roundEnd');
  return state;
}
function next(state, command) {
  const result = applyCommand(state, command);
  assert.equal(result.error, undefined);
  return result.state;
}

test('winning round one with an exhausted hand can lose rounds two and three, with explicit round transitions and no automatic draw', () => {
  let state = firstRoundWin([], [card('c005', 'ai-one'), card('c005', 'ai-two')]);
  const reserve = [...state.players[PLAYER].deck];
  assert.equal(chooseAiAction(state, AI), null);
  assert.equal(getLegalActions(state, PLAYER).length, 0);
  state = next(state, { type: 'NEXT_ROUND', playerId: PLAYER });
  assert.equal(state.roundNumber, 2); assert.equal(state.phase, 'main');
  assert.equal(state.players[PLAYER].hand.length, 0); assert.equal(state.players[PLAYER].passed, true);
  assert.deepEqual(state.players[PLAYER].deck, reserve);
  assert.equal(state.activePlayerId, AI);
  assert.ok(state.log.some(entry => entry.text === 'Your hand is empty. You automatically passed this round.'));
  state = next(state, chooseAiAction(state, AI));
  state = next(state, chooseAiAction(state, AI));
  assert.equal(state.roundNumber, 2); assert.equal(state.phase, 'roundEnd'); assert.equal(state.status, 'playing');
  assert.equal(state.rounds[1].winnerId, AI); assert.equal(chooseAiAction(state, AI), null);
  assert.equal(applyCommand(state, { type: 'PASS', playerId: AI }).state, state);
  state = next(state, { type: 'NEXT_ROUND', playerId: PLAYER });
  assert.equal(state.roundNumber, 3); assert.equal(state.phase, 'main');
  state = next(state, chooseAiAction(state, AI));
  assert.equal(state.phase, 'finished'); assert.equal(state.winnerId, AI);
  assert.deepEqual(state.rounds.map(round => round.winnerId), [PLAYER, AI, AI]);
  assert.deepEqual(state.players[PLAYER].deck, reserve);
});

test('an empty hand for both sides does not automatically award the match to AI after a player round win', () => {
  const roundOne = firstRoundWin([], []);
  const state = next(roundOne, { type: 'NEXT_ROUND', playerId: PLAYER });
  assert.equal(state.roundNumber, 2); assert.equal(state.rounds[1].winnerId, null);
  assert.equal(state.winnerId, PLAYER); assert.equal(state.status, 'finished');
});

test('cards saved in round one remain playable in round two and automatic-pass logs are localized', () => {
  const state = next(firstRoundWin([card('c005', 'saved')], [card('c005', 'enemy')]), { type: 'NEXT_ROUND', playerId: PLAYER });
  assert.equal(state.roundNumber, 2); assert.equal(state.activePlayerId, PLAYER); assert.equal(state.players[PLAYER].passed, false);
  assert.ok(getLegalActions(state, PLAYER).some(action => action.cardInstanceId === 'saved'));
  for (const text of ['Your hand is empty. You automatically passed this round.', 'Nexus AI has no cards left and automatically passed this round.']) assert.notEqual(translate('tr', text), text);
});
