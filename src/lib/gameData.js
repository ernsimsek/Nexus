// NEXUS Card Game - Complete Card Data & Game Configuration

export const RARITIES = {
  common: { name: 'Common', color: '#8B9CAF', glow: 'rgba(139,156,175,0.3)', tier: 1 },
  rare: { name: 'Rare', color: '#3B82F6', glow: 'rgba(59,130,246,0.4)', tier: 2 },
  epic: { name: 'Epic', color: '#A855F7', glow: 'rgba(168,85,247,0.5)', tier: 3 },
  legendary: { name: 'Legendary', color: '#F59E0B', glow: 'rgba(245,158,11,0.5)', tier: 4 },
  mythic: { name: 'Mythic', color: '#EC4899', glow: 'rgba(236,72,153,0.6)', tier: 5 },
};

export const CARD_TYPES = {
  character: { name: 'Character', icon: '⚔️', color: '#22D3EE' },
  spell: { name: 'Spell', icon: '✨', color: '#A855F7' },
  ability: { name: 'Ability', icon: '🔮', color: '#3B82F6' },
  equipment: { name: 'Equipment', icon: '🛡️', color: '#F59E0B' },
};

export const ALL_CARDS = [
  // CHARACTER CARDS
  { id: 'c001', name: 'Void Walker', type: 'character', rarity: 'legendary', cost: 6, attack: 7, health: 5, ability: 'Phase Shift: Cannot be targeted for one turn after being played.', description: 'Born from the space between dimensions, the Void Walker exists in multiple realities simultaneously.', flavor: '"I am everywhere. I am nowhere."', owned: true },
  { id: 'c002', name: 'Neon Sentinel', type: 'character', rarity: 'epic', cost: 4, attack: 4, health: 6, ability: 'Barrier: Absorbs the first 2 damage dealt to adjacent allies.', description: 'A cybernetic guardian forged from pure light energy.', flavor: '"My shield is the last thing darkness sees."', owned: true },
  { id: 'c003', name: 'Chrono Sage', type: 'character', rarity: 'mythic', cost: 8, attack: 5, health: 8, ability: 'Time Warp: Draw 2 cards and take an extra turn.', description: 'Master of temporal manipulation, bending the flow of time itself.', flavor: '"Tomorrow is just yesterday with better planning."', owned: true },
  { id: 'c004', name: 'Spark Wisp', type: 'character', rarity: 'common', cost: 1, attack: 1, health: 2, ability: 'Quick Strike: Attacks immediately when played.', description: 'A tiny creature of living electricity.', flavor: '"Bzzt!"', owned: true },
  { id: 'c005', name: 'Iron Colossus', type: 'character', rarity: 'rare', cost: 5, attack: 6, health: 7, ability: 'Fortify: Gains +1 health at the end of each turn.', description: 'An ancient construct reactivated by Nexus energy.', flavor: '"Systems... online. Directive: protect."', owned: true },
  { id: 'c006', name: 'Shadow Dancer', type: 'character', rarity: 'epic', cost: 3, attack: 5, health: 3, ability: 'Stealth: Cannot be attacked until it deals damage.', description: 'Moves through darkness like a whisper through silence.', flavor: '"You only see me when I want you to."', owned: true },
  { id: 'c007', name: 'Crystal Weaver', type: 'character', rarity: 'rare', cost: 3, attack: 2, health: 4, ability: 'Mana Surge: Gain 1 extra mana crystal next turn.', description: 'Harnesses the raw energy of Nexus crystals.', flavor: '"Every crystal sings a different frequency."', owned: true },
  { id: 'c008', name: 'Plasma Drake', type: 'character', rarity: 'legendary', cost: 7, attack: 8, health: 6, ability: 'Inferno: Deals 3 damage to all enemy characters.', description: 'A dragon composed entirely of superheated plasma.', flavor: '"The sky burns where I fly."', owned: true },
  { id: 'c009', name: 'Data Phantom', type: 'character', rarity: 'common', cost: 2, attack: 2, health: 2, ability: 'Copy: Becomes a copy of the next card played.', description: 'A sentient data fragment seeking an identity.', flavor: '"I am what you make me."', owned: true },
  { id: 'c010', name: 'Quantum Knight', type: 'character', rarity: 'epic', cost: 5, attack: 5, health: 5, ability: 'Dual State: Exists as both 5/5 and 3/7 — choose when attacked.', description: 'A warrior who exists in superposition.', flavor: '"Which version of me will you face?"', owned: true },
  { id: 'c011', name: 'Nova Priestess', type: 'character', rarity: 'rare', cost: 4, attack: 3, health: 5, ability: 'Restore: Heals 3 health to a friendly character.', description: 'Channels stellar energy to mend wounds.', flavor: '"From starlight, renewal."', owned: true },
  { id: 'c012', name: 'Nexus Guardian', type: 'character', rarity: 'mythic', cost: 9, attack: 9, health: 9, ability: 'Absolute Shield: Immune to spells and abilities for 2 turns.', description: 'The ultimate protector of the Nexus realm.', flavor: '"I am the gate. I am the wall. I am the end."', owned: false },

  // SPELL CARDS
  { id: 's001', name: 'Rift Bolt', type: 'spell', rarity: 'common', cost: 2, attack: null, health: null, ability: 'Deal 3 damage to a target.', description: 'A concentrated bolt of dimensional energy.', flavor: '"Tear through."', owned: true },
  { id: 's002', name: 'Neural Overload', type: 'spell', rarity: 'rare', cost: 4, attack: null, health: null, ability: 'Deal 2 damage to all enemy characters and draw 1 card.', description: 'Overwhelms enemy neural networks with data.', flavor: '"Too much signal, not enough bandwidth."', owned: true },
  { id: 's003', name: 'Dimensional Collapse', type: 'spell', rarity: 'legendary', cost: 7, attack: null, health: null, ability: 'Destroy all characters with 4 or less attack.', description: 'Folds reality until only the strongest remain.', flavor: '"Space compresses. The weak vanish."', owned: true },
  { id: 's004', name: 'Energy Drain', type: 'spell', rarity: 'common', cost: 1, attack: null, health: null, ability: 'Steal 2 health from an enemy character.', description: 'Siphons life force from the target.', flavor: '"What is yours is now mine."', owned: true },
  { id: 's005', name: 'Singularity', type: 'spell', rarity: 'mythic', cost: 10, attack: null, health: null, ability: 'Destroy all enemy characters. Deal 5 damage to the enemy player.', description: 'Creates a point of infinite density that consumes everything.', flavor: '"Everything ends. Right now."', owned: false },
  { id: 's006', name: 'Flux Shield', type: 'spell', rarity: 'rare', cost: 3, attack: null, health: null, ability: 'Give a character +0/+4 and Barrier until your next turn.', description: 'Wraps the target in a protective temporal bubble.', flavor: '"Time itself becomes armor."', owned: true },

  // ABILITY CARDS
  { id: 'a001', name: 'Overclock', type: 'ability', rarity: 'rare', cost: 2, attack: null, health: null, ability: 'Give a character +3 attack this turn. It takes 1 damage at end of turn.', description: 'Pushes a unit beyond its operational limits.', flavor: '"Warning: thermal threshold exceeded."', owned: true },
  { id: 'a002', name: 'Phase Walk', type: 'ability', rarity: 'epic', cost: 3, attack: null, health: null, ability: 'Return a character to your hand. It costs 2 less next time.', description: 'Briefly shifts a unit out of the current timeline.', flavor: '"Now you see me…"', owned: true },
  { id: 'a003', name: 'Nexus Surge', type: 'ability', rarity: 'legendary', cost: 5, attack: null, health: null, ability: 'All friendly characters gain +2/+2 permanently.', description: 'Channels the raw power of the Nexus into every ally.', flavor: '"Rise. All of you. Rise."', owned: true },
  { id: 'a004', name: 'Glitch', type: 'ability', rarity: 'common', cost: 1, attack: null, health: null, ability: 'Swap the attack and health of a character.', description: 'Introduces a data error into a unit\'s core matrix.', flavor: '"Something went wrong. Or did it?"', owned: true },
  { id: 'a005', name: 'Echo Strike', type: 'ability', rarity: 'epic', cost: 4, attack: null, health: null, ability: 'A character attacks twice this turn.', description: 'Creates a temporal echo of an attack.', flavor: '"Hit them once, hit them twice, hit them—"', owned: true },

  // EQUIPMENT CARDS
  { id: 'e001', name: 'Photon Blade', type: 'equipment', rarity: 'rare', cost: 3, attack: 3, health: null, ability: 'Equip: +3 attack. Durability: 2 attacks.', description: 'A blade forged from concentrated light.', flavor: '"Cuts through matter like it isn\'t there."', owned: true },
  { id: 'e002', name: 'Quantum Armor', type: 'equipment', rarity: 'epic', cost: 4, attack: null, health: 5, ability: 'Equip: +5 health. Reduces damage taken by 1.', description: 'Armor that exists in a state of quantum resilience.', flavor: '"Every hit makes it stronger."', owned: true },
  { id: 'e003', name: 'Infinity Core', type: 'equipment', rarity: 'mythic', cost: 6, attack: 2, health: 2, ability: 'Equip: +2/+2. At the start of your turn, gain +1/+1.', description: 'A self-evolving power source of limitless potential.', flavor: '"It grows. It adapts. It ascends."', owned: false },
  { id: 'e004', name: 'Stasis Helm', type: 'equipment', rarity: 'common', cost: 2, attack: null, health: 3, ability: 'Equip: +3 health. Immune to the first spell targeting this character.', description: 'A helmet that freezes incoming magical energy.', flavor: '"Your spell? Denied."', owned: true },
  { id: 'e005', name: 'Plasma Gauntlets', type: 'equipment', rarity: 'legendary', cost: 5, attack: 4, health: 2, ability: 'Equip: +4/+2. Attacks deal 1 splash damage to adjacent enemies.', description: 'Gauntlets crackling with unstable plasma energy.', flavor: '"Every punch is a small explosion."', owned: true },
];

export const PLAYER_PROFILE = {
  name: 'NexusRunner',
  rank: 'Diamond III',
  level: 47,
  xp: 7250,
  xpToNext: 10000,
  wins: 342,
  losses: 198,
  winStreak: 7,
  bestStreak: 14,
  totalGames: 540,
  cardsCollected: ALL_CARDS.filter(c => c.owned).length,
  totalCards: ALL_CARDS.length,
  decksBuilt: 4,
  favoriteCard: 'Void Walker',
  joinDate: '2024-03-15',
  avatar: null,
};

export const LEADERBOARD_DATA = [
  { rank: 1, name: 'QuantumAce', level: 72, wins: 891, losses: 124, winRate: 87.8, rankTier: 'Mythic I' },
  { rank: 2, name: 'VoidMaster', level: 68, wins: 834, losses: 156, winRate: 84.2, rankTier: 'Mythic II' },
  { rank: 3, name: 'NeonStrike', level: 65, wins: 792, losses: 178, winRate: 81.6, rankTier: 'Mythic III' },
  { rank: 4, name: 'ChronoLord', level: 61, wins: 745, losses: 201, winRate: 78.7, rankTier: 'Legend I' },
  { rank: 5, name: 'PlasmaWolf', level: 58, wins: 698, losses: 215, winRate: 76.4, rankTier: 'Legend II' },
  { rank: 6, name: 'DataShadow', level: 55, wins: 654, losses: 230, winRate: 74.0, rankTier: 'Legend III' },
  { rank: 7, name: 'NexusRunner', level: 47, wins: 342, losses: 198, winRate: 63.3, rankTier: 'Diamond III' },
  { rank: 8, name: 'GlitchHunter', level: 44, wins: 310, losses: 220, winRate: 58.5, rankTier: 'Diamond II' },
  { rank: 9, name: 'NovaFlare', level: 41, wins: 285, losses: 235, winRate: 54.8, rankTier: 'Platinum I' },
  { rank: 10, name: 'RiftBender', level: 38, wins: 260, losses: 250, winRate: 51.0, rankTier: 'Platinum III' },
];

export const SAMPLE_DECKS = [
  {
    id: 'd001',
    name: 'Quantum Aggro',
    cards: ['c001', 'c004', 'c004', 'c006', 'c009', 'c009', 's001', 's001', 's004', 'a001', 'a004', 'a004', 'e001', 'c005', 'c002', 'c007', 's002', 'a002', 'e004', 'e004'],
    description: 'Fast and aggressive deck focused on early board control.',
  },
  {
    id: 'd002',
    name: 'Chrono Control',
    cards: ['c003', 'c002', 'c005', 'c007', 'c010', 'c011', 's002', 's003', 's006', 's006', 'a002', 'a003', 'a005', 'e002', 'e005', 'c001', 's001', 'a001', 'c004', 'c009'],
    description: 'Late-game control deck built around powerful combos.',
  },
];

export const MATCH_STATS = {
  totalDamageDealt: 4582,
  totalCardsPlayed: 1847,
  totalSpellsCast: 623,
  totalCharactersSummoned: 892,
  perfectGames: 23,
  comebackWins: 45,
  longestGame: '42 minutes',
  shortestWin: '3 minutes',
  averageGameLength: '12 minutes',
  mostPlayedCard: 'Rift Bolt',
};

export function getCardById(id) {
  return ALL_CARDS.find(c => c.id === id);
}

export function getCardsByType(type) {
  return ALL_CARDS.filter(c => c.type === type);
}

export function getCardsByRarity(rarity) {
  return ALL_CARDS.filter(c => c.rarity === rarity);
}

export function getOwnedCards() {
  return ALL_CARDS.filter(c => c.owned);
}