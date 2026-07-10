import type { ProjectileKind } from '@/types/projectile'

/** Primary / missile cooldowns and projectile stats. */
export const WEAPON = {
  /** Forward standard / double bolts. */
  primaryCooldown: 0.11,
  /** Option orbs fire slightly slower to keep density readable. */
  optionCooldown: 0.14,
  /** Homing-ish ground missiles — separate cadence. */
  missileCooldown: 0.42,

  /** How far past the playfield a shot may travel before despawn. */
  despawnMargin: 2.5,

  muzzleOffsetX: 0.95,
  optionMuzzleOffsetX: 0.35,

  bullet: {
    speed: 28,
    damage: 1,
    life: 1.4,
    radius: 0.12,
    length: 0.55,
  },
  double: {
    /** Diagonal companion shot (forward still uses bullet stats). */
    speed: 26,
    damage: 1,
    life: 1.3,
    radius: 0.12,
    length: 0.5,
    /** Angle above +X in radians (~28°). */
    angle: 0.48,
  },
  laser: {
    speed: 42,
    damage: 2,
    life: 0.85,
    radius: 0.16,
    length: 1.85,
    pierce: true,
  },
  missile: {
    speedX: 14,
    /** Initial dive, then levels out. */
    diveSpeed: 10,
    levelOutRate: 8,
    damage: 3,
    life: 2.2,
    radius: 0.18,
    length: 0.45,
    /** Max simultaneous missile streams (level 1 = down, level 2 = up+down). */
    maxLevel: 2,
  },
} as const

export const PROJECTILE_POOL_SIZE = 160

export const PROJECTILE_COLORS: Record<
  ProjectileKind,
  { core: string; emissive: string; intensity: number }
> = {
  bullet: {
    core: '#67e8f9',
    emissive: '#22d3ee',
    intensity: 2.8,
  },
  laser: {
    core: '#e9d5ff',
    emissive: '#c084fc',
    intensity: 3.6,
  },
  missile: {
    core: '#fdba74',
    emissive: '#fb923c',
    intensity: 2.6,
  },
}
