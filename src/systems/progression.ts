import * as Phaser from 'phaser'
import { runState, xpForLevel, recomputeStats } from '../runState'

export function addXp(amount: number, scene: Phaser.Scene): void {
  const multiplier = 1 + (runState.stacks['scholar'] ?? 0) * 0.25
  runState.xp += Math.round(amount * multiplier)

  while (runState.xp >= runState.xpToNext) {
    runState.xp -= runState.xpToNext
    runState.level++
    runState.xpToNext = xpForLevel(runState.level)
    recomputeStats(runState)
    // Heal a bit on level up
    runState.hp = Math.min(runState.maxHp, runState.hp + Math.floor(runState.maxHp * 0.2))
    scene.game.events.emit('levelUp', runState.level)
  }

  scene.game.events.emit('statsUpdate')
}

export function effectiveDps(weapon: { atk: number; swingTime: number }): number {
  return weapon.atk / (weapon.swingTime / 1000)
}
