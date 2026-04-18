import * as Phaser from 'phaser'

export function showFloatingText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  color: string,
  size = '14px',
): void {
  const t = scene.add
    .text(x, y, text, {
      fontSize: size,
      color,
      fontStyle: 'bold',
      fontFamily: 'monospace',
      stroke: '#000000',
      strokeThickness: 3,
    })
    .setDepth(30)
    .setOrigin(0.5, 0.5)

  scene.tweens.add({
    targets: t,
    y: y - 48,
    alpha: 0,
    duration: 900,
    ease: 'Quad.Out',
    onComplete: () => t.destroy(),
  })
}

export function rollWeightedTable<T extends { weight: number }>(table: T[]): T {
  const total = table.reduce((s, e) => s + e.weight, 0)
  let roll = Math.random() * total
  for (const entry of table) {
    roll -= entry.weight
    if (roll <= 0) return entry
  }
  return table[table.length - 1]
}
