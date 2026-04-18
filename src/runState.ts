import type { WeaponDef, ShieldDef, Rarity } from './types'
import { STARTING_SWORD, RARITY_ORDER } from './data/items'

export interface RunState {
  level: number
  xp: number
  xpToNext: number
  hp: number
  maxHp: number
  baseAtk: number
  atk: number        // derived: base + weapon + upgrade bonuses
  def: number        // derived: shield + upgrade bonuses
  killCount: number
  bestRarity: Rarity | 'none'
  runSeconds: number
  mainHand: WeaponDef
  offHand: ShieldDef | null
  upgrades: string[]                   // ordered list of upgrade IDs picked this run
  stacks: Record<string, number>       // id → count
  // combat-derived
  swingTime: number
  reach: number
  // upgrade flags
  hasDoubleJump: boolean
  hasDash: boolean
  hasWhirlwind: boolean
  hasFlaming: boolean
  hasPhoenix: boolean
  phoenixUsed: boolean
  speedMultiplier: number
}

export function xpForLevel(level: number): number {
  return Math.floor(80 * Math.pow(1.25, level - 1))
}

function baseAtk(level: number): number {
  return 4 + level
}

export function recomputeStats(state: RunState): void {
  const sharpenBonus  = (state.stacks['sharpen']    ?? 0) * 0.15
  const ironSkinBonus = (state.stacks['iron_skin']  ?? 0) * 2
  const heartUpBonus  = (state.stacks['heart_up']   ?? 0) * 5
  const speedBonus    = (state.stacks['swift_feet'] ?? 0) * 0.15

  state.baseAtk = baseAtk(state.level)
  state.atk     = Math.round((state.baseAtk + state.mainHand.atk) * (1 + sharpenBonus))
  state.def     = (state.offHand?.def ?? 0) + ironSkinBonus
  state.maxHp   = 25 + state.level * 3 + heartUpBonus
  state.swingTime = state.mainHand.swingTime
  state.reach     = state.mainHand.reach

  // Flags for quick checks in game code
  state.hasDoubleJump = (state.stacks['double_jump'] ?? 0) > 0
  state.hasDash       = (state.stacks['dash']        ?? 0) > 0
  state.hasWhirlwind  = (state.stacks['whirlwind']   ?? 0) > 0
  state.hasFlaming    = (state.stacks['flaming_weapon'] ?? 0) > 0
  state.hasPhoenix    = (state.stacks['phoenix_feather'] ?? 0) > 0

  state.speedMultiplier = 1 + speedBonus
}

export function updateBestRarity(state: RunState, rarity: Rarity): void {
  if (RARITY_ORDER[rarity] > RARITY_ORDER[state.bestRarity]) {
    state.bestRarity = rarity
  }
}

function makeDefault(): RunState {
  const level = 1
  const state: RunState = {
    level,
    xp: 0,
    xpToNext: xpForLevel(level),
    hp: 30,
    maxHp: 30,
    baseAtk: baseAtk(level),
    atk: baseAtk(level) + STARTING_SWORD.atk,
    def: 0,
    killCount: 0,
    bestRarity: 'none',
    runSeconds: 0,
    mainHand: { ...STARTING_SWORD },
    offHand: null,
    upgrades: [],
    stacks: {},
    swingTime: STARTING_SWORD.swingTime,
    reach: STARTING_SWORD.reach,
    hasDoubleJump: false,
    hasDash: false,
    hasWhirlwind: false,
    hasFlaming: false,
    hasPhoenix: false,
    phoenixUsed: false,
    speedMultiplier: 1,
  }
  return state
}

export const runState: RunState = makeDefault()

export function resetRunState(): void {
  const fresh = makeDefault()
  Object.assign(runState, fresh)
}
