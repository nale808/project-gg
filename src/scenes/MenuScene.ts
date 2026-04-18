import * as Phaser from 'phaser'
import { Leaderboard } from '../ui/Leaderboard'

export class MenuScene extends Phaser.Scene {
  private menuEl:    HTMLDivElement | null = null
  private leaderboard = new Leaderboard()

  constructor() { super({ key: 'MenuScene' }) }

  create(): void {
    // Canvas background
    const W = this.scale.width
    const H = this.scale.height
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a1a)

    // Decorative pixel trees
    for (let i = 0; i < 14; i++) {
      const x = 40 + i * 68
      const h = 60 + Math.floor(Math.random() * 30)
      this.add.rectangle(x, H - 10 - h / 2, 18, h, 0x2d5040)
      this.add.ellipse(x, H - 10 - h - 18, 32, 40, 0x3d8050)
    }

    // Title
    const title = this.add.text(W / 2, 100, 'PROJECT GG', {
      fontSize: '48px',
      fontFamily: 'monospace',
      color: '#88ffcc',
      stroke: '#003322',
      strokeThickness: 6,
    }).setOrigin(0.5)

    this.tweens.add({
      targets: title,
      y: 106,
      yoyo: true,
      repeat: -1,
      duration: 1800,
      ease: 'Sine.InOut',
    })

    this.add.text(W / 2, 160, 'Grind. Loot. Level Up. Die. Repeat.', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#aaccaa',
    }).setOrigin(0.5)

    this.createMenuOverlay()
  }

  private createMenuOverlay(): void {
    this.menuEl?.remove()

    const el = document.createElement('div')
    el.id = 'menu-overlay'
    el.style.cssText = `
      position: fixed; inset: 0;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      z-index: 10; gap: 14px;
      pointer-events: none;
    `

    const box = document.createElement('div')
    box.style.cssText = `
      background: rgba(10,10,26,0.92);
      border: 2px solid #88ffcc44;
      border-radius: 16px;
      padding: 32px 40px;
      display: flex; flex-direction: column; align-items: center; gap: 14px;
      pointer-events: auto;
      min-width: 320px;
    `

    const savedName = localStorage.getItem('player_name') ?? ''

    box.innerHTML = `
      <div style="font-family:monospace;color:#88ccff;font-size:15px;font-weight:700">Enter your name</div>
      <input id="name-input" maxlength="20" value="${savedName}"
        style="background:#111;border:2px solid #4488ff;color:#fff;padding:10px 16px;
               border-radius:8px;font-family:monospace;font-size:16px;width:220px;
               outline:none;text-align:center"
        placeholder="Hero" />
      <button id="play-btn"
        style="background:#1a4a1a;border:2px solid #44dd44;color:#fff;padding:12px 40px;
               border-radius:10px;cursor:pointer;font-family:monospace;font-size:18px;
               font-weight:700;letter-spacing:1px;width:220px">
        ▶  PLAY
      </button>
      <button id="lb-btn"
        style="background:#1a1a3a;border:2px solid #4488ff44;color:#88aacc;padding:8px 20px;
               border-radius:8px;cursor:pointer;font-family:monospace;font-size:13px;width:220px">
        🏆 Leaderboard
      </button>
      <div style="font-family:monospace;font-size:11px;color:#556;margin-top:4px;text-align:center">
        WASD / Arrows — Move &nbsp;|&nbsp; Space — Jump<br>
        Left Click / Enter / F — Attack &nbsp;|&nbsp; I — Inventory
      </div>
    `

    el.appendChild(box)
    document.body.appendChild(el)
    this.menuEl = el

    const playBtn    = box.querySelector('#play-btn')!
    const lbBtn      = box.querySelector('#lb-btn')!
    const nameInput  = box.querySelector('#name-input') as HTMLInputElement

    nameInput.focus()
    nameInput.select()

    const startGame = (): void => {
      const name = nameInput.value.trim() || 'Hero'
      localStorage.setItem('player_name', name)
      this.destroyMenu()
      this.scene.start('GameScene')
    }

    playBtn.addEventListener('click', startGame)
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') startGame()
    })

    lbBtn.addEventListener('click', () => {
      this.leaderboard.show(() => {})
    })
  }

  private destroyMenu(): void {
    this.menuEl?.remove()
    this.menuEl = null
  }

  shutdown(): void {
    this.destroyMenu()
    this.leaderboard.hide()
  }
}
