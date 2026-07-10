import type { PowerUpDefinition, PowerUpId, PowerUpIndex, PowerUpLevels } from '@/types/powerUp'

export const POWER_UP_SLOT_COUNT = 6 as const

export const POWER_UP_ORDER: readonly PowerUpId[] = [
  'speed',
  'missile',
  'double',
  'laser',
  'option',
  'shield',
] as const

export const POWER_UP_DEFINITIONS: readonly PowerUpDefinition[] = [
  {
    id: 'speed',
    index: 0,
    label: 'SPEED UP',
    shortLabel: 'SPEED',
    neon: '#22d3ee',
    neonSoft: 'rgba(34, 211, 238, 0.55)',
    maxLevel: 5,
  },
  {
    id: 'missile',
    index: 1,
    label: 'MISSILE',
    shortLabel: 'MISSILE',
    neon: '#fb923c',
    neonSoft: 'rgba(251, 146, 60, 0.55)',
    maxLevel: 2,
  },
  {
    id: 'double',
    index: 2,
    label: 'DOUBLE',
    shortLabel: 'DOUBLE',
    neon: '#facc15',
    neonSoft: 'rgba(250, 204, 21, 0.55)',
    maxLevel: 1,
  },
  {
    id: 'laser',
    index: 3,
    label: 'LASER',
    shortLabel: 'LASER',
    neon: '#a78bfa',
    neonSoft: 'rgba(167, 139, 250, 0.55)',
    maxLevel: 1,
  },
  {
    id: 'option',
    index: 4,
    label: 'OPTION',
    shortLabel: 'OPTION',
    neon: '#f472b6',
    neonSoft: 'rgba(244, 114, 182, 0.55)',
    maxLevel: 4,
  },
  {
    id: 'shield',
    index: 5,
    label: 'SHIELD',
    shortLabel: 'SHIELD',
    neon: '#38bdf8',
    neonSoft: 'rgba(56, 189, 248, 0.6)',
    maxLevel: 3,
  },
] as const

export const EMPTY_POWER_UP_LEVELS: PowerUpLevels = {
  speed: 0,
  missile: 0,
  double: 0,
  laser: 0,
  option: 0,
  shield: 0,
}

export function isPowerUpIndex(value: number): value is PowerUpIndex {
  return Number.isInteger(value) && value >= 0 && value < POWER_UP_SLOT_COUNT
}

export function getPowerUpByIndex(index: PowerUpIndex): PowerUpDefinition {
  return POWER_UP_DEFINITIONS[index]
}

export function getPowerUpById(id: PowerUpId): PowerUpDefinition {
  return POWER_UP_DEFINITIONS[POWER_UP_ORDER.indexOf(id)]
}
