import type { ItemDef, Rarity } from '../types'
import type { MonsterDef } from '../types'
import { WEAPONS, SHIELDS, RARITY_WEIGHTS } from '../data/items'
import { runState, updateBestRarity } from '../runState'

function rollRarity(): Rarity {
  const rarityHunterBonus = (runState.stacks['rarity_hunter'] ?? 0)
  const weights = [...RARITY_WEIGHTS]

  // Each rarity_hunter stack gives 20% chance to upgrade rarity one tier
  let upgraded = false
  if (rarityHunterBonus > 0 && Math.random() < rarityHunterBonus * 0.20) {
    upgraded = true
  }

  const total = weights.reduce((s, w) => s + w.weight, 0)
  let roll = Math.random() * total
  for (const entry of weights) {
    roll -= entry.weight
    if (roll <= 0) {
      if (upgraded) {
        const idx = weights.indexOf(entry)
        return weights[Math.min(idx + 1, weights.length - 1)].rarity
      }
      return entry.rarity
    }
  }
  return 'common'
}

function itemsOfRarity(rarity: Rarity): ItemDef[] {
  const weaponsOfRarity = WEAPONS.filter(w => w.rarity === rarity)
  const shieldsOfRarity = SHIELDS.filter(s => s.rarity === rarity)
  // 70% weapon, 30% shield
  const useShield = Math.random() < 0.30 && shieldsOfRarity.length > 0
  const pool = useShield ? shieldsOfRarity : weaponsOfRarity
  return pool.length > 0 ? pool : [...weaponsOfRarity, ...shieldsOfRarity]
}

export function rollLoot(monsterDef: MonsterDef): ItemDef | null {
  let dropChance = monsterDef.dropChance
  dropChance += (runState.stacks['lucky_find'] ?? 0) * 0.50 * dropChance

  if (Math.random() > dropChance) return null

  // Boss gets guaranteed rare+
  const rarity = monsterDef.isBoss
    ? (['rare', 'epic', 'legendary'] as Rarity[])[Math.floor(Math.random() * 3)]
    : rollRarity()

  const pool = itemsOfRarity(rarity)
  if (pool.length === 0) return null

  const item = pool[Math.floor(Math.random() * pool.length)]
  updateBestRarity(runState, item.rarity)
  return item
}
