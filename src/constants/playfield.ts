/**
 * World-space playfield for the 2.5D side-scroller.
 * Camera at z≈16 / FOV 55 — wide movement envelope.
 */
export const PLAYFIELD = {
  /** Full-screen travel (almost entire visible frame). */
  minX: -11.5,
  maxX: 10.5,
  minY: -6.2,
  maxY: 6.2,

  /** Spawn / respawn anchor (left third). */
  spawnX: -6.5,
  spawnY: 0,

  shipRadius: 0.4,
} as const

export const SHIP_PHYSICS = {
  baseSpeed: 9.5,
  speedPerLevel: 1.85,
  acceleration: 32,
  drag: 20,
  bankAngle: 0.38,
  yawAngle: 0.12,
  engineIdle: 1.5,
  engineThrust: 3.5,
} as const

export const OPTION_CONFIG = {
  maxCount: 4,
  trailSeconds: 0.55,
  sampleRate: 60,
  spacingSamples: 10,
  radius: 0.2,
  orbitBob: 0.06,
} as const

export const SHIELD_CONFIG = {
  baseRadius: 0.9,
  radiusPerLevel: 0.1,
  pulseSpeed: 3.2,
} as const

/** Classic Gradius red power capsule (world pickup). */
export const CAPSULE_CONFIG = {
  poolSize: 24,
  radius: 0.32,
  driftSpeed: 2.4,
  bobAmp: 0.18,
  bobSpeed: 3.5,
  life: 12,
  dropChance: 0.28,
} as const
