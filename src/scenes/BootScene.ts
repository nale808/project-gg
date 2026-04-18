import * as Phaser from 'phaser'

// Generates all game textures procedurally — no external art files needed.
// Swap any texture with a real sprite sheet when art is ready.
export class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }) }

  create(): void {
    const g = this.make.graphics({ x: 0, y: 0 })

    // ─── Player (24 × 36) ───────────────────────────────────────────
    g.clear()
    g.fillStyle(0x4488ff)
    g.fillRect(0, 8, 24, 28)                // body
    g.fillStyle(0x66aaff)
    g.fillCircle(12, 9, 9)                  // head
    g.fillStyle(0xffffff)
    g.fillCircle(8, 7, 3); g.fillCircle(16, 7, 3)  // whites
    g.fillStyle(0x000033)
    g.fillCircle(9, 7.5, 1.5); g.fillCircle(17, 7.5, 1.5)  // pupils
    g.generateTexture('player', 24, 36)

    // ─── Ruby Snail (32 × 24) ────────────────────────────────────────
    g.clear()
    g.fillStyle(0xffccaa); g.fillRect(2, 14, 26, 10); g.fillEllipse(29, 17, 10, 8) // body
    g.fillStyle(0xcc2222); g.fillEllipse(14, 10, 24, 18)  // shell
    g.fillStyle(0xff4444); g.fillEllipse(15, 9, 11, 8)    // shell highlight
    g.fillStyle(0xffccaa); g.fillRect(22, 3, 2, 7); g.fillRect(26, 5, 2, 5) // antennae
    g.fillStyle(0xffee88); g.fillCircle(23, 3, 3); g.fillCircle(27, 5, 3)   // tips
    g.fillStyle(0x222222); g.fillCircle(29, 15, 2)   // eye
    g.generateTexture('ruby_snail', 32, 24)

    // ─── Sunset Mushroom (30 × 34) ───────────────────────────────────
    g.clear()
    g.fillStyle(0xfff5e0); g.fillRect(9, 20, 12, 14)  // stem
    g.fillStyle(0xff8833); g.fillEllipse(15, 14, 30, 22)  // cap
    g.fillStyle(0xfffacc)
    g.fillCircle(9, 11, 3); g.fillCircle(20, 8, 2.5); g.fillCircle(23, 13, 2)  // dots
    g.fillStyle(0x442200)  // sleepy eyes (lines)
    g.fillEllipse(10, 20, 5, 2); g.fillEllipse(20, 20, 5, 2)
    g.generateTexture('sunset_mushroom', 30, 34)

    // ─── Sky Ribbon Pig (34 × 26) ────────────────────────────────────
    g.clear()
    g.fillStyle(0xaaddff); g.fillEllipse(17, 14, 30, 22)  // body
    g.fillStyle(0xffaacc); g.fillEllipse(26, 16, 10, 8)   // snout
    g.fillStyle(0xdd6699); g.fillCircle(24, 16, 1.5); g.fillCircle(28, 16, 1.5)  // nostrils
    g.fillStyle(0xff44aa)  // ribbon bow
    g.fillTriangle(7, 7, 15, 11, 10, 2)
    g.fillTriangle(15, 11, 24, 7, 20, 2)
    g.fillCircle(15, 9, 3)  // bow center
    g.fillStyle(0x224466); g.fillCircle(20, 10, 2.5)  // eye
    g.generateTexture('sky_ribbon_pig', 34, 26)

    // ─── Bubblegum Wing Bat (32 × 24) ────────────────────────────────
    g.clear()
    g.fillStyle(0xcc99ff, 0.8)  // wings
    g.fillTriangle(0, 12, 10, 4, 10, 20)
    g.fillTriangle(22, 4, 22, 20, 32, 12)
    g.fillStyle(0xff44aa); g.fillEllipse(16, 13, 16, 16)  // body
    g.fillStyle(0xffcc00)
    g.fillCircle(12, 11, 3.5); g.fillCircle(20, 11, 3.5)  // golden eyes
    g.fillStyle(0x440000)
    g.fillCircle(12, 11, 1.5); g.fillCircle(20, 11, 1.5)  // pupils
    g.fillStyle(0xffffff)
    g.fillRect(14, 17, 2, 3); g.fillRect(17, 17, 2, 3)   // fangs
    g.generateTexture('bubblegum_wing_bat', 32, 24)

    // ─── Emerald Slime King (56 × 56) ────────────────────────────────
    g.clear()
    g.fillStyle(0x88ffcc); g.fillEllipse(28, 36, 50, 36)  // body
    g.fillStyle(0xaaffee, 0.6); g.fillEllipse(28, 36, 34, 24)  // inner glow
    g.fillStyle(0xffffff, 0.8)  // sparkles
    g.fillCircle(20, 32, 2); g.fillCircle(36, 28, 1.5); g.fillCircle(28, 40, 1.5)
    g.fillStyle(0xffcc00)  // crown
    g.fillRect(12, 14, 32, 6)
    g.fillTriangle(12, 14, 16, 4, 20, 14)
    g.fillTriangle(24, 14, 28, 4, 32, 14)
    g.fillTriangle(36, 14, 40, 4, 44, 14)
    g.fillStyle(0xff2244); g.fillCircle(28, 6, 3)  // crown gem
    g.fillStyle(0x222222)
    g.fillCircle(20, 30, 5); g.fillCircle(36, 30, 5)  // eyes
    g.fillStyle(0x66ffcc)
    g.fillCircle(20, 29, 2.5); g.fillCircle(36, 29, 2.5)
    g.generateTexture('emerald_slime_king', 56, 56)

    // ─── Ground tile (32 × 32) ───────────────────────────────────────
    g.clear()
    g.fillStyle(0x3d6b4f); g.fillRect(0, 0, 32, 32)   // base
    g.fillStyle(0x5a9e6f); g.fillRect(0, 0, 32, 6)    // grass top
    g.fillStyle(0x2d5040, 0.4)
    g.fillRect(4, 10, 4, 3); g.fillRect(18, 16, 3, 4) // dirt details
    g.generateTexture('ground_tile', 32, 32)

    // ─── Platform tile (32 × 16) ─────────────────────────────────────
    g.clear()
    g.fillStyle(0x7a5c14); g.fillRect(0, 0, 32, 16)
    g.fillStyle(0xb8860b); g.fillRect(0, 0, 32, 4)    // top highlight
    g.fillStyle(0x5a4010, 0.4); g.fillRect(6, 6, 3, 6) // wood grain
    g.generateTexture('platform_tile', 32, 16)

    // ─── Arrow (16 × 4) ──────────────────────────────────────────────
    g.clear()
    g.fillStyle(0xccaa66); g.fillRect(0, 1, 12, 2)
    g.fillStyle(0xdddd88); g.fillTriangle(12, 0, 16, 2, 12, 4)
    g.generateTexture('arrow', 16, 4)

    // ─── 1×1 pixel (utility) ─────────────────────────────────────────
    g.clear()
    g.fillStyle(0xffffff); g.fillRect(0, 0, 1, 1)
    g.generateTexture('pixel', 1, 1)

    g.destroy()
    this.scene.start('MenuScene')
  }
}
