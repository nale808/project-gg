import * as Phaser from 'phaser'
import type { ItemDef, WeaponDef, ShieldDef } from '../types'
import { runState, recomputeStats } from '../runState'
import { effectiveDps } from '../systems/progression'
import { RARITY_COLOR, RARITY_CSS } from '../data/items'

export class LootDrop {
  readonly item:     ItemDef
  readonly sprite:   Phaser.GameObjects.Rectangle
  readonly label:    Phaser.GameObjects.Text
  private collected  = false

  constructor(scene: Phaser.Scene, x: number, y: number, item: ItemDef) {
    this.item = item
    const col = RARITY_COLOR[item.rarity]

    // Body: colored square with rarity border
    this.sprite = scene.add
      .rectangle(x, y, 20, 20, col, 0.85)
      .setStrokeStyle(2, 0xffffff)
      .setDepth(3)

    // Label above it
    this.label = scene.add
      .text(x, y - 16, item.name, {
        fontSize: '10px',
        color: RARITY_CSS[item.rarity],
        fontFamily: 'monospace',
        stroke: '#000000',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 1)
      .setDepth(3)

    // Gentle bob
    scene.tweens.add({
      targets: [this.sprite, this.label],
      y: `+=6`,
      yoyo: true,
      repeat: -1,
      duration: 900,
      ease: 'Sine.InOut',
    })
  }

  get x(): number { return this.sprite.x }
  get y(): number { return this.sprite.y }

  isCollected(): boolean { return this.collected }

  // Returns true if the item was collected
  tryPickup(playerX: number, playerY: number, pickupRadius: number): boolean {
    if (this.collected) return false
    const dist = Phaser.Math.Distance.Between(playerX, playerY, this.x, this.y)
    if (dist > pickupRadius) return false

    this.collected = true
    this.sprite.destroy()
    this.label.destroy()
    this.autoEquip()
    return true
  }

  private autoEquip(): void {
    const item = this.item

    if (item.slot === 'mainHand') {
      const weapon = item as WeaponDef
      const currentDps = effectiveDps(runState.mainHand)
      const newDps     = effectiveDps(weapon)
      if (newDps > currentDps) {
        runState.mainHand = weapon
        if (weapon.twoHanded) runState.offHand = null  // bow removes shield
        recomputeStats(runState)
      }
    } else if (item.slot === 'offHand') {
      const shield = item as ShieldDef
      if (!runState.mainHand.twoHanded) {
        if (!runState.offHand || shield.def > runState.offHand.def) {
          runState.offHand = shield
          recomputeStats(runState)
        }
      }
    }
  }

  destroy(): void {
    if (!this.sprite.active) return
    this.sprite.destroy()
    this.label.destroy()
  }
}
