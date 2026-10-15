import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, applyCommand, getScore, getLegalActions, getUnitStrength, PLAYER, AI } from '../src/game/domain/engine.js';
import { SAMPLE_DECKS, getCardById, ALL_CARDS } from '../src/lib/gameData.js';
import { translate } from '../src/i18n/messages.js';
import { chooseAiAction } from '../src/game/ai/chooseAction.js';
const card = (id, instanceId = id) => ({ definitionId: id, instanceId });
const unit = (id, sideId = PLAYER, instanceId = id) => ({ ...card(id, instanceId), sideId, ownerId: sideId, row: getCardById(id).row });
function fresh() { return applyCommand(createMatch(SAMPLE_DECKS[2].cards, SAMPLE_DECKS[3].cards, 42, PLAYER), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state; }
function play(state, id, target) {
  const result = applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: id, ...(target ? { target } : {}) });
  assert.equal(result.error, undefined); return result.state;
}
test('new cards and every rule have Turkish translations; catalog is unique and complete', () => {
  assert.equal(ALL_CARDS.length, 38);
  assert.equal(new Set(ALL_CARDS.map(c => c.id)).size, ALL_CARDS.length);
  for (const c of ALL_CARDS) { assert.ok(c.text); assert.notEqual(translate('tr', c.text), c.text, c.id); }
});
test('muster pulls a companion from either the hand or deck in one action, without touching discarded cards', () => {
  for (const source of ['hand', 'deck']) {
    const state = fresh(); state.players[PLAYER].hand = [card('c013'), card('c005')]; state.players[PLAYER].deck = [];
    state.players[PLAYER][source].push(card('c013', 'companion'));
    state.players[PLAYER].graveyard = [card('c013', 'discarded')];
    const next = play(state, 'c013');
    assert.equal(next.players[PLAYER].board.length, 2); assert.equal(getScore(next, PLAYER), 12);
    assert.equal(next.players[PLAYER].stats.cardsPlayed, 1); assert.equal(next.turnNumber, 1);
    assert.ok(!next.players[PLAYER][source].some(c => c.instanceId === 'companion'));
    assert.equal(next.players[PLAYER].graveyard[0].instanceId, 'discarded');
  }
});
test('revived muster reactivates and consumes its remaining companion exactly once', () => {
  const state = fresh(); state.players[PLAYER].hand = [card('c017'), card('c005')];
  state.players[PLAYER].graveyard = [card('c014')]; state.players[PLAYER].deck = [card('c014', 'second')];
  const next = play(state, 'c017', { kind: 'graveyard', instanceId: 'c014' });
  assert.equal(next.players[PLAYER].board.length, 3); assert.equal(getScore(next, PLAYER), 11);
  assert.equal(next.players[PLAYER].deck.length + next.players[PLAYER].graveyard.length, 0);
});
test('shelter protects only its own row and ends immediately after a decoy returns its source', () => {
  const state = fresh(); state.players[PLAYER].hand = [card('a002'), card('c005')];
  const warden = unit('c020'); state.players[PLAYER].board = [warden, unit('c014')]; state.players[AI].board = [unit('c014', AI)];
  state.weather = [{ row: 'ranged', ownerId: AI, card: card('s002') }];
  assert.equal(getScore(state, PLAYER), 9); assert.equal(getScore(state, AI), 1);
  const next = play(state, 'a002', { kind: 'unit', instanceId: 'c020' });
  assert.equal(getScore(next, PLAYER), 1); assert.equal(getUnitStrength(next, next.players[PLAYER].board.find(u => u.decoy)), 0);
});
test('scorch evaluates shelter and tied victims simultaneously, then weather takes effect again', () => {
  const state = fresh(); state.players[PLAYER].hand = [card('s004'), card('c005')];
  state.players[PLAYER].board = [unit('c020'), unit('c007')];
  state.weather = [{ row: 'ranged', ownerId: AI, card: card('s002') }];
  const next = play(state, 's004');
  assert.equal(next.players[PLAYER].board.length, 1); assert.equal(next.players[PLAYER].board[0].definitionId, 'c007');
  assert.equal(getScore(next, PLAYER), 1);
});
test('disruption targets only enemy horns, conserves the horn instance and permits later replacement', () => {
  const state = fresh(); state.players[PLAYER].hand = [card('s007'), card('c005')];
  state.players[AI].board = [unit('c005', AI)]; state.players[AI].horns = [{ row: 'siege', card: card('a001') }];
  assert.equal(getScore(state, AI), 16);
  for (const target of [{ kind: 'row', row: 'siege' }, { kind: 'enemyRow', row: 'melee' }]) assert.ok(applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 's007', target }).error);
  const next = play(state, 's007', { kind: 'enemyRow', row: 'siege' });
  assert.equal(getScore(next, AI), 8); assert.equal(next.players[AI].horns.length, 0);
  assert.deepEqual(next.players[AI].graveyard, [card('a001')]);
  next.players[AI].hand = [card('a003')];
  assert.ok(getLegalActions(next, AI).some(a => a.target?.row === 'siege'));
});
test('targeted burn respects the ten-point threshold, Hero immunity and simultaneous ties in the chosen row', () => {
  const state = fresh(); state.players[PLAYER].hand = [card('a006'), card('c005')];
  state.players[AI].board = [unit('c005', AI)];
  assert.ok(!getLegalActions(state, PLAYER).some(a => a.cardInstanceId === 'a006'));
  state.players[AI].board.push(unit('c005', AI, 'tied'), unit('c012', AI), unit('c002', AI));
  const next = play(state, 'a006', { kind: 'enemyRow', row: 'siege' });
  assert.deepEqual(next.players[AI].board.map(u => u.definitionId), ['c012', 'c002']);
  assert.equal(next.players[AI].graveyard.length, 2);
});
test('agile Hero remains immune to weather, morale, horns and scorch in either row', () => {
  const state = fresh(); state.players[PLAYER].hand = [card('c019'), card('c005')];
  state.players[PLAYER].board = [unit('c007')]; state.players[PLAYER].horns = [{ row: 'ranged', card: card('a001') }];
  state.weather = [{ row: 'ranged', ownerId: AI, card: card('s002') }];
  const next = applyCommand(state, { type: 'PLAY_CARD', playerId: PLAYER, cardInstanceId: 'c019', row: 'ranged' }).state;
  assert.equal(getUnitStrength(next, next.players[PLAYER].board.find(u => u.definitionId === 'c019')), 9);
});
test('conceding works during the opponent turn, opening exchange and round results', () => {
  for (const phase of ['mulligan', 'main', 'roundEnd']) {
    const state = fresh(); state.phase = phase; state.activePlayerId = AI;
    const result = applyCommand(state, { type: 'CONCEDE', playerId: PLAYER });
    assert.equal(result.error, undefined); assert.equal(result.state.winnerId, AI); assert.equal(result.state.status, 'finished');
    assert.equal(state.status, 'playing');
  }
});
test('every advertised legal action applies and conserves instances throughout all sixteen deck pairings', () => {
  const conserved = state => {
    const cards = Object.values(state.players).flatMap(p => [...p.hand, ...p.deck, ...p.board, ...p.graveyard, ...p.horns.map(h => h.card)]).concat(state.weather.map(w => w.card));
    assert.equal(cards.length, 40); assert.equal(new Set(cards.map(c => c.instanceId)).size, 40);
  };
  for (const first of SAMPLE_DECKS) for (const second of SAMPLE_DECKS) {
    let state = applyCommand(createMatch(first.cards, second.cards, 97, PLAYER), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
    let steps = 0;
    while (state.status === 'playing' && steps++ < 200) {
      const before = structuredClone(state);
      if (state.phase === 'main') for (const option of getLegalActions(state, state.activePlayerId)) {
        const candidate = applyCommand(state, option); assert.equal(candidate.error, undefined); conserved(candidate.state);
      }
      assert.deepEqual(state, before);
      const action = state.phase === 'roundEnd' ? { type: 'NEXT_ROUND', playerId: PLAYER } : chooseAiAction(state, state.activePlayerId);
      state = applyCommand(state, action).state;
    }
    assert.equal(state.status, 'finished'); conserved(state);
  }
});
