import type { BossKind } from '@/types/boss'
import type { EnemyKind } from '@/types/enemy'

export interface StageBossConfig {
  kind: BossKind
  name: string
  maxHp: number
  radius: number
  scoreValue: number
  homeX: number
  /** Neon accent for HUD / mesh. */
  emissive: string
  color: string
}

export interface StageConfig {
  id: number
  name: string
  codename: string
  /** Seconds of fodder wave before boss warning. */
  waveDuration: number
  /** Spawn interval multiplier (lower = denser). */
  spawnIntervalScale: number
  pairChanceBonus: number
  /** Weighted enemy mix for this stage. */
  enemyWeights: Partial<Record<EnemyKind, number>>
  boss: StageBossConfig
  /** Horizon / fog mood. */
  mood: {
    fog: string
    horizon: string
    accent: string
    starSpeed: number
  }
}

export const STAGES: readonly StageConfig[] = [
  {
    id: 1,
    name: 'NEBULA SECTOR',
    codename: 'STAGE 01',
    waveDuration: 45,
    spawnIntervalScale: 1,
    pairChanceBonus: 0,
    enemyWeights: { grunt: 55, flyer: 35, tank: 10 },
    boss: {
      kind: 'sentinel',
      name: 'SENTINEL CORE',
      maxHp: 80,
      radius: 1.35,
      scoreValue: 5000,
      homeX: 5.2,
      emissive: '#22d3ee',
      color: '#0e7490',
    },
    mood: {
      fog: '#02040a',
      horizon: '#0891b2',
      accent: '#67e8f9',
      starSpeed: 6,
    },
  },
  {
    id: 2,
    name: 'MARS OUTPOST',
    codename: 'STAGE 02',
    waveDuration: 50,
    spawnIntervalScale: 0.88,
    pairChanceBonus: 0.08,
    enemyWeights: { grunt: 40, flyer: 30, tank: 30 },
    boss: {
      kind: 'magma',
      name: 'MAGMA FORTRESS',
      maxHp: 110,
      radius: 1.55,
      scoreValue: 8000,
      homeX: 5.0,
      emissive: '#fb923c',
      color: '#9a3412',
    },
    mood: {
      fog: '#0a0604',
      horizon: '#c2410c',
      accent: '#fdba74',
      starSpeed: 7.5,
    },
  },
  {
    id: 3,
    name: 'DESERT STORM',
    codename: 'STAGE 03',
    waveDuration: 55,
    spawnIntervalScale: 0.75,
    pairChanceBonus: 0.12,
    enemyWeights: { grunt: 30, flyer: 50, tank: 20 },
    boss: {
      kind: 'viper',
      name: 'SAND VIPER',
      maxHp: 130,
      radius: 1.25,
      scoreValue: 12000,
      homeX: 5.4,
      emissive: '#facc15',
      color: '#a16207',
    },
    mood: {
      fog: '#0a0904',
      horizon: '#ca8a04',
      accent: '#fde047',
      starSpeed: 9,
    },
  },
  {
    id: 4,
    name: 'ALIEN CORE',
    codename: 'STAGE 04',
    waveDuration: 60,
    spawnIntervalScale: 0.62,
    pairChanceBonus: 0.18,
    enemyWeights: { grunt: 25, flyer: 35, tank: 40 },
    boss: {
      kind: 'nexus',
      name: 'FINAL NEXUS',
      maxHp: 180,
      radius: 1.7,
      scoreValue: 25000,
      homeX: 4.8,
      emissive: '#a78bfa',
      color: '#5b21b6',
    },
    mood: {
      fog: '#05040a',
      horizon: '#7c3aed',
      accent: '#c4b5fd',
      starSpeed: 11,
    },
  },
] as const

export const STAGE_TIMING = {
  warningDuration: 3.2,
  bossIntroDuration: 2.4,
  bossDeathDuration: 2.8,
  clearDuration: 3.5,
} as const

export function getStage(index: number): StageConfig {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, index))]
}

export function isFinalStage(index: number): boolean {
  return index >= STAGES.length - 1
}
