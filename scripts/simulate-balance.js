import { chooseAiAction } from '../src/game/ai/chooseAction.js';
import { AI, applyCommand, createMatch, PLAYER } from '../src/game/domain/engine.js';
import { SAMPLE_DECKS } from '../src/lib/gameData.js';
const count = Number(process.argv[2] || 200);
if (!Number.isInteger(count) || count < 1 || count > 10000) throw new Error('Choose 1–10000 games per scenario.');
function scenario(first, second) {
  const result = { matchup: first.name + ' vs ' + second.name, games: count, playerWins: 0, aiWins: 0, draws: 0, unfinished: 0, actions: 0, rounds: 0 };
  for (let seed = 1; seed <= count; seed++) {
    let state = createMatch(first.cards, second.cards, seed * 31, seed % 2 ? PLAYER : AI);
    state = applyCommand(state, { type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: [] }).state;
    let actions = 0;
    while (state.status === 'playing' && actions++ < 200) {
      const action = state.phase === 'roundEnd' ? { type: 'NEXT_ROUND', playerId: PLAYER } : chooseAiAction(state, state.activePlayerId);
      const next = applyCommand(state, action);
      if (next.error) throw new Error(next.error);
      state = next.state;
    }
    if (state.status !== 'finished') result.unfinished++;
    else if (state.winnerId === PLAYER) result.playerWins++;
    else if (state.winnerId === AI) result.aiWins++;
    else result.draws++;
    result.actions += actions; result.rounds += state.roundNumber;
  }
  return { ...result, averageActions: +(result.actions / count).toFixed(2), averageRounds: +(result.rounds / count).toFixed(2) };
}
console.log(JSON.stringify([
  ...SAMPLE_DECKS.flatMap(first => SAMPLE_DECKS.map(second => scenario(first, second))),
], null, 2));
