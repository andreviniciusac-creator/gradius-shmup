export type EnemyKind = 'grunt' | 'flyer' | 'tank'

export type EnemyPattern = 'straight' | 'sine' | 'dive'

export interface Enemy {
  active: boolean
  /** Index in the pool array — O(1) release. */
  poolIndex: number
  kind: EnemyKind
  pattern: EnemyPattern
  x: number
  y: number
  z: number
  vx: number
  vy: number
  /** Sine / dive phase accumulator. */
  phase: number
  /** Anchor Y for sine wave. */
  baseY: number
  hp: number
  maxHp: number
  radius: number
  scoreValue: number
  /** Seconds between shots (0 = never). */
  fireInterval: number
  fireCooldown: number
  /** Flash timer after taking damage. */
  hitFlash: number
  /** Prevent multi-hit from the same pierce projectile. */
  lastHitProjectileId: number
  /** Rotation for rendering. */
  angle: number
}

export interface EnemySpawnRequest {
  kind: EnemyKind
  x: number
  y: number
}
