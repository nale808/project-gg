import * as Phaser from 'phaser'
import { runState } from '../runState'
import { RARITY_CSS } from '../data/items'

const BAR_W = 210
const BAR_H = 14

export class UIScene extends Phaser.Scene {
  private panel!:      Phaser.GameObjects.Rectangle
  private hpGraphics!: Phaser.GameObjects.Graphics
  private xpGraphics!: Phaser.GameObjects.Graphics
  private hpText!:     Phaser.GameObjects.Text
  private xpText!:     Phaser.GameObjects.Text
  private lvlText!:    Phaser.GameObjects.Text
  private weaponText!: Phaser.GameObjects.Text
  private shieldText!: Phaser.GameObjects.Text
  private killText!:   Phaser.GameObjects.Text
  private timeText!:   Phaser.GameObjects.Text

  constructor() { super({ key: 'UIScene' }) }

  create(): void {
    const PAD = 8

    // Semi-transparent panel
    this.panel = this.add
      .rectangle(0, 0, BAR_W + PAD * 2 + 56, 118, 0x000000, 0.55)
      .setOrigin(0, 0)
      .setDepth(20)

    this.hpGraphics = this.add.graphics().setDepth(21)
    this.xpGraphics = this.add.graphics().setDepth(21)

    const textCfg = { fontSize: '11px', fontFamily: 'monospace', color: '#ffffff' }

    this.hpText     = this.add.text(PAD, 10,  '', textCfg).setDepth(22)
    this.xpText     = this.add.text(PAD, 30,  '', textCfg).setDepth(22)
    this.lvlText    = this.add.text(BAR_W + PAD * 2 + 2, 8,  '', { ...textCfg, fontSize: '22px', color: '#ffff88', fontStyle: 'bold' }).setDepth(22)
    this.weaponText = this.add.text(PAD, 50,  '', textCfg).setDepth(22)
    this.shieldText = this.add.text(PAD, 65,  '', textCfg).setDepth(22)
    this.killText   = this.add.text(PAD, 82,  '', textCfg).setDepth(22)
    this.timeText   = this.add.text(PAD, 97,  '', { ...textCfg, color: '#889988' }).setDepth(22)
  }

  update(): void {
    const { hp, maxHp, xp, xpToNext, level, killCount, runSeconds, mainHand, offHand } = runState
    const PAD = 8

    // HP bar
    const hpPct = Math.max(0, hp / maxHp)
    this.hpGraphics.clear()
    this.hpGraphics.fillStyle(0x333333).fillRect(PAD, 10, BAR_W, BAR_H)
    this.hpGraphics.fillStyle(hpPct > 0.4 ? 0xdd3333 : 0xff6622)
      .fillRect(PAD, 10, BAR_W * hpPct, BAR_H)

    // XP bar
    const xpPct = xp / xpToNext
    this.xpGraphics.clear()
    this.xpGraphics.fillStyle(0x333333).fillRect(PAD, 30, BAR_W, BAR_H)
    this.xpGraphics.fillStyle(0x4488ff).fillRect(PAD, 30, BAR_W * xpPct, BAR_H)

    // Text
    this.hpText.setText(`❤ ${hp}/${maxHp}`)
    this.xpText.setText(`★ ${xp}/${xpToNext}`)
    this.lvlText.setText(`${level}`)
    this.weaponText.setText(`⚔ ${mainHand.name}`).setColor(RARITY_CSS[mainHand.rarity])
    this.shieldText.setText(offHand ? `🛡 ${offHand.name}` : '').setColor(offHand ? RARITY_CSS[offHand.rarity] : '#fff')
    this.killText.setText(`☠ ${killCount} kills`)
    this.timeText.setText(formatTime(runSeconds))

    // Resize panel to fit
    this.panel.setSize(BAR_W + PAD * 2 + 56, offHand ? 118 : 100)
  }
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const ss = s % 60
  return `⏱ ${m}:${ss.toString().padStart(2, '0')}`
}
