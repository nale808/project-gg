import * as Phaser from 'phaser'
import { runState } from '../runState'
import { calcMonsterAttack } from '../systems/combat'
import { showFloatingText } from '../utils'
import { WORLD_W } from '../constants'

const BASE_SPEED   = 200
const JUMP_VEL     = -520
const DASH_VEL     = 500
const DASH_DURATION = 200   // ms

export class Player extends Phaser.Physics.Arcade.Sprite {
  attackCooldown = 0
  invincible     = 0

  private cursors:   Phaser.Types.Input.Keyboard.CursorKeys
  private wasdLeft:  Phaser.Input.Keyboard.Key
  private wasdRight: Phaser.Input.Keyboard.Key
  private wasdUp:    Phaser.Input.Keyboard.Key
  private enterKey:  Phaser.Input.Keyboard.Key
  private fKey:      Phaser.Input.Keyboard.Key
  private shiftKey:  Phaser.Input.Keyboard.Key

  private hasJumped      = false
  private canDoubleJump  = false
  private dashCooldown   = 0
  private dashActive     = 0

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player')
    scene.add.existing(this)
    scene.physics.add.existing(this)

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setGravityY(600)
    body.setMaxVelocityY(900)
    this.setBodySize(22, 34)
    this.setOffset(1, 1)
    this.setDepth(5)

    const kb = scene.input.keyboard!
    this.cursors   = kb.createCursorKeys()
    this.wasdLeft  = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A)
    this.wasdRight = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D)
    this.wasdUp    = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W)
    this.enterKey  = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    this.fKey      = kb.addKey(Phaser.Input.Keyboard.KeyCodes.F)
    this.shiftKey  = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT)
  }

  attackKeyJustDown(): boolean {
    return (
      Phaser.Input.Keyboard.JustDown(this.enterKey) ||
      Phaser.Input.Keyboard.JustDown(this.fKey)
    )
  }

  update(delta: number): void {
    const body    = this.body as Phaser.Physics.Arcade.Body
    const onGround = body.blocked.down

    this.attackCooldown = Math.max(0, this.attackCooldown - delta)
    this.invincible     = Math.max(0, this.invincible - delta)
    this.dashCooldown   = Math.max(0, this.dashCooldown - delta)
    this.dashActive     = Math.max(0, this.dashActive - delta)

    // Invincibility blink
    const shouldShow = this.invincible <= 0 || Math.sin(this.invincible / 80) > 0
    this.setAlpha(shouldShow ? 1 : 0.35)

    const speedMult = runState.speedMultiplier
    const speed     = BASE_SPEED * speedMult

    // Dash (Shift)
    if (
      runState.hasDash &&
      this.dashCooldown <= 0 &&
      this.dashActive <= 0 &&
      Phaser.Input.Keyboard.JustDown(this.shiftKey)
    ) {
      const dir = this.flipX ? -1 : 1
      body.setVelocityX(dir * DASH_VEL)
      this.dashActive   = DASH_DURATION
      this.dashCooldown = 2000
      this.invincible   = Math.max(this.invincible, DASH_DURATION)
      this.setTint(0xaaddff)
      this.scene.time.delayedCall(DASH_DURATION, () => this.clearTint())
    }

    if (this.dashActive <= 0) {
      // Horizontal movement
      const moveLeft  = this.cursors.left.isDown  || this.wasdLeft.isDown
      const moveRight = this.cursors.right.isDown || this.wasdRight.isDown
      if (moveLeft)       { this.setVelocityX(-speed); this.setFlipX(true)  }
      else if (moveRight) { this.setVelocityX(speed);  this.setFlipX(false) }
      else                { this.setVelocityX(0) }
    }

    // Jump
    const jumpJustDown =
      Phaser.Input.Keyboard.JustDown(this.cursors.up)    ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.wasdUp)

    if (jumpJustDown) {
      if (onGround) {
        body.setVelocityY(JUMP_VEL)
        this.hasJumped     = true
        this.canDoubleJump = runState.hasDoubleJump
      } else if (this.canDoubleJump && this.hasJumped) {
        body.setVelocityY(JUMP_VEL)
        this.canDoubleJump = false
      }
    }
    if (onGround) this.hasJumped = false

    // World bounds clamp
    this.x = Phaser.Math.Clamp(this.x, 12, WORLD_W - 12)
  }

  // Returns attack hitbox rectangle (or null if on cooldown)
  tryAttack(): Phaser.Geom.Rectangle | null {
    if (this.attackCooldown > 0) return null
    this.attackCooldown = runState.swingTime

    const facing = this.flipX ? -1 : 1
    const reach  = runState.reach
    const hitH   = 44

    const hitX = facing > 0
      ? this.x + 11
      : this.x - 11 - reach
    const hitY = this.y - hitH / 2

    return new Phaser.Geom.Rectangle(hitX, hitY, reach, hitH)
  }

  // Whirlwind variant — returns a large centered circle radius
  tryAttackWhirlwind(): number | null {
    if (this.attackCooldown > 0) return null
    this.attackCooldown = runState.swingTime
    return 70
  }

  takeDamage(monsterAtk: number): void {
    if (this.invincible > 0) return

    const result = calcMonsterAttack(monsterAtk)

    if (result.isDodged) {
      showFloatingText(this.scene, this.x, this.y - 20, 'DODGE!', '#44ffcc')
      this.invincible = 400
      return
    }

    if (result.isBlocked) {
      showFloatingText(this.scene, this.x, this.y - 20, 'BLOCK!', '#ffcc44')
      this.scene.game.events.emit('shieldBlock')
      this.invincible = 400
      return
    }

    runState.hp = Math.max(0, runState.hp - result.damage)
    showFloatingText(this.scene, this.x, this.y - 20, `-${result.damage}`, '#ff6666')
    this.invincible = 1200
    this.setTint(0xff4444)
    this.scene.time.delayedCall(150, () => this.clearTint())
    this.scene.game.events.emit('statsUpdate')

    if (runState.hp <= 0) {
      if (runState.hasPhoenix && !runState.phoenixUsed) {
        runState.hp       = Math.floor(runState.maxHp * 0.5)
        runState.phoenixUsed = true
        showFloatingText(this.scene, this.x, this.y - 50, 'PHOENIX!', '#ff8800', '18px')
        this.scene.game.events.emit('statsUpdate')
      } else {
        this.scene.game.events.emit('playerDead')
      }
    }
  }
}
