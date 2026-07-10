/** Classic Gradius power-up capsule sequence (left → right on the bar). */
export type PowerUpId =
  | 'speed'
  | 'missile'
  | 'double'
  | 'laser'
  | 'option'
  | 'shield'

export type PowerUpIndex = 0 | 1 | 2 | 3 | 4 | 5

/** -1 = no capsule selected (bar idle / just after activation). */
export type PowerUpSelection = -1 | PowerUpIndex

export interface PowerUpDefinition {
  readonly id: PowerUpId
  readonly index: PowerUpIndex
  readonly label: string
  readonly shortLabel: string
  /** Primary neon accent for holographic highlight. */
  readonly neon: string
  /** Secondary glow (pulse / box-shadow). */
  readonly neonSoft: string
  /** Max stack level for this upgrade (ship physics will consume these). */
  readonly maxLevel: number
}

/** Runtime levels applied to the player ship. */
export type PowerUpLevels = Record<PowerUpId, number>

export interface ActivePowerUpState {
  levels: PowerUpLevels
  /** Last successfully activated power-up (for HUD feedback / VFX hooks). */
  lastActivated: PowerUpId | null
  lastActivatedAt: number
}
