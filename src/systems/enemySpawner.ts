import { PLAYFIELD } from '@/constants/playfield'
import { ENEMY_DEFS, SPAWN } from '@/constants/enemies'
import { enemyPool } from '@/systems/enemyPool'
import { getStageSpawnProfile } from '@/systems/stageSystem'
import type { EnemyKind } from '@/types/enemy'

export interface SpawnerState {
  timer: number
  elapsed: number
}

export function createSpawnerState(): SpawnerState {
  return { timer: 0.6, elapsed: 0 }
}

export function resetSpawner(state: SpawnerState): void {
  state.timer = 0.6
  state.elapsed = 0
}

function currentInterval(elapsed: number, scale: number): number {
  const base = Math.max(
    SPAWN.minInterval,
    SPAWN.interval - elapsed * SPAWN.rampPerSecond,
  )
  return base * scale
}

function randomY(): number {
  const pad = 0.6
  return (
    PLAYFIELD.minY +
    pad +
    Math.random() * (PLAYFIELD.maxY - PLAYFIELD.minY - pad * 2)
  )
}

function pickKindFromWeights(
  weights: Partial<Record<EnemyKind, number>>,
  roll: number,
): EnemyKind {
  const entries = (Object.keys(ENEMY_DEFS) as EnemyKind[]).map((kind) => ({
    kind,
    w: weights[kind] ?? ENEMY_DEFS[kind].weight,
  }))
  const total = entries.reduce((s, e) => s + e.w, 0)
  let r = roll * total
  for (const e of entries) {
    r -= e.w
    if (r <= 0) return e.kind
  }
  return 'grunt'
}

function spawnOne(x: number, y: number): void {
  const profile = getStageSpawnProfile()
  const kind = pickKindFromWeights(profile.enemyWeights, Math.random())
  enemyPool.spawn({ kind, x, y })
}

/**
 * Advances spawn timer and injects enemies from the right edge.
 * Stage profile scales density and mix.
 */
export function updateSpawner(
  state: SpawnerState,
  delta: number,
  active: boolean,
): void {
  if (!active) return

  const profile = getStageSpawnProfile()
  state.elapsed += delta
  state.timer -= delta

  if (state.timer > 0) return

  state.timer = currentInterval(state.elapsed, profile.intervalScale)

  const y = randomY()
  spawnOne(SPAWN.spawnX, y)

  const pairChance = Math.min(0.65, SPAWN.pairChance + profile.pairChanceBonus)
  if (Math.random() < pairChance) {
    const offset = (Math.random() > 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.2)
    const y2 = Math.min(
      PLAYFIELD.maxY - 0.5,
      Math.max(PLAYFIELD.minY + 0.5, y + offset),
    )
    spawnOne(SPAWN.spawnX + 1.1, y2)
  }
}
