import type { EnemyKind, EnemyPattern } from '@/types/enemy'

export const ENEMY_POOL_SIZE = 48

export const SPAWN = {
  interval: 1.05,
  minInterval: 0.42,
  rampPerSecond: 0.006,
  pairChance: 0.28,
  spawnX: 13.5,
  /** Physical capsule drop (not auto bar advance). */
  capsuleDropChance: 0.28,
} as const

export const PLAYER_COMBAT = {
  invulnerableDuration: 1.6,
  respawnDelay: 0,
} as const

export interface EnemyDef {
  kind: EnemyKind
  pattern: EnemyPattern
  hp: number
  radius: number
  speed: number
  scoreValue: number
  fireInterval: number
  weight: number
  /** Hull / accent colors for multi-part mesh. */
  hull: string
  accent: string
  emissive: string
  glow: string
}

export const ENEMY_DEFS: Record<EnemyKind, EnemyDef> = {
  grunt: {
    kind: 'grunt',
    pattern: 'straight',
    hp: 2,
    radius: 0.42,
    speed: 4.2,
    scoreValue: 100,
    fireInterval: 1.8,
    weight: 50,
    hull: '#450a0a',
    accent: '#991b1b',
    emissive: '#ef4444',
    glow: '#fca5a5',
  },
  flyer: {
    kind: 'flyer',
    pattern: 'sine',
    hp: 1,
    radius: 0.36,
    speed: 5.8,
    scoreValue: 150,
    fireInterval: 0,
    weight: 35,
    hull: '#7c2d12',
    accent: '#c2410c',
    emissive: '#fb923c',
    glow: '#fdba74',
  },
  tank: {
    kind: 'tank',
    pattern: 'straight',
    hp: 6,
    radius: 0.62,
    speed: 2.3,
    scoreValue: 300,
    fireInterval: 1.35,
    weight: 15,
    hull: '#1c1917',
    accent: '#9a3412',
    emissive: '#f97316',
    glow: '#fdba74',
  },
}

export const ENEMY_KINDS = Object.keys(ENEMY_DEFS) as EnemyKind[]

export function pickEnemyKind(roll: number): EnemyKind {
  const total = ENEMY_KINDS.reduce((sum, k) => sum + ENEMY_DEFS[k].weight, 0)
  let r = roll * total
  for (const kind of ENEMY_KINDS) {
    r -= ENEMY_DEFS[kind].weight
    if (r <= 0) return kind
  }
  return 'grunt'
}
