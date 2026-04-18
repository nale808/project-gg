import type { UpgradeDef } from '../data/upgrades'

const CATEGORY_ICON: Record<string, string> = {
  offense:  '⚔️',
  defense:  '🛡️',
  mobility: '🏃',
  economy:  '💰',
}

const RARITY_BORDER: Record<string, string> = {
  common:    '#aaaaaa',
  uncommon:  '#44dd44',
  rare:      '#4488ff',
  epic:      '#aa44ff',
  legendary: '#ff8800',
}

export class UpgradeModal {
  private el: HTMLDivElement | null = null

  show(offers: UpgradeDef[], onPick: (id: string) => void): void {
    this.hide()

    const overlay = document.createElement('div')
    overlay.id = 'upgrade-modal'
    overlay.style.cssText = `
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.75);
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      z-index: 100; gap: 12px;
    `

    const title = document.createElement('div')
    title.textContent = '✨ LEVEL UP — Choose an Upgrade'
    title.style.cssText = `
      color: #ffffff; font-size: 22px; font-weight: 700;
      font-family: monospace; letter-spacing: 1px;
      text-shadow: 0 0 12px #88ffcc;
    `
    overlay.appendChild(title)

    const row = document.createElement('div')
    row.style.cssText = 'display: flex; gap: 16px;'

    for (const offer of offers) {
      const card = document.createElement('div')
      card.style.cssText = `
        background: #1a1a2e; border: 3px solid ${RARITY_BORDER[offer.rarity] ?? '#aaa'};
        border-radius: 12px; padding: 20px 24px; width: 200px;
        cursor: pointer; transition: transform 0.15s, box-shadow 0.15s;
        text-align: center; color: #ffffff; font-family: monospace;
      `
      card.innerHTML = `
        <div style="font-size: 28px; margin-bottom: 6px">${CATEGORY_ICON[offer.category] ?? '✦'}</div>
        <div style="font-size: 15px; font-weight: 700; color: ${RARITY_BORDER[offer.rarity]}">${offer.name}</div>
        <div style="font-size: 11px; color: #aaa; margin: 4px 0 10px; text-transform: uppercase">${offer.rarity}</div>
        <div style="font-size: 13px; color: #ddd; line-height: 1.4">${offer.description}</div>
      `
      card.addEventListener('mouseover',  () => { card.style.transform = 'scale(1.06)'; card.style.boxShadow = `0 0 20px ${RARITY_BORDER[offer.rarity]}88` })
      card.addEventListener('mouseleave', () => { card.style.transform = 'scale(1)'; card.style.boxShadow = 'none' })
      card.addEventListener('click',      () => { onPick(offer.id); this.hide() })
      row.appendChild(card)
    }

    overlay.appendChild(row)
    document.body.appendChild(overlay)
    this.el = overlay
  }

  hide(): void {
    this.el?.remove()
    this.el = null
  }
}
