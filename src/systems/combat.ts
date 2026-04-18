import { runState } from '../runState'

export interface DamageResult {
  damage: number
  isCrit: boolean
  isBlocked: boolean
  isDodged: boolean
}

export function calcPlayerAttack(monsterDef: number): DamageResult {
  const critChance = (runState.stacks['crit_strike'] ?? 0) * 0.15
  const isCrit = Math.random() < critChance

  let dmg = runState.atk * (isCrit ? 2 : 1)
  dmg = Math.max(1, dmg - monsterDef)

  return { damage: dmg, isCrit, isBlocked: false, isDodged: false }
}

export function calcMonsterAttack(monsterAtk: number): DamageResult {
  const dodgeChance = (runState.stacks['dodge_roll'] ?? 0) * 0.10
  if (Math.random() < dodgeChance) {
    return { damage: 0, isCrit: false, isBlocked: false, isDodged: true }
  }

  if (runState.offHand) {
    const blockChance = runState.offHand.blockChance +
      (runState.stacks['shield_wall'] ?? 0) * 0.15
    if (Math.random() < blockChance) {
      return { damage: 0, isCrit: false, isBlocked: true, isDodged: false }
    }
  }

  const dmg = Math.max(1, monsterAtk - runState.def)
  return { damage: dmg, isCrit: false, isBlocked: false, isDodged: false }
}
