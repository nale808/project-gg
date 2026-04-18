import { UPGRADE_DEFS, UPGRADE_RARITY_WEIGHTS, type UpgradeDef } from '../data/upgrades'
import { runState, recomputeStats } from '../runState'
import type { Rarity } from '../types'

function rollUpgradeRarity(): Rarity {
  const rarities = Object.keys(UPGRADE_RARITY_WEIGHTS) as Rarity[]
  const total = rarities.reduce((s, r) => s + UPGRADE_RARITY_WEIGHTS[r], 0)
  let roll = Math.random() * total
  for (const r of rarities) {
    roll -= UPGRADE_RARITY_WEIGHTS[r]
    if (roll <= 0) return r
  }
  return 'common'
}

function availableUpgrades(): UpgradeDef[] {
  return UPGRADE_DEFS.filter(u => {
    if (u.singlePick && (runState.stacks[u.id] ?? 0) > 0) return false
    return true
  })
}

export function rollUpgradeOffers(count: number): UpgradeDef[] {
  const available = availableUpgrades()
  const offers: UpgradeDef[] = []
  const used = new Set<string>()

  for (let i = 0; i < count && available.length > 0; i++) {
    const rarity = rollUpgradeRarity()
    // Find upgrades matching this rarity; fall back to any rarity if none available
    let pool = available.filter(u => u.rarity === rarity && !used.has(u.id))
    if (pool.length === 0) pool = available.filter(u => !used.has(u.id))
    if (pool.length === 0) break

    const pick = pool[Math.floor(Math.random() * pool.length)]
    offers.push(pick)
    used.add(pick.id)
  }

  return offers
}

export function applyUpgrade(upgradeId: string): void {
  const def = UPGRADE_DEFS.find(u => u.id === upgradeId)
  if (!def) return

  runState.stacks[upgradeId] = (runState.stacks[upgradeId] ?? 0) + 1
  runState.upgrades.push(upgradeId)

  // Immediate effects
  if (upgradeId === 'heart_up') {
    recomputeStats(runState)
    runState.hp = Math.min(runState.maxHp, runState.hp + 5) // heal on pick
  } else {
    recomputeStats(runState)
  }
}
