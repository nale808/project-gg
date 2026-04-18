import * as Phaser from 'phaser'
import type { MonsterDef } from '../types'
import { WORLD_W, GROUND_Y } from '../constants'

export class Monster extends Phaser.Physics.Arcade.Sprite {
  readonly def:        MonsterDef
  hp:                  number
  readonly monsterAtk: number
  readonly monsterDef: number

  private wanderDir   = Math.random() < 0.5 ? 1 : -1
  private wanderTimer = 2000 + Math.random() * 2000
  private chargeMode  = false
  private chargeTimer = 0
  private sineOffset  = Math.random() * Math.PI * 2
  private sineTime    = 0
  private stompTimer  = 3000

  constructor(scene: Phaser.Scene, x: number, y: number, def: MonsterDef) {
    super(scene, x, y, def.textureKey)
    this.def        = def
    this.hp         = def.hp
    this.monsterAtk = def.atk
    this.monsterDef = def.def

    scene.add.existing(this)
    scene.physics.add.existing(this)

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setCollideWorldBounds(true)

    if (def.isFlying) {
      body.setGravityY(-800)   // cancel world gravity so bat floats
      body.setAllowGravity(false)
    } else {
      body.setGravityY(400)
    }

    if (def.scale) this.setScale(def.scale)
    this.setBodySize(def.width, def.height)
    this.setDepth(4)
  }

  update(delta: number, playerX: number, playerY: number): void {
    switch (this.def.id) {
      case 'ruby_snail':
        this.updateWander(delta, playerX, 180)
        break
      case 'sunset_mushroom':
        this.updateHopping(delta, playerX, 220)
        break
      case 'sky_ribbon_pig':
        this.updateCharge(delta, playerX, 260)
        break
      case 'bubblegum_wing_bat':
        this.updateFlying(delta, playerX, playerY)
        break
      case 'emerald_slime_king':
        this.updateBoss(delta, playerX)
        break
      default:
        this.updateWander(delta, playerX, 180)
    }
  }

  private updateWander(delta: number, playerX: number, aggroRange: number): void {
    const dist = Math.abs(playerX - this.x)
    const speed = this.def.speed

    if (dist < aggroRange) {
      this.wanderDir = playerX > this.x ? 1 : -1
    } else {
      this.wanderTimer -= delta
      if (this.wanderTimer <= 0) {
        this.wanderDir   = Math.random() < 0.5 ? 1 : -1
        this.wanderTimer = 2000 + Math.random() * 2000
      }
    }

    this.setVelocityX(this.wanderDir * speed * (dist < aggroRange ? 1 : 0.5))
    if (this.x <= 20 || this.x >= WORLD_W - 20) this.wanderDir *= -1
    this.setFlipX(this.wanderDir < 0)
  }

  private updateHopping(delta: number, playerX: number, aggroRange: number): void {
    this.updateWander(delta, playerX, aggroRange)

    // Hop periodically when near player
    const body = this.body as Phaser.Physics.Arcade.Body
    if (body.blocked.down) {
      this.wanderTimer -= delta
      if (this.wanderTimer <= 0) {
        body.setVelocityY(-380)
        this.wanderTimer = 1500 + Math.random() * 1000
      }
    }
  }

  private updateCharge(delta: number, playerX: number, aggroRange: number): void {
    const dist = Math.abs(playerX - this.x)

    if (this.chargeMode) {
      this.chargeTimer -= delta
      if (this.chargeTimer <= 0) {
        this.chargeMode = false
        this.clearTint()
      }
    } else {
      if (dist < aggroRange && dist > 60) {
        // Wind-up tell
        this.setTint(0xff4444)
        this.scene.time.delayedCall(400, () => {
          if (!this.active) return
          this.chargeMode  = true
          this.chargeTimer = 700
          this.clearTint()
          this.setVelocityX((playerX > this.x ? 1 : -1) * this.def.speed)
        })
        this.wanderTimer = 1500
      }
      this.updateWander(delta, playerX, aggroRange)
    }

    if (this.chargeMode) {
      const dir = playerX > this.x ? 1 : -1
      this.setVelocityX(dir * this.def.speed)
      this.setFlipX(dir < 0)
    }
  }

  private updateFlying(delta: number, playerX: number, playerY: number): void {
    this.sineTime += delta

    const targetX = playerX + (playerX > this.x ? -120 : 120)
    const targetY = playerY - 60 + Math.sin((this.sineTime / 600) + this.sineOffset) * 40

    const dx = targetX - this.x
    const dy = targetY - this.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist > 10) {
      const speed = this.def.speed
      this.setVelocityX((dx / dist) * speed)
      this.setVelocityY((dy / dist) * speed)
    } else {
      this.setVelocity(0, 0)
    }

    this.setFlipX(this.body!.velocity.x < 0)

    // Keep in world bounds manually (no collide needed for flyers)
    this.x = Phaser.Math.Clamp(this.x, 30, WORLD_W - 30)
    this.y = Phaser.Math.Clamp(this.y, 80, GROUND_Y - 30)
  }

  private updateBoss(delta: number, playerX: number): void {
    this.updateWander(delta, playerX, 400)

    // Stomp
    this.stompTimer -= delta
    if (this.stompTimer <= 0) {
      this.stompTimer = 3000
      this.scene.cameras.main.shake(300, 0.012)
      this.setTint(0x00ff88)
      this.scene.time.delayedCall(200, () => this.clearTint())
      this.scene.game.events.emit('bossStormp', { x: this.x, y: this.y })
    }
  }

  takeDamage(damage: number): boolean {
    this.hp -= damage
    this.setTint(0xffffff)
    this.scene.time.delayedCall(100, () => {
      if (this.active) this.clearTint()
    })
    return this.hp <= 0
  }
}
