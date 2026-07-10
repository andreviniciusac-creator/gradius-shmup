import { clearBoss } from '@/runtime/bossRuntime'
import { capsulePool } from '@/systems/capsulePool'
import {
  createSpawnerState,
  resetSpawner,
  updateSpawner,
} from '@/systems/enemySpawner'
import { enemyPool } from '@/systems/enemyPool'
import { explosionPool } from '@/systems/explosionPool'
import { projectilePool } from '@/systems/projectilePool'
import { resetStageSystem } from '@/systems/stageSystem'

const sharedSpawner = createSpawnerState()

export function getSharedSpawner() {
  return sharedSpawner
}

export function updateSharedSpawner(delta: number, allowSpawn: boolean): void {
  updateSpawner(sharedSpawner, delta, allowSpawn)
}

/** Reset spawn timer/elapsed so each stage starts with controlled density. */
export function resetSpawnerProgress(): void {
  resetSpawner(sharedSpawner)
}

export function resetCombatWorld(): void {
  enemyPool.clear()
  projectilePool.clear()
  explosionPool.clear()
  capsulePool.clear()
  resetSpawner(sharedSpawner)
  clearBoss()
  resetStageSystem()
}
