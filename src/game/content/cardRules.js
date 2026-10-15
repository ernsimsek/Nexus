import { ALL_CARDS } from '@/lib/gameData';
export const GAME_CARDS = ALL_CARDS;
export const GAME_CARD_BY_ID = Object.fromEntries(GAME_CARDS.map(card => [card.id, card]));
export function getGameCard(id) {
  return Object.hasOwn(GAME_CARD_BY_ID, id) ? GAME_CARD_BY_ID[id] : null;
}
