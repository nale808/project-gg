export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
export type WeaponArchetype = 'sword' | 'spear' | 'bow'

export interface WeaponDef {
  id: string
  name: string
  slot: 'mainHand'
  archetype: WeaponArchetype
  atk: number
  swingTime: number   // ms
  reach: number       // px
  rarity: Rarity
  twoHanded: boolean
}

export interface ShieldDef {
  id: string
  name: string
  slot: 'offHand'
  def: number
  blockChance: number // 0–1
  rarity: Rarity
}

export type ItemDef = WeaponDef | ShieldDef

export interface MonsterDef {
  id: string
  textureKey: string
  hp: number
  atk: number
  def: number
  xpReward: number
  dropChance: number
  speed: number
  width: number
  height: number
  scale?: number
  isBoss?: boolean
  isFlying?: boolean
}
