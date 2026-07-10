export type ProjectileKind = 'bullet' | 'laser' | 'missile'

export type ProjectileOwner = 'player' | 'enemy'

export interface Projectile {
  active: boolean
  /** Unique id for pierce multi-hit bookkeeping. */
  id: number
  /** Index in the pool array — O(1) release. */
  poolIndex: number
  kind: ProjectileKind
  owner: ProjectileOwner
  x: number
  y: number
  z: number
  vx: number
  vy: number
  /** World-space facing (radians, 0 = +X). */
  angle: number
  damage: number
  /** Seconds remaining before auto-despawn. */
  life: number
  /** Collision radius. */
  radius: number
  /** Laser beams pass through multiple targets. */
  pierce: boolean
  /** Visual stretch along velocity (lasers / elongated bolts). */
  length: number
  /** 0..1 opacity scale for soft trail fade-out. */
  intensity: number
}

export interface FireRequest {
  kind: ProjectileKind
  owner: ProjectileOwner
  x: number
  y: number
  vx: number
  vy: number
  damage: number
  life: number
  radius: number
  pierce: boolean
  length: number
  intensity?: number
}
