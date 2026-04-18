import * as Phaser from 'phaser'
import { Player } from '../entities/Player'
import { Monster } from '../entities/Monster'
import { LootDrop } from '../entities/LootDrop'
import { runState, resetRunState } from '../runState'
import { addXp } from '../systems/progression'
import { calcPlayerAttack } from '../systems/combat'
import { rollLoot } from '../systems/loot'
import { rollUpgradeOffers, applyUpgrade } from '../systems/upgrades'
import { submitScore } from '../lib/supabase'
import { MONSTER_DEFS } from '../data/monsters'
import { SPAWN_TABLE } from '../data/monsters'
import { UpgradeModal } from '../ui/UpgradeModal'
import { Inventory } from '../ui/Inventory'
import { Leaderboard } from '../ui/Leaderboard'
import { showFloatingText } from '../utils'
import { WORLD_W, WORLD_H, GROUND_Y } from '../constants'

export class GameScene extends Phaser.Scene {
  private player!:       Player
  private monsters!:     Phaser.Physics.Arcade.Group
  private platforms!:    Phaser.Physics.Arcade.StaticGroup
  private arrowGroup!:   Phaser.Physics.Arcade.Group
  private lootDrops:     LootDrop[]   = []
  private arrows:        Phaser.Physics.Arcade.Image[] = []
  private burnEffects:   Map<Monster, { timer: number; dmgPerTick: number }> = new Map()

  private paused          = false
  private runTimer        = 0
  private slimeKingTimer  = 60000
  private slimeKingActive = false

  private upgradeModal = new UpgradeModal()
  private inventory    = new Inventory()
  private leaderboard  = new Leaderboard()

  constructor() { super({ key: 'GameScene' }) }

  create(): void {
    resetRunState()

    this.paused          = false
    this.runTimer        = 0
    this.slimeKingTimer  = 60000
    this.slimeKingActive = false
    this.lootDrops       = []
    this.arrows          = []
    this.burnEffects     = new Map()

    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H)
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H)

    this.createBackground()

    this.platforms  = this.physics.add.staticGroup()
    this.createGround()
    this.createPlatforms()

    this.arrowGroup = this.physics.add.group()
    this.monsters   = this.physics.add.group()

    // Player
    this.player = new Player(this, 200, GROUND_Y - 20)
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1)

    // Colliders
    this.physics.add.collider(this.player,   this.platforms)
    this.physics.add.collider(this.monsters, this.platforms)

    this.physics.add.overlap(
      this.player, this.monsters,
      (_p, m) => this.player.takeDamage((m as Monster).monsterAtk),
    )

    this.physics.add.overlap(
      this.arrowGroup, this.monsters,
      (arrow, monster) => this.arrowHitMonster(
        arrow as Phaser.Physics.Arcade.Image,
        monster as Monster,
      ),
    )

    this.spawnInitialMonsters()

    // HUD
    this.scene.launch('UIScene')

    // Input
    this.input.on('pointerdown', () => this.doAttack())
    this.input.keyboard!
      .addKey(Phaser.Input.Keyboard.KeyCodes.I)
      .on('down', () => this.inventory.toggle())

    // Cross-scene events
    this.game.events.on('levelUp',    this.onLevelUp,    this)
    this.game.events.on('playerDead', this.onPlayerDead, this)
    this.game.events.on('bossStormp', this.onBossStormp, this)
    this.game.events.on('shieldBlock', () => this.cameras.main.shake(80, 0.004))
  }

  // ─── World creation ─────────────────────────────────────────────────

  private createBackground(): void {
    this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W, WORLD_H, 0x87ceeb).setDepth(-10)
    this.add.rectangle(WORLD_W / 2, GROUND_Y + (WORLD_H - GROUND_Y) / 2, WORLD_W, WORLD_H - GROUND_Y, 0x3d6b4f).setDepth(-9)

    // Distant tree silhouettes
    const treePositions = Array.from({ length: 50 }, (_, i) => i * 78 + 40)
    for (const x of treePositions) {
      const h = 55 + Math.floor(Math.random() * 40)
      this.add.rectangle(x, GROUND_Y - h / 2, 20, h, 0x2d5040).setDepth(-8)
      this.add.ellipse(x, GROUND_Y - h - 14, 38, 46, 0x3a7a50).setDepth(-8)
    }

    // Clouds
    for (let i = 0; i < 30; i++) {
      const cx = Math.random() * WORLD_W
      const cy = 60 + Math.random() * 180
      this.add.ellipse(cx, cy, 80 + Math.random() * 60, 30, 0xffffff, 0.6).setDepth(-7)
      this.add.ellipse(cx + 25, cy - 8, 50, 24, 0xffffff, 0.5).setDepth(-7)
    }
  }

  private createGround(): void {
    // Wide invisible static body for physics collisions
    const ground = this.platforms.create(WORLD_W / 2, GROUND_Y + 16, 'pixel') as Phaser.Physics.Arcade.Image
    ground.setDisplaySize(WORLD_W, 32).setAlpha(0).refreshBody()

    // Visual ground tiles (decorative only)
    for (let x = 0; x < WORLD_W; x += 32) {
      this.add.image(x + 16, GROUND_Y + 16, 'ground_tile').setDepth(-5)
    }
  }

  private createPlatforms(): void {
    const specs = [
      { x: 320, y: 400 }, { x: 448, y: 400 },
      { x: 680, y: 335 }, { x: 808, y: 335 }, { x: 936, y: 335 },
      { x: 1180, y: 400 }, { x: 1308, y: 400 },
      { x: 1540, y: 335 }, { x: 1668, y: 335 },
      { x: 1900, y: 400 }, { x: 2028, y: 400 }, { x: 2156, y: 400 },
      { x: 2380, y: 335 }, { x: 2508, y: 335 },
      { x: 2720, y: 400 }, { x: 2848, y: 400 },
      { x: 3080, y: 335 }, { x: 3208, y: 335 }, { x: 3336, y: 335 },
      { x: 3500, y: 400 }, { x: 3628, y: 400 },
    ]
    for (const { x, y } of specs) {
      const tile = this.platforms.create(x, y, 'platform_tile') as Phaser.Physics.Arcade.Image
      tile.setDepth(-4).refreshBody()
    }
  }

  // ─── Monster spawning ────────────────────────────────────────────────

  private spawnInitialMonsters(): void {
    const xs = [400, 720, 1150, 1680, 2250, 2800, 3300, 3700]
    for (const x of xs) {
      const roll = SPAWN_TABLE[Math.floor(Math.random() * SPAWN_TABLE.length)]
      this.spawnMonster(roll.id, x)
    }
  }

  private spawnMonster(id: string, forcedX?: number): void {
    const def = MONSTER_DEFS[id]
    if (!def) return

    const camX = this.cameras.main.scrollX
    const x = forcedX ?? Phaser.Math.Clamp(
      Math.random() < 0.5
        ? camX - 80 - Math.random() * 180
        : camX + 1040 + Math.random() * 300,
      60, WORLD_W - 60,
    )

    const y = def.isFlying
      ? 280 + Math.random() * 120
      : GROUND_Y - def.height / 2 - 2

    const m = new Monster(this, x, y, def)
    this.monsters.add(m, true)
  }

  private spawnBoss(): void {
    const camX  = this.cameras.main.scrollX
    const spawnX = Phaser.Math.Clamp(camX + 1100, 120, WORLD_W - 120)
    this.slimeKingActive = true
    this.spawnMonster('emerald_slime_king', spawnX)
    this.cameras.main.shake(500, 0.015)

    const banner = this.add.text(
      this.cameras.main.scrollX + 480, 100,
      '🐸  EMERALD SLIME KING APPROACHES!',
      { fontSize: '19px', fontFamily: 'monospace', color: '#88ffcc', stroke: '#003322', strokeThickness: 4 },
    ).setDepth(25).setOrigin(0.5)

    this.tweens.add({ targets: banner, alpha: 0, y: 70, duration: 2500, onComplete: () => banner.destroy() })
  }

  // ─── Combat ──────────────────────────────────────────────────────────

  private doAttack(): void {
    const archetype = runState.mainHand.archetype

    if (archetype === 'bow') {
      this.fireBowArrow()
    } else if (runState.hasWhirlwind && archetype === 'sword') {
      const r = this.player.tryAttackWhirlwind()
      if (r === null) return
      this.showWhirlwindVisual()
      this.hitMonstersInRadius(this.player.x, this.player.y, r)
    } else {
      const hitRect = this.player.tryAttack()
      if (!hitRect) return
      this.showMeleeVisual(hitRect)
      this.hitMonstersInRect(hitRect)
    }
  }

  private showMeleeVisual(rect: Phaser.Geom.Rectangle): void {
    const g = this.add.graphics().setDepth(10)
    g.fillStyle(0xffffff, 0.3).fillRect(rect.x, rect.y, rect.width, rect.height)
    this.tweens.add({ targets: g, alpha: 0, duration: 150, onComplete: () => g.destroy() })
  }

  private showWhirlwindVisual(): void {
    const g = this.add.graphics().setDepth(10)
    g.lineStyle(3, 0xaaddff, 0.9).strokeCircle(this.player.x, this.player.y, 72)
    this.tweens.add({ targets: g, alpha: 0, duration: 250, onComplete: () => g.destroy() })
  }

  private hitMonstersInRect(rect: Phaser.Geom.Rectangle): void {
    let chainSrc: Monster | null = null
    let nearestD = Infinity

    this.monsters.getChildren().forEach(child => {
      const m = child as Monster
      if (!m.active) return
      if (Phaser.Geom.Intersects.RectangleToRectangle(rect, m.getBounds())) {
        this.damageMonster(m)
        const d = Phaser.Math.Distance.Between(m.x, m.y, this.player.x, this.player.y)
        if (d < nearestD) { nearestD = d; chainSrc = m }
      }
    })

    this.tryChainLightning(chainSrc)
  }

  private hitMonstersInRadius(cx: number, cy: number, radius: number): void {
    this.monsters.getChildren().forEach(child => {
      const m = child as Monster
      if (!m.active) return
      if (Phaser.Math.Distance.Between(cx, cy, m.x, m.y) <= radius) this.damageMonster(m)
    })
  }

  private fireBowArrow(): void {
    if (this.player.attackCooldown > 0) return
    this.player.attackCooldown = runState.swingTime

    const dir   = this.player.flipX ? -1 : 1
    const arrow = this.physics.add.image(
      this.player.x + dir * 16, this.player.y, 'arrow',
    ).setDepth(8).setFlipX(dir < 0)

    const body = arrow.body as Phaser.Physics.Arcade.Body
    body.setAllowGravity(false)
    arrow.setVelocityX(dir * 720)
    arrow.setData('hitCount', 0)
    arrow.setData('piercing', (runState.stacks['piercing_shot'] ?? 0) > 0)

    this.arrowGroup.add(arrow)
    this.arrows.push(arrow)
  }

  private arrowHitMonster(arrow: Phaser.Physics.Arcade.Image, monster: Monster): void {
    if (!arrow.active || !monster.active) return
    this.damageMonster(monster)

    const hits     = (arrow.getData('hitCount') as number) + 1
    const piercing = arrow.getData('piercing') as boolean
    arrow.setData('hitCount', hits)

    if (!piercing || hits >= 3) {
      arrow.destroy()
      this.arrows = this.arrows.filter(a => a !== arrow)
    }
  }

  private damageMonster(monster: Monster): void {
    const { damage, isCrit } = calcPlayerAttack(monster.monsterDef)
    showFloatingText(this, monster.x, monster.y - 18, `${damage}`, isCrit ? '#ffaa00' : '#ffffff', isCrit ? '18px' : '14px')
    if (isCrit) this.cameras.main.shake(90, 0.005)

    if (runState.hasFlaming && !this.burnEffects.has(monster)) {
      const burnDmg = Math.max(1, Math.floor(runState.atk * 0.3))
      this.burnEffects.set(monster, { timer: 2000, dmgPerTick: burnDmg })
    }

    const dead = monster.takeDamage(damage)
    if (dead) this.killMonster(monster)
  }

  private tryChainLightning(src: Monster | null): void {
    if (!src || !(runState.stacks['chain_lightning'] ?? 0)) return
    if (Math.random() > (runState.stacks['chain_lightning'] ?? 0) * 0.20) return

    let nearest: Monster | null = null
    let nearestD = Infinity
    this.monsters.getChildren().forEach(child => {
      const m = child as Monster
      if (!m.active || m === src) return
      const d = Phaser.Math.Distance.Between(src.x, src.y, m.x, m.y)
      if (d < nearestD && d < 200) { nearestD = d; nearest = m }
    })

    if (!nearest) return
    const chainDmg = Math.max(1, Math.floor(runState.atk * 0.5))
    showFloatingText(this, nearest.x, nearest.y - 18, `${chainDmg}⚡`, '#88ddff')
    const g = this.add.graphics().setDepth(15)
    g.lineStyle(2, 0x88ddff, 1).lineBetween(src.x, src.y, nearest.x, nearest.y)
    this.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() })
    const dead = nearest.takeDamage(chainDmg)
    if (dead) this.killMonster(nearest)
  }

  private killMonster(monster: Monster): void {
    if (!monster.active) return
    monster.destroy()
    this.burnEffects.delete(monster)

    runState.killCount++
    const xpGain = monster.def.xpReward
    addXp(xpGain, this)
    showFloatingText(this, monster.x, monster.y - 32, `+${xpGain} XP`, '#88ffcc')

    // Hungry blade
    const hungry = runState.stacks['hungry_blade'] ?? 0
    if (hungry > 0) {
      runState.hp = Math.min(runState.maxHp, runState.hp + hungry)
      this.game.events.emit('statsUpdate')
    }

    // Death puff
    const puff = this.add.graphics().setDepth(12)
    puff.fillStyle(0xffffff, 0.8)
    for (let i = 0; i < 5; i++) {
      puff.fillCircle(
        monster.x + (Math.random() - 0.5) * 28,
        monster.y + (Math.random() - 0.5) * 18,
        3 + Math.random() * 4,
      )
    }
    this.tweens.add({ targets: puff, alpha: 0, scaleX: 1.6, scaleY: 1.6, duration: 380, onComplete: () => puff.destroy() })

    // Loot
    const item = rollLoot(monster.def)
    if (item) {
      const drop = new LootDrop(this, monster.x, monster.y - 12, item)
      this.lootDrops.push(drop)
      if (item.rarity === 'legendary') this.showLegendaryBanner(item.name)
    }

    // Respawn
    if (!monster.def.isBoss) {
      const respawnId = monster.def.id
      this.time.delayedCall(5000, () => {
        if (this.scene.isActive('GameScene') && !this.paused) this.spawnMonster(respawnId)
      })
    } else {
      this.slimeKingActive = false
      this.slimeKingTimer  = 60000
    }
  }

  private showLegendaryBanner(name: string): void {
    this.paused = true
    this.physics.world.pause()

    const bx = this.cameras.main.scrollX + 480
    const overlay = this.add.rectangle(bx, 270, 720, 120, 0x000000, 0.85).setDepth(50)
    const text = this.add.text(bx, 265, `🌟 LEGENDARY DROP!\n${name}`, {
      fontSize: '26px', fontFamily: 'monospace', color: '#ff8800',
      stroke: '#000000', strokeThickness: 4, align: 'center',
    }).setDepth(51).setOrigin(0.5)

    this.cameras.main.shake(600, 0.02)
    this.time.delayedCall(2000, () => {
      overlay.destroy(); text.destroy()
      this.paused = false
      this.physics.world.resume()
    })
  }

  private checkLootPickup(): void {
    const radius = (runState.stacks['magnet'] ?? 0) > 0 ? 120 : 60
    this.lootDrops = this.lootDrops.filter(drop => {
      if (drop.isCollected()) return false
      const picked = drop.tryPickup(this.player.x, this.player.y, radius)
      if (picked) {
        showFloatingText(this, drop.x, drop.y - 10, `📦 ${drop.item.name}`, '#ccddff')
        this.game.events.emit('statsUpdate')
        return false
      }
      return true
    })
  }

  private updateArrows(delta: number): void {
    this.arrows = this.arrows.filter(a => {
      if (!a.active) return false
      if (a.x < -50 || a.x > WORLD_W + 50 || a.y < -50 || a.y > WORLD_H + 50) {
        a.destroy(); return false
      }
      return true
    })
    // Ignore delta — arrows move via velocity
    void delta
  }

  private updateBurnEffects(delta: number): void {
    const toRemove: Monster[] = []

    this.burnEffects.forEach((burn, m) => {
      if (!m.active) { toRemove.push(m); return }
      burn.timer -= delta

      // Tick every ~500ms
      if (burn.timer % 500 < delta) {
        m.setTint(0xff4400)
        this.time.delayedCall(110, () => { if (m.active) m.clearTint() })
        showFloatingText(this, m.x, m.y - 18, `🔥${burn.dmgPerTick}`, '#ff6600')
        const dead = m.takeDamage(burn.dmgPerTick)
        if (dead) { this.killMonster(m); toRemove.push(m) }
      }

      if (burn.timer <= 0) toRemove.push(m)
    })

    toRemove.forEach(m => this.burnEffects.delete(m))
  }

  // ─── Event handlers ──────────────────────────────────────────────────

  private onLevelUp(level: number): void {
    showFloatingText(this, this.player.x, this.player.y - 50, `LEVEL UP!  ${level}`, '#ffff44', '20px')
    this.cameras.main.flash(200, 255, 255, 80)

    const cardCount = 3 + (runState.stacks['fortunes_favor'] ?? 0)
    const offers    = rollUpgradeOffers(cardCount)

    this.paused = true
    this.physics.world.pause()

    this.upgradeModal.show(offers, (id) => {
      applyUpgrade(id)
      this.paused = false
      this.physics.world.resume()
      this.game.events.emit('statsUpdate')
    })
  }

  private onPlayerDead(): void {
    this.paused = true
    this.physics.world.pause()
    this.scene.stop('UIScene')
    this.upgradeModal.hide()
    this.inventory.hide()

    const name = localStorage.getItem('player_name') ?? 'Hero'
    submitScore({
      display_name:  name,
      level_reached: runState.level,
      kill_count:    runState.killCount,
      best_rarity:   runState.bestRarity,
      upgrade_count: runState.upgrades.length,
      run_seconds:   runState.runSeconds,
    })

    const overlay = document.createElement('div')
    overlay.style.cssText = [
      'position:fixed', 'inset:0', 'background:rgba(0,0,0,0.88)',
      'display:flex', 'flex-direction:column', 'align-items:center', 'justify-content:center',
      'z-index:500', 'font-family:monospace', 'color:#fff', 'gap:16px',
    ].join(';')

    overlay.innerHTML = `
      <div style="font-size:34px;font-weight:700;color:#ff4444;letter-spacing:2px">💀  RUN OVER</div>
      <div style="text-align:center;color:#ccc;font-size:15px;line-height:2.2">
        <div>Level <span style="color:#88ccff;font-weight:700">${runState.level}</span></div>
        <div>Kills  <span style="color:#88ffcc;font-weight:700">${runState.killCount}</span></div>
        <div>Best Drop <span style="font-weight:700">${runState.bestRarity}</span></div>
        <div>Upgrades <span style="color:#ccddff">${runState.upgrades.length}</span></div>
        <div>Time <span style="color:#aaa">${fmtTime(runState.runSeconds)}</span></div>
      </div>
      <div style="display:flex;gap:16px;margin-top:8px">
        <button id="btn-again" style="background:#1a4a1a;border:2px solid #44dd44;color:#fff;padding:12px 32px;border-radius:10px;cursor:pointer;font-family:monospace;font-size:17px">▶ Play Again</button>
        <button id="btn-lb"    style="background:#1a1a4a;border:2px solid #4488ff;color:#fff;padding:12px 32px;border-radius:10px;cursor:pointer;font-family:monospace;font-size:17px">🏆 Leaderboard</button>
      </div>
    `
    document.body.appendChild(overlay)

    overlay.querySelector('#btn-again')!.addEventListener('click', () => {
      overlay.remove(); this.scene.restart()
    })
    overlay.querySelector('#btn-lb')!.addEventListener('click', () => {
      overlay.remove()
      this.leaderboard.show(() => this.scene.restart())
    })
  }

  private onBossStormp(data: { x: number; y: number }): void {
    const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, data.x, data.y)
    if (d < 110) this.player.takeDamage(10)
  }

  // ─── Main loop ───────────────────────────────────────────────────────

  update(_time: number, delta: number): void {
    if (this.paused) return

    this.player.update(delta)
    if (this.player.attackKeyJustDown()) this.doAttack()

    const px = this.player.x
    const py = this.player.y
    this.monsters.getChildren().forEach(child => (child as Monster).update(delta, px, py))

    this.updateArrows(delta)
    this.updateBurnEffects(delta)
    this.checkLootPickup()

    this.runTimer       += delta
    runState.runSeconds  = Math.floor(this.runTimer / 1000)

    this.slimeKingTimer -= delta
    if (this.slimeKingTimer <= 0 && !this.slimeKingActive) {
      this.slimeKingTimer = 60000
      this.spawnBoss()
    }
  }

  shutdown(): void {
    this.game.events.off('levelUp',    this.onLevelUp,    this)
    this.game.events.off('playerDead', this.onPlayerDead, this)
    this.game.events.off('bossStormp', this.onBossStormp, this)
    this.upgradeModal.hide()
    this.inventory.hide()
    this.leaderboard.hide()
  }
}

function fmtTime(s: number): string {
  const m = Math.floor(s / 60)
  const ss = s % 60
  return `${m}:${ss.toString().padStart(2, '0')}`
}
