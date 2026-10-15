import { performance } from 'node:perf_hooks';
import { createMatch, applyCommand, getScore, PLAYER, AI } from '../src/game/domain/engine.js';
import { chooseAiAction } from '../src/game/ai/chooseAction.js';
import { SAMPLE_DECKS } from '../src/lib/gameData.js';
const state = applyCommand(createMatch(SAMPLE_DECKS[0].cards, SAMPLE_DECKS[1].cards, 42, AI), { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
// Use actual deck instances: twenty units on the field plus the AI's opening hand.
for (const id of [PLAYER, AI]) {
  const side = state.players[id];
  const available = id === PLAYER ? [...side.hand, ...side.deck] : [...side.deck];
  side.board = available.map((c, index) => ({ ...c, definitionId: ['c004', 'c002', 'c010', 'c001'][index % 4], ownerId: id, sideId: id, row: 'melee' }));
  side.deck = []; if (id === PLAYER) side.hand = [];
  side.horns = [{ row: 'melee', card: { definitionId: 'a001', instanceId: 'benchmark-' + id } }];
}
state.weather = [{ row: 'melee', ownerId: PLAYER, card: { definitionId: 's001', instanceId: 'benchmark-weather' } }];
function measure(fn, iterations) {
  for (let i = 0; i < 100; i++) fn();
  const samples = [];
  for (let run = 0; run < 7; run++) { const start = performance.now(); for (let i = 0; i < iterations; i++) fn(); samples.push((performance.now() - start) / iterations); }
  samples.sort((a, b) => a - b);
  return +samples[3].toFixed(6);
}
console.log(JSON.stringify({ fixture: '30 board units, bond/morale/hero/weather/horn; same seed and AI hand', scorePairMedianMs: measure(() => getScore(state, PLAYER) + getScore(state, AI), 10000), aiDecisionMedianMs: measure(() => chooseAiAction(state), 200) }, null, 2));
