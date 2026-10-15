import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, applyCommand, PLAYER, AI } from '../src/game/domain/engine.js';
import { getBoardPlacements, actionsForZone } from '../src/game/session/boardPlacement.js';
import { SAMPLE_DECKS, getCardById } from '../src/lib/gameData.js';

const card = (id, instanceId = id) => ({ definitionId: id, instanceId });
const unit = (id, sideId = PLAYER) => ({ ...card(id), sideId, ownerId: sideId, row: getCardById(id).row });
function fresh(ids) {
  const state = applyCommand(createMatch(SAMPLE_DECKS[0].cards, SAMPLE_DECKS[1].cards, 42, PLAYER), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
  state.players[PLAYER].hand = ids.map(id => card(id));
  return state;
}
const zones = (state, id) => [...new Set(getBoardPlacements(state, id).map(p => p.zone))];

test('units, agile units and spies highlight the correct side and rows', () => {
  const state = fresh(['c005', 'c006', 'c003']);
  assert.deepEqual(zones(state, 'c005'), ['row:player:siege']);
  assert.deepEqual(zones(state, 'c006'), ['row:player:melee', 'row:player:ranged']);
  assert.deepEqual(zones(state, 'c003'), ['row:ai:ranged']);
  assert.equal(actionsForZone(getBoardPlacements(state, 'c003'), 'row:player:ranged').length, 0);
});

test('horns, disruption and burn expose only valid row destinations', () => {
  const state = fresh(['a001', 's007', 'a006']);
  state.players[PLAYER].horns = [{ row: 'melee', card: card('a003') }];
  state.players[AI].horns = [{ row: 'siege', card: card('e005') }];
  state.players[AI].board = [unit('c005', AI), { ...unit('c005', AI), instanceId: 'second' }];
  assert.deepEqual(zones(state, 'a001'), ['row:player:ranged', 'row:player:siege']);
  assert.deepEqual(zones(state, 's007'), ['row:ai:siege']);
  assert.deepEqual(zones(state, 'a006'), ['row:ai:siege']);
});

test('medic placement retains every explicit revival choice, excludes heroes, and supports an empty discard pile', () => {
  const state = fresh(['c017', 'c005']);
  assert.equal(getBoardPlacements(state, 'c017').length, 1);
  assert.equal(getBoardPlacements(state, 'c017')[0].action.target, undefined);
  state.players[PLAYER].graveyard = [card('c002'), card('c005'), card('c001')];
  const actions = actionsForZone(getBoardPlacements(state, 'c017'), 'row:player:melee');
  assert.deepEqual(actions.map(action => action.target.instanceId), ['c002', 'c005']);
  for (const action of actions) assert.equal(applyCommand(state, action).error, undefined);
});

test('decoy highlights eligible friendly units rather than entire rows or heroes', () => {
  const state = fresh(['a002', 'c005']);
  state.players[PLAYER].board = [unit('c002'), unit('c001'), { ...unit('c005'), decoy: true }];
  state.players[AI].board = [unit('c007', AI)];
  assert.deepEqual(zones(state, 'a002'), ['unit:c002']);
  assert.equal(actionsForZone(getBoardPlacements(state, 'a002'), 'row:player:melee').length, 0);
});

test('weather and global specials use the central special zone; duplicate weather is unavailable', () => {
  const state = fresh(['s001', 's004', 's006']);
  for (const id of ['s001', 's004', 's006']) assert.deepEqual(zones(state, id), ['special']);
  state.weather = [{ row: 'melee', ownerId: AI, card: card('s001', 'already-active') }];
  assert.deepEqual(zones(state, 's001'), []);
});

test('stale cards, opponent turns, passing and result screens never offer a playable destination', () => {
  const state = fresh(['c005']);
  assert.deepEqual(zones(state, 'missing'), []);
  for (const change of [{ activePlayerId: AI }, { phase: 'roundEnd' }, { status: 'finished' }]) assert.deepEqual(zones({ ...state, ...change }, 'c005'), []);
  state.players[PLAYER].passed = true;
  assert.deepEqual(zones(state, 'c005'), []);
});
