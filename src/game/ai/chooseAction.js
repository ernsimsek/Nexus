import { applyCommand, getLegalActions, getBattleScores, PLAYER, AI } from '@/game/domain/engine';
import { getGameCard } from '@/game/content/cardRules';
export function chooseAiAction(state, playerId = AI) {
  const legal = getLegalActions(state, playerId);
  if (!legal.length) return null;
  const enemy = playerId === PLAYER ? AI : PLAYER;
  const player = state.players[playerId];
  const opponent = state.players[enemy];
  const scores = getBattleScores(state);
  const ours = scores[playerId].total;
  const theirs = scores[enemy].total;
  const pass = { type: 'PASS', playerId };
  if (opponent.passed && ours > theirs) return pass;
  let best = null;
  let bestValue = -Infinity;
  for (const action of legal.filter(a => a.type === 'PLAY_CARD')) {
    const next = applyCommand(state, action).state;
    const nextScores = getBattleScores(next);
    const ownGain = nextScores[playerId].total - ours;
    const enemyGain = nextScores[enemy].total - theirs;
    const drawGain = next.players[playerId].hand.length - player.hand.length + 1;
    const card = getGameCard(player.hand.find(c => c.instanceId === action.cardInstanceId).definitionId);
    let value = ownGain - enemyGain + drawGain * 8;
    // Muster uses reserve cards for immediate strength, rather than drawing them.
    if (card.effect === 'muster') value -= drawGain * 8;
    if (card.effect === 'decoy') value += 5;
    if (opponent.passed && nextScores[playerId].total > nextScores[enemy].total) value = 1000 - (nextScores[playerId].total - nextScores[enemy].total);
    if (value > bestValue) { bestValue = value; best = action; }
  }
  if (!best) return pass;
  if (opponent.passed) {
    const reserve = player.hand.reduce((sum, c) => sum + (getGameCard(c.definitionId).power || 0), 0);
    if (ours + reserve < theirs && player.lives > 1 && bestValue <= 0) return pass;
    return best;
  }
  if (ours > theirs + 8 && player.hand.length < opponent.hand.length) return pass;
  if (theirs - ours > 18 && player.lives > 1 && player.hand.length <= 6) return pass;
  return bestValue <= 0 && ours > theirs ? pass : best;
}
