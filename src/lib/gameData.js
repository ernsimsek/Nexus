import { ROUND_CARDS } from '@/game/content/roundCards';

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

const CARD_CATALOG = [
  // CHARACTER CARDS
  { id: 'c001', name: 'Void Walker', type: 'character', rarity: 'legendary', description: 'Born from the space between dimensions, the Void Walker exists in multiple realities simultaneously.', flavor: '"I am everywhere. I am nowhere."', owned: true },
  { id: 'c002', name: 'Neon Sentinel', type: 'character', rarity: 'epic', description: 'A cybernetic guardian forged from pure light energy.', flavor: '"My shield is the last thing darkness sees."', owned: true },
  { id: 'c003', name: 'Chrono Sage', type: 'character', rarity: 'mythic', description: 'Master of temporal manipulation, bending the flow of time itself.', flavor: '"Tomorrow is just yesterday with better planning."', owned: true },
  { id: 'c004', name: 'Spark Wisp', type: 'character', rarity: 'common', description: 'A tiny creature of living electricity.', flavor: '"Bzzt!"', owned: true },
  { id: 'c005', name: 'Iron Colossus', type: 'character', rarity: 'rare', description: 'An ancient construct reactivated by Nexus energy.', flavor: '"Systems... online. Directive: protect."', owned: true },
  { id: 'c006', name: 'Shadow Dancer', type: 'character', rarity: 'epic', description: 'Moves through darkness like a whisper through silence.', flavor: '"You only see me when I want you to."', owned: true },
  { id: 'c007', name: 'Crystal Weaver', type: 'character', rarity: 'rare', description: 'Harnesses the raw energy of Nexus crystals.', flavor: '"Every crystal sings a different frequency."', owned: true },
  { id: 'c008', name: 'Plasma Drake', type: 'character', rarity: 'legendary', description: 'A dragon composed entirely of superheated plasma.', flavor: '"The sky burns where I fly."', owned: true },
  { id: 'c009', name: 'Data Phantom', type: 'character', rarity: 'common', description: 'A sentient data fragment seeking an identity.', flavor: '"I am what you make me."', owned: true },
  { id: 'c010', name: 'Quantum Knight', type: 'character', rarity: 'epic', description: 'A warrior who exists in superposition.', flavor: '"Which version of me will you face?"', owned: true },
  { id: 'c011', name: 'Nova Priestess', type: 'character', rarity: 'rare', description: 'Channels stellar energy to mend wounds.', flavor: '"From starlight, renewal."', owned: true },
  { id: 'c012', name: 'Nexus Guardian', type: 'character', rarity: 'mythic', description: 'The ultimate protector of the Nexus realm.', flavor: '"I am the gate. I am the wall. I am the end."', owned: false },

  { id: 'c013', name: 'Ember Pack', type: 'character', rarity: 'rare', description: 'A molten wolf that calls its pack into the close combat row.', flavor: '"One howl. One pack."' },
  { id: 'c014', name: 'Frost Pack', type: 'character', rarity: 'common', description: 'Crystal hunters that gather beyond the mist.', flavor: '"Winter never hunts alone."' },
  { id: 'c015', name: 'Storm Lancer', type: 'character', rarity: 'epic', description: 'A lightning lance that punishes a crowded enemy front line.', flavor: '"Stand together. Fall together."' },
  { id: 'c016', name: 'Siege Twins', type: 'character', rarity: 'rare', description: 'Paired artillery constructs grow stronger together.', flavor: '"Two cores, one purpose."' },
  { id: 'c017', name: 'Dawn Medic', type: 'character', rarity: 'rare', description: 'A radiant healer that returns a fallen ally to battle.', flavor: '"A new dawn, a second chance."' },
  { id: 'c018', name: 'Aether Scout', type: 'character', rarity: 'epic', description: 'An elusive infiltrator who trades enemy siege strength for information.', flavor: '"Their walls hide our next move."' },
  { id: 'c019', name: 'Eclipse Phoenix', type: 'character', rarity: 'legendary', description: 'A solar phoenix that changes rows without yielding to the storm.', flavor: '"Darkness makes my light brighter."' },
  { id: 'c020', name: 'Sun Warden', type: 'character', rarity: 'epic', description: 'A guardian whose warm dome shelters the ranged line.', flavor: '"Let the storm break upon me."' },

  // SPELL CARDS
  { id: 's001', name: 'Rift Bolt', type: 'spell', rarity: 'common', description: 'A concentrated bolt of dimensional energy.', flavor: '"Tear through."', owned: true },
  { id: 's002', name: 'Neural Overload', type: 'spell', rarity: 'rare', description: 'Overwhelms enemy neural networks with data.', flavor: '"Too much signal, not enough bandwidth."', owned: true },
  { id: 's003', name: 'Dimensional Collapse', type: 'spell', rarity: 'legendary', description: 'Folds reality until only the strongest remain.', flavor: '"Space compresses. The weak vanish."', owned: true },
  { id: 's004', name: 'Energy Drain', type: 'spell', rarity: 'common', description: 'Siphons life force from the target.', flavor: '"What is yours is now mine."', owned: true },
  { id: 's005', name: 'Singularity', type: 'spell', rarity: 'mythic', description: 'Creates a point of infinite density that consumes everything.', flavor: '"Everything ends. Right now."', owned: false },
  { id: 's006', name: 'Flux Shield', type: 'spell', rarity: 'rare', description: 'Wraps the target in a protective temporal bubble.', flavor: '"Time itself becomes armor."', owned: true },

  { id: 's007', name: 'Disruption Pulse', type: 'spell', rarity: 'rare', description: 'Breaks enemy command amplification without harming the units.', flavor: '"Silence their signal."' },

  // ABILITY CARDS
  { id: 'a001', name: 'Overclock', type: 'ability', rarity: 'rare', description: 'Pushes a unit beyond its operational limits.', flavor: '"Warning: thermal threshold exceeded."', owned: true },
  { id: 'a002', name: 'Phase Walk', type: 'ability', rarity: 'epic', description: 'Briefly shifts a unit out of the current timeline.', flavor: '"Now you see me…"', owned: true },
  { id: 'a003', name: 'Nexus Surge', type: 'ability', rarity: 'legendary', description: 'Channels the raw power of the Nexus into every ally.', flavor: '"Rise. All of you. Rise."', owned: true },
  { id: 'a004', name: 'Glitch', type: 'ability', rarity: 'common', description: 'Introduces a data error into a unit\'s core matrix.', flavor: '"Something went wrong. Or did it?"', owned: true },
  { id: 'a005', name: 'Echo Strike', type: 'ability', rarity: 'epic', description: 'Creates a temporal echo of an attack.', flavor: '"Hit them once, hit them twice, hit them—"', owned: true },

  { id: 'a006', name: 'Row Inferno', type: 'ability', rarity: 'epic', description: 'A focused flame wave punishes the strongest enemy formation.', flavor: '"Choose where the fire falls."' },

  // EQUIPMENT CARDS
  { id: 'e001', name: 'Photon Blade', type: 'equipment', rarity: 'rare', description: 'A blade forged from concentrated light.', flavor: '"Cuts through matter like it isn\'t there."', owned: true },
  { id: 'e002', name: 'Quantum Armor', type: 'equipment', rarity: 'epic', description: 'Armor that exists in a state of quantum resilience.', flavor: '"Every hit makes it stronger."', owned: true },
  { id: 'e003', name: 'Infinity Core', type: 'equipment', rarity: 'mythic', description: 'A self-evolving power source of limitless potential.', flavor: '"It grows. It adapts. It ascends."', owned: false },
  { id: 'e004', name: 'Stasis Helm', type: 'equipment', rarity: 'common', description: 'A helmet that freezes incoming magical energy.', flavor: '"Your spell? Denied."', owned: true },
  { id: 'e005', name: 'Plasma Gauntlets', type: 'equipment', rarity: 'legendary', description: 'Gauntlets crackling with unstable plasma energy.', flavor: '"Every punch is a small explosion."', owned: true },
];

export const ALL_CARDS = CARD_CATALOG.map(({ id, name, type, rarity, description, flavor }) => ({
  id, name, type, rarity, description, flavor, owned: true,
  art: `/art/cards/${id}.webp`, ...ROUND_CARDS[id],
}));
const CARD_BY_ID = Object.fromEntries(ALL_CARDS.map(card => [card.id, card]));

export const SAMPLE_DECKS = [
  {
    id: 'd001',
    name: 'Nexus Vanguard',
    cards: ['c001', 'c002', 'c002', 'c003', 'c004', 'c004', 'c005', 'c005', 'c006', 'c006', 'c007', 'c008', 'c009', 'c010', 'c010', 'c011', 's006', 's004', 'a002', 'a001'],
    description: 'Bonded units, spies and a horn. Save cards for the next round.',
  },
  {
    id: 'd002',
    name: 'Rift Strategists',
    cards: ['c001', 'c002', 'c003', 'c003', 'c004', 'c005', 'c006', 'c007', 'c007', 'c008', 'c009', 'c009', 'c010', 'c011', 'c011', 'c012', 's001', 's002', 's006', 'e005'],
    description: 'Spies, medics and weather. Win through card advantage.',
  },
  {
    id: 'd003', name: 'Ember Alliance',
    cards: ['c013', 'c013', 'c014', 'c014', 'c016', 'c016', 'c017', 'c017', 'c007', 'c018', 'c003', 'c009', 'c019', 'c020', 'c015', 'c001', 'a001', 's006', 's007', 'a006'],
    description: 'Muster packs, bonded siege units and targeted disruption. Protect your ranged row.',
  },
  {
    id: 'd004', name: 'Storm Keepers',
    cards: ['c020', 'c020', 'c014', 'c014', 'c007', 'c007', 'c017', 'c017', 'c018', 'c018', 'c003', 'c009', 'c019', 'c012', 'c015', 'c005', 's002', 'a001', 's006', 's007'],
    description: 'Sheltered ranged units, spies and medics. Weather and row burns pressure the enemy.',
  },
];

export function getCardById(id) {
  return Object.hasOwn(CARD_BY_ID, id) ? CARD_BY_ID[id] : undefined;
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
