import type { WeaponDef, ShieldDef, Rarity } from '../types'

export const STARTING_SWORD: WeaponDef = {
  id: 'sword_wooden',
  name: 'Wooden Sword',
  slot: 'mainHand',
  archetype: 'sword',
  atk: 1,
  swingTime: 300,
  reach: 48,
  rarity: 'common',
  twoHanded: false,
}

export const WEAPONS: WeaponDef[] = [
  STARTING_SWORD,
  { id: 'sword_iron',       name: 'Iron Sword',        slot: 'mainHand', archetype: 'sword', atk: 3,  swingTime: 300, reach: 48,  rarity: 'uncommon',  twoHanded: false },
  { id: 'sword_steel',      name: 'Steel Blade',        slot: 'mainHand', archetype: 'sword', atk: 6,  swingTime: 300, reach: 48,  rarity: 'rare',      twoHanded: false },
  { id: 'sword_enchanted',  name: 'Enchanted Sword',    slot: 'mainHand', archetype: 'sword', atk: 10, swingTime: 300, reach: 48,  rarity: 'epic',      twoHanded: false },
  { id: 'sword_dragonfang', name: 'Dragonfang Blade',   slot: 'mainHand', archetype: 'sword', atk: 16, swingTime: 300, reach: 48,  rarity: 'legendary', twoHanded: false },

  { id: 'spear_wooden',     name: 'Wooden Spear',       slot: 'mainHand', archetype: 'spear', atk: 2,  swingTime: 500, reach: 72,  rarity: 'common',    twoHanded: false },
  { id: 'spear_iron',       name: 'Iron Spear',         slot: 'mainHand', archetype: 'spear', atk: 4,  swingTime: 500, reach: 72,  rarity: 'uncommon',  twoHanded: false },
  { id: 'spear_steel',      name: 'Steel Spear',        slot: 'mainHand', archetype: 'spear', atk: 7,  swingTime: 500, reach: 72,  rarity: 'rare',      twoHanded: false },
  { id: 'spear_enchanted',  name: 'Enchanted Spear',    slot: 'mainHand', archetype: 'spear', atk: 11, swingTime: 500, reach: 72,  rarity: 'epic',      twoHanded: false },
  { id: 'spear_dragonfang', name: 'Dragonfang Spear',   slot: 'mainHand', archetype: 'spear', atk: 16, swingTime: 500, reach: 72,  rarity: 'legendary', twoHanded: false },

  { id: 'bow_oak',          name: 'Oak Bow',            slot: 'mainHand', archetype: 'bow',   atk: 2,  swingTime: 600, reach: 600, rarity: 'common',    twoHanded: true },
  { id: 'bow_iron',         name: 'Iron Bow',           slot: 'mainHand', archetype: 'bow',   atk: 4,  swingTime: 600, reach: 600, rarity: 'uncommon',  twoHanded: true },
  { id: 'bow_steel',        name: 'Steel Bow',          slot: 'mainHand', archetype: 'bow',   atk: 7,  swingTime: 600, reach: 600, rarity: 'rare',      twoHanded: true },
  { id: 'bow_enchanted',    name: 'Enchanted Longbow',  slot: 'mainHand', archetype: 'bow',   atk: 10, swingTime: 600, reach: 600, rarity: 'epic',      twoHanded: true },
  { id: 'bow_dragonfang',   name: 'Dragonfang Bow',     slot: 'mainHand', archetype: 'bow',   atk: 15, swingTime: 600, reach: 600, rarity: 'legendary', twoHanded: true },
]

export const SHIELDS: ShieldDef[] = [
  { id: 'shield_worn',      name: 'Worn Shield',    slot: 'offHand', def: 1,  blockChance: 0.10, rarity: 'common'    },
  { id: 'shield_buckler',   name: 'Buckler',        slot: 'offHand', def: 2,  blockChance: 0.12, rarity: 'uncommon'  },
  { id: 'shield_kite',      name: 'Kite Shield',    slot: 'offHand', def: 4,  blockChance: 0.15, rarity: 'rare'      },
  { id: 'shield_aegis',     name: 'Aegis',          slot: 'offHand', def: 7,  blockChance: 0.25, rarity: 'epic'      },
  { id: 'shield_sunforged', name: 'Sunforged Kite', slot: 'offHand', def: 11, blockChance: 0.40, rarity: 'legendary' },
]

export const RARITY_ORDER: Record<string, number> = {
  none: 0, common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5,
}

export const RARITY_COLOR: Record<Rarity, number> = {
  common:    0xaaaaaa,
  uncommon:  0x44dd44,
  rare:      0x4488ff,
  epic:      0xaa44ff,
  legendary: 0xff8800,
}

export const RARITY_CSS: Record<Rarity, string> = {
  common:    '#aaaaaa',
  uncommon:  '#44dd44',
  rare:      '#4488ff',
  epic:      '#aa44ff',
  legendary: '#ff8800',
}

// Drop rarity weights (out of 1000)
export const RARITY_WEIGHTS: Array<{ rarity: Rarity; weight: number }> = [
  { rarity: 'common',    weight: 300 },
  { rarity: 'uncommon',  weight: 100 },
  { rarity: 'rare',      weight: 30  },
  { rarity: 'epic',      weight: 5   },
  { rarity: 'legendary', weight: 1   },
]
