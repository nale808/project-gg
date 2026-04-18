// Upgrade pool definitions — applied via systems/upgrades.ts
// Tiers: C=Common, U=Uncommon, R=Rare, E=Epic
// stackable: can be picked multiple times; singlePick: removed from pool after first pick

import type { Rarity } from '../types'

export interface UpgradeDef {
  id: string
  name: string
  description: string
  category: 'offense' | 'defense' | 'mobility' | 'economy'
  rarity: Rarity
  stackable: boolean
  singlePick?: boolean
}

export const UPGRADE_DEFS: UpgradeDef[] = [
  // Offense
  { id: 'sharpen',        name: 'Sharpen',        description: '+15% ATK',                                        category: 'offense', rarity: 'common',    stackable: true  },
  { id: 'crit_strike',    name: 'Crit Strike',    description: '+15% chance for 2× damage',                       category: 'offense', rarity: 'uncommon',  stackable: true  },
  { id: 'hungry_blade',   name: 'Hungry Blade',   description: 'Heal 1 HP on kill',                               category: 'offense', rarity: 'uncommon',  stackable: true  },
  { id: 'flaming_weapon', name: 'Flaming Weapon', description: 'Attacks inflict 2s burn (DoT)',                   category: 'offense', rarity: 'rare',      stackable: false },
  { id: 'chain_lightning',name: 'Chain Lightning',description: '20% chance: kill arcs damage to nearest enemy',  category: 'offense', rarity: 'rare',      stackable: true  },
  { id: 'cleave',         name: 'Cleave',         description: 'Spear hits up to 2 enemies in line',              category: 'offense', rarity: 'uncommon',  stackable: false },
  { id: 'piercing_shot',  name: 'Piercing Shot',  description: 'Bow arrows pass through up to 3 enemies',         category: 'offense', rarity: 'uncommon',  stackable: false },
  { id: 'whirlwind',      name: 'Whirlwind',      description: 'Sword swings in a full 360° arc',                 category: 'offense', rarity: 'epic',      stackable: false, singlePick: true },

  // Defense
  { id: 'iron_skin',      name: 'Iron Skin',      description: '+2 DEF',                                          category: 'defense', rarity: 'common',    stackable: true  },
  { id: 'heart_up',       name: 'Heart Up',       description: '+5 Max HP, heal to full',                         category: 'defense', rarity: 'common',    stackable: true  },
  { id: 'regen',          name: 'Regen',          description: '+1 HP/sec out of combat',                         category: 'defense', rarity: 'uncommon',  stackable: true  },
  { id: 'dodge_roll',     name: 'Dodge Roll',     description: '+10% chance to fully dodge a hit',                category: 'defense', rarity: 'uncommon',  stackable: true  },
  { id: 'shield_wall',    name: 'Shield Wall',    description: '+15% shield block chance',                        category: 'defense', rarity: 'rare',      stackable: true  },
  { id: 'phoenix_feather',name: 'Phoenix Feather',description: 'Once per run: revive at 50% HP',                  category: 'defense', rarity: 'epic',      stackable: false, singlePick: true },

  // Mobility
  { id: 'swift_feet',     name: 'Swift Feet',     description: '+15% move speed',                                 category: 'mobility', rarity: 'common',   stackable: true  },
  { id: 'double_jump',    name: 'Double Jump',    description: 'Gain a second jump',                              category: 'mobility', rarity: 'rare',     stackable: false, singlePick: true },
  { id: 'dash',           name: 'Dash',           description: 'Shift: dash with 2s cooldown (invincible)',       category: 'mobility', rarity: 'epic',     stackable: false, singlePick: true },

  // Economy
  { id: 'scholar',        name: 'Scholar',        description: '+25% XP gain',                                    category: 'economy', rarity: 'common',    stackable: true  },
  { id: 'lucky_find',     name: 'Lucky Find',     description: '+50% item drop chance',                           category: 'economy', rarity: 'common',    stackable: true  },
  { id: 'magnet',         name: 'Magnet',         description: 'Item pickup radius doubled',                      category: 'economy', rarity: 'uncommon',  stackable: false, singlePick: true },
  { id: 'rarity_hunter',  name: 'Rarity Hunter',  description: 'Drop rarities shift up one tier 20% of the time',category: 'economy', rarity: 'rare',      stackable: true  },
  { id: 'fortunes_favor', name: "Fortune's Favor",description: '+1 extra upgrade card next level-up',             category: 'economy', rarity: 'epic',      stackable: true  },
]

// Weight per rarity for upgrade card rolls
export const UPGRADE_RARITY_WEIGHTS: Record<Rarity, number> = {
  common:    60,
  uncommon:  30,
  rare:      8,
  epic:      2,
  legendary: 0,  // legendary is loot-only
}
