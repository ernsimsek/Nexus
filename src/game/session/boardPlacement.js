import { getGameCard } from '@/game/content/cardRules';
import { AI, PLAYER, getLegalActions } from '@/game/domain/engine';

// UI destinations come from the engine's legal commands, never from guessed rules.
export function getBoardPlacements(state, instanceId, actions = getLegalActions(state, PLAYER)) {
  const instance = state?.players[PLAYER].hand.find(card => card.instanceId === instanceId);
  const card = instance && getGameCard(instance.definitionId);
  if (!card) return [];
  return actions.filter(action => action.type === 'PLAY_CARD' && action.cardInstanceId === instanceId).map(action => {
    let zone = 'special';
    if (action.target?.kind === 'unit') zone = `unit:${action.target.instanceId}`;
    else if (action.target?.kind === 'row' || action.target?.kind === 'enemyRow') {
      zone = `row:${action.target.kind === 'enemyRow' ? AI : PLAYER}:${action.target.row}`;
    } else if (card.type === 'character') {
      zone = `row:${card.effect === 'spy' ? AI : PLAYER}:${action.row || card.row}`;
    }
    return { zone, action };
  });
}

export function actionsForZone(placements, zone) {
  return placements.filter(placement => placement.zone === zone).map(placement => placement.action);
}
