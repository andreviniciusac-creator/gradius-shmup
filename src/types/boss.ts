export type BossKind = 'sentinel' | 'magma' | 'viper' | 'nexus'

export type BossAttack = 'stream' | 'fan' | 'spiral' | 'aimed' | 'ring'

export interface BossRuntime {
  active: boolean
  kind: BossKind
  name: string
  x: number
  y: number
  z: number
  vx: number
  vy: number
  /** Motion phase accumulator. */
  phaseT: number
  /** Combat phase 0..2 driven by HP thresholds. */
  combatPhase: 0 | 1 | 2
  hp: number
  maxHp: number
  radius: number
  scoreValue: number
  hitFlash: number
  lastHitProjectileId: number
  fireCooldown: number
  attackTimer: number
  /** Intro slide-in progress 0..1. */
  intro: number
  /** Death explosion hold. */
  dying: boolean
  deathTimer: number
  /** Entry target X once intro finishes. */
  homeX: number
}

export type StageSegment =
  | 'wave'
  | 'warning'
  | 'boss_intro'
  | 'boss'
  | 'boss_death'
  | 'clear'
  | 'victory'
