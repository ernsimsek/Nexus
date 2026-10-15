import { getGameCard } from '@/game/content/cardRules';
import { ROWS } from '@/game/content/roundCards';
export const PLAYER = 'player';
export const AI = 'ai';
export const RULES = { maxDeck: 20, minUnits: 12, maxCopies: 2, startingHand: 10, mulliganLimit: 2, roundLives: 2 };
const enemyId = id => id === PLAYER ? AI : PLAYER;
export const cardView = card => ({ ...getGameCard(card.definitionId), instanceId: card.instanceId });
export const unitView = unit => ({ ...cardView(unit), ...unit });
const log = (state, text, values = {}) => { state.log = [{ id: state.nextLogId++, text, values }, ...state.log].slice(0, 40); };
function shuffle(cards, seed) {
  const result = [...cards];
  let next = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    next = (Math.imul(next, 1664525) + 1013904223) >>> 0;
    const j = next % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return { cards: result, seed: next };
}
export function validateDeck(ids) {
  if (!Array.isArray(ids) || ids.length !== 20) return { valid: false, message: 'A deck needs exactly 20 cards.' };
  const counts = Object.create(null);
  let units = 0;
  for (const id of ids) {
    const card = typeof id === 'string' ? getGameCard(id) : null;
    if (!card) return { valid: false, message: 'The deck contains an unknown card.' };
    counts[id] = (counts[id] || 0) + 1;
    if (counts[id] > (card.hero ? 1 : 2)) return { valid: false, message: 'Maximum 2 copies per card; Heroes are limited to 1.' };
    if (card.type === 'character') units++;
  }
  return units >= 12 ? { valid: true } : { valid: false, message: 'Include at least 12 units in your 20-card deck.' };
}
export function createMatch(playerDeck, aiDeck, seed = Date.now(), firstPlayerId = seed & 1 ? AI : PLAYER) {
  for (const ids of [playerDeck, aiDeck]) { const check = validateDeck(ids); if (!check.valid) throw new Error(check.message); }
  if (![PLAYER, AI].includes(firstPlayerId)) throw new Error('Invalid first player.');
  const make = (id, ids, randomSeed) => {
    const cards = shuffle(ids.map((definitionId, index) => ({ definitionId, instanceId: id + '-' + index })), randomSeed).cards;
    return { id, hand: cards.slice(0, 10), deck: cards.slice(10), board: [], graveyard: [], horns: [], passed: false, lives: 2, roundsWon: 0, stats: { cardsPlayed: 0 } };
  };
  return {
    version: 3, ruleset: 'nexus-rounds', matchId: 'rounds-' + seed, rngSeed: seed >>> 0,
    status: 'playing', phase: 'mulligan', activePlayerId: PLAYER, firstPlayerId, roundStarterId: firstPlayerId,
    roundNumber: 1, turnNumber: 0, winnerId: null, rounds: [], weather: [],
    players: { [PLAYER]: make(PLAYER, playerDeck, seed), [AI]: make(AI, aiDeck, seed ^ 0xA5A5A5A5) },
    log: [{ id: 1, text: 'Choose up to 2 cards to exchange. Your hand must last the whole match.' }], nextLogId: 2,
  };
}
// Derived on demand, without a stale cache: the engine also evaluates mutable draft states.
function scoreSide(state, id) {
  const side = state.players[id];
  const info = Object.fromEntries(ROWS.map(row => [row, { morale: 0, sheltered: false, counts: Object.create(null), weather: state.weather.some(w => w.row === row), horn: side.horns.some(h => h.row === row) }]));
  for (const unit of side.board) {
    if (unit.decoy) continue;
    const card = getGameCard(unit.definitionId), row = info[unit.row];
    row.counts[unit.definitionId] = (row.counts[unit.definitionId] || 0) + 1;
    if (card.effect === 'morale') row.morale++;
    if (card.effect === 'shelter') row.sheltered = true;
  }
  const rows = { melee: 0, ranged: 0, siege: 0 }, strengths = Object.create(null);
  let total = 0;
  for (const unit of side.board) {
    const card = getGameCard(unit.definitionId), row = info[unit.row];
    let value = 0;
    if (!unit.decoy) {
      if (card.hero) value = card.power;
      else {
        value = row.weather && !row.sheltered ? 1 : card.power;
        if (card.effect === 'bond') value *= row.counts[unit.definitionId];
        value += row.morale - (card.effect === 'morale' ? 1 : 0);
        if (row.horn) value *= 2;
      }
    }
    strengths[unit.instanceId] = value; rows[unit.row] += value; total += value;
  }
  return { total, rows, strengths, shelteredRows: ROWS.filter(row => info[row].sheltered) };
}
export const getBattleScores = state => ({ [PLAYER]: scoreSide(state, PLAYER), [AI]: scoreSide(state, AI) });
export const getUnitStrength = (state, unit) => scoreSide(state, unit.sideId).strengths[unit.instanceId] ?? 0;
export const getRowScore = (state, id, row) => scoreSide(state, id).rows[row];
export const getScore = (state, id) => scoreSide(state, id).total;
function discardUnit(state, unit) {
  state.players[unit.sideId].board = state.players[unit.sideId].board.filter(u => u.instanceId !== unit.instanceId);
  state.players[unit.ownerId].graveyard.push({ definitionId: unit.definitionId, instanceId: unit.instanceId });
}
function burn(state, units) {
  const eligible = units.filter(u => !u.decoy && !getGameCard(u.definitionId).hero);
  const scores = getBattleScores(state);
  const strength = unit => scores[unit.sideId].strengths[unit.instanceId];
  const highest = Math.max(0, ...eligible.map(strength));
  const victims = eligible.filter(u => highest > 0 && strength(u) === highest);
  victims.forEach(unit => discardUnit(state, unit));
  if (victims.length) log(state, 'Burn discarded {count} units: {names}.', { count: victims.length, names: victims.map(u => getGameCard(u.definitionId).name).join(', ') });
}
function clearWeather(state) {
  if (state.weather.length) log(state, 'All weather effects cleared.');
  for (const weather of state.weather) state.players[weather.ownerId].graveyard.push(weather.card);
  state.weather = [];
}
function placeUnit(state, playerId, instance, row, reviveId = null, revivedByMedic = false) {
  const definition = getGameCard(instance.definitionId);
  const sideId = definition.effect === 'spy' ? enemyId(playerId) : playerId;
  state.players[sideId].board.push({ ...instance, ownerId: playerId, sideId, row });
  const player = state.players[playerId];
  if (definition.effect === 'muster') {
    // Remove all companions before placing them so calling/reviving cannot duplicate instances.
    const companions = [...player.hand, ...player.deck].filter(c => c.definitionId === instance.definitionId);
    player.hand = player.hand.filter(c => c.definitionId !== instance.definitionId);
    player.deck = player.deck.filter(c => c.definitionId !== instance.definitionId);
    for (const companion of companions) state.players[sideId].board.push({ ...companion, ownerId: playerId, sideId, row });
    if (companions.length) log(state, 'Muster called {count} extra units.', { count: companions.length });
  }
  if (definition.effect === 'medic' && revivedByMedic) {
    reviveId = player.graveyard.find(c => getGameCard(c.definitionId).type === 'character' && !getGameCard(c.definitionId).hero)?.instanceId || null;
  }
  if (definition.effect === 'spy') {
    const drawn = player.deck.splice(0, 2); player.hand.push(...drawn);
    log(state, 'Spy drew {count} cards.', { count: drawn.length });
  }
  if (definition.effect === 'scorchRow' && getRowScore(state, enemyId(playerId), row) >= 10) burn(state, state.players[enemyId(playerId)].board.filter(u => u.row === row));
  if (definition.effect === 'medic' && reviveId) {
    const index = player.graveyard.findIndex(c => c.instanceId === reviveId);
    const revived = player.graveyard.splice(index, 1)[0];
    log(state, 'Medic revived {name}.', { name: getGameCard(revived.definitionId).name });
    placeUnit(state, playerId, revived, getGameCard(revived.definitionId).row, null, true);
  }
}
export function getLegalTargets(state, playerId, definition) {
  if (!definition?.target) return [];
  const player = state.players[playerId];
  if (definition.target === 'enemyRow') {
    const enemy = state.players[enemyId(playerId)];
    const scores = scoreSide(state, enemy.id);
    return ROWS.filter(row => definition.effect === 'disrupt' ? enemy.horns.some(h => h.row === row)
      : scores.rows[row] >= 10 && enemy.board.some(u => u.row === row && !u.decoy && !getGameCard(u.definitionId).hero))
      .map(row => ({ kind: 'enemyRow', row }));
  }
  if (definition.target === 'row') return ROWS.filter(row => !player.horns.some(h => h.row === row)).map(row => ({ kind: 'row', row }));
  if (definition.target === 'friendlyUnit') return player.board.filter(u => !u.decoy && !getGameCard(u.definitionId).hero).map(u => ({ kind: 'unit', instanceId: u.instanceId }));
  if (definition.target === 'graveyard') return player.graveyard.filter(c => getGameCard(c.definitionId).type === 'character' && !getGameCard(c.definitionId).hero).map(c => ({ kind: 'graveyard', instanceId: c.instanceId }));
  return [];
}
function settleRound(state) {
  const scores = { [PLAYER]: getScore(state, PLAYER), [AI]: getScore(state, AI) };
  const winnerId = scores[PLAYER] === scores[AI] ? null : scores[PLAYER] > scores[AI] ? PLAYER : AI;
  for (const id of [PLAYER, AI]) {
    if (winnerId !== id) state.players[id].lives--;
    else state.players[id].roundsWon++;
  }
  state.rounds.push({ number: state.roundNumber, scores, winnerId });
  log(state, 'Round ' + state.roundNumber + ': ' + scores[PLAYER] + ' — ' + scores[AI]);
  if (state.players[PLAYER].lives === 0 || state.players[AI].lives === 0) {
    state.status = 'finished'; state.phase = 'finished';
    state.winnerId = state.players[PLAYER].lives === state.players[AI].lives ? null : state.players[PLAYER].lives > 0 ? PLAYER : AI;
  } else state.phase = 'roundEnd';
}
function advance(state, playedBy) {
  for (const id of [PLAYER, AI]) if (!state.players[id].hand.length && !state.players[id].passed) {
    state.players[id].passed = true;
    log(state, id === PLAYER ? 'Your hand is empty. You automatically passed this round.' : 'Nexus AI has no cards left and automatically passed this round.');
  }
  if (state.players[PLAYER].passed && state.players[AI].passed) { settleRound(state); return; }
  state.activePlayerId = state.players[enemyId(playedBy)].passed ? playedBy : enemyId(playedBy);
}
const sameTarget = (a, b) => a?.kind === b?.kind && (['row', 'enemyRow'].includes(a.kind) ? a.row === b.row : a.instanceId === b.instanceId);
export function applyCommand(previous, command) {
  const fail = error => ({ state: previous, error });
  if (!previous || previous.status !== 'playing') return fail('The match is over.');
  if (!command || typeof command !== 'object' || ![PLAYER, AI].includes(command.playerId)) return fail('Invalid game action.');
  if (command.type === 'NEXT_ROUND') {
    if (previous.phase !== 'roundEnd' || command.playerId !== PLAYER) return fail('The round is not finished.');
    const state = structuredClone(previous);
    const last = state.rounds.at(-1);
    for (const id of [PLAYER, AI]) {
      for (const unit of [...state.players[id].board]) discardUnit(state, unit);
      state.players[id].graveyard.push(...state.players[id].horns.map(h => h.card));
      state.players[id].horns = []; state.players[id].passed = false;
    }
    clearWeather(state);
    state.roundNumber++;
    state.roundStarterId = last.winnerId || enemyId(state.roundStarterId);
    state.activePlayerId = state.roundStarterId; state.phase = 'main';
    log(state, 'Round {number} started. Your remaining hand carries over.', { number: state.roundNumber });
    advance(state, enemyId(state.activePlayerId));
    return { state };
  }
  if (command.type === 'CONCEDE') {
    const state = structuredClone(previous);
    state.status = 'finished'; state.phase = 'finished'; state.winnerId = enemyId(command.playerId);
    log(state, command.playerId === PLAYER ? 'You conceded the match.' : 'Nexus AI conceded the match.');
    return { state };
  }
  if (command.playerId !== previous.activePlayerId) return fail('It is not your turn.');
  if (previous.phase === 'mulligan') {
    if (command.type !== 'MULLIGAN') return fail('Choose your opening hand first.');
    const ids = command.cardInstanceIds || [];
    if (!Array.isArray(ids) || ids.length > 2 || new Set(ids).size !== ids.length || ids.some(id => !previous.players[PLAYER].hand.some(c => c.instanceId === id))) return fail('Exchange at most 2 cards from your hand.');
    const state = structuredClone(previous);
    const player = state.players[PLAYER];
    const returned = player.hand.filter(c => ids.includes(c.instanceId));
    player.hand = [...player.hand.filter(c => !ids.includes(c.instanceId)), ...player.deck.splice(0, returned.length)];
    const shuffled = shuffle([...player.deck, ...returned], state.rngSeed);
    player.deck = shuffled.cards; state.rngSeed = shuffled.seed;
    state.phase = 'main'; state.activePlayerId = state.firstPlayerId;
    log(state, 'Opening hand confirmed. No automatic draw on turns or rounds.');
    return { state };
  }
  if (previous.phase !== 'main' || previous.players[command.playerId].passed) return fail('You have already passed this round.');
  if (command.type !== 'PLAY_CARD' && command.type !== 'PASS') return fail('Invalid game action.');
  const state = structuredClone(previous);
  const player = state.players[command.playerId];
  if (command.type === 'PASS') {
    player.passed = true;
    log(state, command.playerId === PLAYER ? 'You passed for this round.' : 'Nexus AI passed for this round.');
  } else {
    const index = player.hand.findIndex(c => c.instanceId === command.cardInstanceId);
    if (index < 0) return fail('That card is not in your hand.');
    const instance = player.hand[index];
    const definition = getGameCard(instance.definitionId);
    const row = command.row || definition.row;
    if (definition.type === 'character' && !(definition.agile ? ['melee', 'ranged'] : [definition.row]).includes(row)) return fail('Choose a valid combat row.');
    const targets = getLegalTargets(state, command.playerId, definition);
    if (definition.target && !(definition.effect === 'medic' && !targets.length && !command.target) && !targets.some(t => sameTarget(t, command.target))) return fail('Choose a valid target.');
    if (!definition.target && command.target) return fail('This card does not use a target.');
    if (definition.effect === 'weather' && state.weather.some(w => w.row === definition.weatherRow)) return fail('That weather is already active.');
    player.hand.splice(index, 1); player.stats.cardsPlayed++;
    log(state, (command.playerId === PLAYER ? 'You' : 'Nexus AI') + ' · ' + definition.name);
    if (definition.type === 'character') placeUnit(state, command.playerId, instance, row, command.target?.instanceId);
    else if (definition.effect === 'horn') player.horns.push({ row: command.target.row, card: instance });
    else if (definition.effect === 'weather') state.weather.push({ row: definition.weatherRow, ownerId: command.playerId, card: instance });
    else {
      player.graveyard.push(instance);
      if (definition.effect === 'clearWeather') clearWeather(state);
      if (definition.effect === 'scorch') burn(state, [...state.players[PLAYER].board, ...state.players[AI].board]);
      if (definition.effect === 'burnRow') burn(state, state.players[enemyId(command.playerId)].board.filter(u => u.row === command.target.row));
      if (definition.effect === 'disrupt') {
        const enemy = state.players[enemyId(command.playerId)];
        const removed = enemy.horns.filter(h => h.row === command.target.row);
        enemy.graveyard.push(...removed.map(h => h.card));
        enemy.horns = enemy.horns.filter(h => h.row !== command.target.row);
        log(state, 'Enemy horn removed from {row}.', { row: command.target.row });
      }
      if (definition.effect === 'decoy') {
        const unit = player.board.find(u => u.instanceId === command.target.instanceId);
        player.board = player.board.filter(u => u.instanceId !== unit.instanceId);
        player.hand.push({ definitionId: unit.definitionId, instanceId: unit.instanceId });
        player.graveyard.pop();
        player.board.push({ ...instance, row: unit.row, ownerId: command.playerId, sideId: command.playerId, decoy: true });
        log(state, 'Decoy returned {name} to hand.', { name: getGameCard(unit.definitionId).name });
      }
    }
  }
  state.turnNumber++;
  advance(state, command.playerId);
  return { state };
}
export function getLegalActions(state, playerId) {
  if (!state || state.status !== 'playing' || state.phase !== 'main' || state.activePlayerId !== playerId || state.players[playerId].passed) return [];
  /** @type {Array<{ type: string, playerId: string, cardInstanceId?: string, row?: string, target?: any }>} */
  const actions = [];
  for (const instance of state.players[playerId].hand) {
    const definition = getGameCard(instance.definitionId);
    if (definition.effect === 'weather' && state.weather.some(w => w.row === definition.weatherRow)) continue;
    const rows = definition.agile ? ['melee', 'ranged'] : [definition.row];
    const targets = getLegalTargets(state, playerId, definition);
    const choices = !definition.target || (definition.effect === 'medic' && !targets.length) ? [null] : targets;
    for (const row of rows) for (const target of choices) actions.push({ type: 'PLAY_CARD', playerId, cardInstanceId: instance.instanceId, ...(row ? { row } : {}), ...(target ? { target } : {}) });
  }
  actions.push({ type: 'PASS', playerId });
  return actions;
}
export function getMatchSummary(state, playerId = PLAYER) {
  if (!state || state.status !== 'finished') return null;
  return { result: state.winnerId === null ? 'draw' : state.winnerId === playerId ? 'victory' : 'defeat',
    turns: state.turnNumber, cardsPlayed: state.players[playerId].stats.cardsPlayed,
    rounds: state.rounds, roundsWon: state.players[playerId].roundsWon, cardsRemaining: state.players[playerId].hand.length };
}
