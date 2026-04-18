import { fetchTop20, type ScoreEntry } from '../lib/supabase'

const RARITY_COLOR: Record<string, string> = {
  none:      '#555',
  common:    '#aaa',
  uncommon:  '#44dd44',
  rare:      '#4488ff',
  epic:      '#aa44ff',
  legendary: '#ff8800',
}

export class Leaderboard {
  private el: HTMLDivElement | null = null

  async show(onClose: () => void): Promise<void> {
    this.hide()

    const overlay = document.createElement('div')
    overlay.style.cssText = `
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.85);
      display: flex; align-items: center; justify-content: center;
      z-index: 200;
    `

    const panel = document.createElement('div')
    panel.style.cssText = `
      background: #0f0f1a; border: 2px solid #4488ff44;
      border-radius: 16px; padding: 28px 36px; min-width: 560px;
      font-family: monospace; color: #ffffff;
    `

    panel.innerHTML = `<h2 style="text-align:center;margin:0 0 16px;font-size:22px;color:#88ccff">🏆 Leaderboard</h2>
      <div id="lb-rows" style="font-size:13px"></div>
      <div style="text-align:center;margin-top:20px">
        <button id="lb-close" style="background:#222;border:1px solid #555;color:#fff;padding:8px 24px;border-radius:8px;cursor:pointer;font-family:monospace;font-size:14px">Close</button>
      </div>`

    overlay.appendChild(panel)
    document.body.appendChild(overlay)
    this.el = overlay

    const rowsEl = panel.querySelector('#lb-rows') as HTMLDivElement
    rowsEl.innerHTML = '<div style="color:#888;text-align:center">Loading…</div>'

    const rows = await fetchTop20()
    if (rows.length === 0) {
      rowsEl.innerHTML = '<div style="color:#888;text-align:center">No scores yet — be the first!</div>'
    } else {
      const header = `<div style="display:grid;grid-template-columns:32px 1fr 60px 60px 80px;gap:8px;color:#888;border-bottom:1px solid #333;padding-bottom:6px;margin-bottom:8px">
        <span>#</span><span>Name</span><span>Lvl</span><span>Kills</span><span>Best Drop</span>
      </div>`
      const items = rows.map((r: ScoreEntry, i: number) => {
        const rarityColor = RARITY_COLOR[r.best_rarity] ?? '#aaa'
        return `<div style="display:grid;grid-template-columns:32px 1fr 60px 60px 80px;gap:8px;padding:4px 0;border-bottom:1px solid #222">
          <span style="color:#888">${i + 1}</span>
          <span style="font-weight:700">${r.display_name}</span>
          <span style="color:#88ccff">${r.level_reached}</span>
          <span style="color:#88ffcc">${r.kill_count}</span>
          <span style="color:${rarityColor}">${r.best_rarity}</span>
        </div>`
      }).join('')
      rowsEl.innerHTML = header + items
    }

    panel.querySelector('#lb-close')!.addEventListener('click', () => {
      this.hide()
      onClose()
    })
  }

  hide(): void {
    this.el?.remove()
    this.el = null
  }
}
