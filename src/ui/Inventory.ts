import { runState } from '../runState'
import { RARITY_CSS } from '../data/items'

export class Inventory {
  private el: HTMLDivElement | null = null

  toggle(): void {
    if (this.el) { this.hide(); return }
    this.show()
  }

  show(): void {
    if (this.el) return

    const panel = document.createElement('div')
    panel.id = 'inventory-panel'
    panel.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: #0f0f1a; border: 2px solid #4488ff44;
      border-radius: 16px; padding: 24px 32px; min-width: 400px;
      font-family: monospace; color: #ffffff; z-index: 150;
    `
    this.refresh(panel)
    document.body.appendChild(panel)
    this.el = panel
  }

  private refresh(panel: HTMLDivElement): void {
    const { mainHand, offHand, upgrades } = runState

    const mhColor = RARITY_CSS[mainHand.rarity]
    const ohColor = offHand ? RARITY_CSS[offHand.rarity] : '#555'

    const upgradeList = Object.entries(
      upgrades.reduce((acc: Record<string, number>, id) => {
        acc[id] = (acc[id] ?? 0) + 1
        return acc
      }, {})
    ).map(([id, count]) => `${id.replace(/_/g, ' ')}${count > 1 ? ` ×${count}` : ''}`).join(', ') || '—'

    panel.innerHTML = `
      <h2 style="margin:0 0 16px;font-size:18px;color:#88ccff;text-align:center">🎒 Inventory  <span style="font-size:12px;color:#888;cursor:pointer" id="inv-close">[I] Close</span></h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
        <div style="background:#1a1a2e;border:2px solid ${mhColor};border-radius:8px;padding:12px">
          <div style="font-size:10px;color:#888;text-transform:uppercase;margin-bottom:4px">Main Hand</div>
          <div style="color:${mhColor};font-weight:700">${mainHand.name}</div>
          <div style="font-size:11px;color:#aaa;margin-top:4px">ATK +${mainHand.atk} | ${mainHand.archetype} | ${mainHand.swingTime}ms</div>
        </div>
        <div style="background:#1a1a2e;border:2px solid ${ohColor};border-radius:8px;padding:12px">
          <div style="font-size:10px;color:#888;text-transform:uppercase;margin-bottom:4px">Off Hand</div>
          ${offHand
            ? `<div style="color:${ohColor};font-weight:700">${offHand.name}</div>
               <div style="font-size:11px;color:#aaa;margin-top:4px">DEF +${offHand.def} | Block ${Math.round(offHand.blockChance * 100)}%</div>`
            : `<div style="color:#555">— empty —</div>`}
        </div>
      </div>
      <div style="font-size:11px;color:#888;text-transform:uppercase;margin-bottom:6px">Active Upgrades</div>
      <div style="font-size:12px;color:#ccddff;line-height:1.8">${upgradeList}</div>
      <div style="text-align:center;margin-top:16px">
        <button id="inv-close-btn" style="background:#222;border:1px solid #555;color:#fff;padding:6px 20px;border-radius:8px;cursor:pointer;font-family:monospace">Close [I]</button>
      </div>
    `
    panel.querySelector('#inv-close')!.addEventListener('click', () => this.hide())
    panel.querySelector('#inv-close-btn')!.addEventListener('click', () => this.hide())
  }

  hide(): void {
    this.el?.remove()
    this.el = null
  }
}
