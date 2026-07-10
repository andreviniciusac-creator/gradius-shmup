import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

import {
  getCombatFeedback,
  resolveCollisions,
  updateEnemyFire,
} from '@/systems/collisionSystem'
import { capsulePool } from '@/systems/capsulePool'
import { updateSharedSpawner } from '@/systems/combatWorld'
import { enemyPool } from '@/systems/enemyPool'
import { explosionPool } from '@/systems/explosionPool'
import { projectilePool } from '@/systems/projectilePool'
import { shipRuntime } from '@/runtime/shipRuntime'
import { stageRuntime, updateStageSystem } from '@/systems/stageSystem'
import { updateWeapons } from '@/systems/weaponSystem'
import { useGameStore } from '@/store/useGameStore'

/**
 * Gameplay tick: stage FSM → spawn → enemies → weapons → projectiles → collisions.
 * Runs after PlayerShip (priority -1) so option muzzles are current.
 */
export function CombatController() {
  const lastMoodKey = useRef('')

  useFrame((_, delta) => {
    const { phase, powerUpLevels } = useGameStore.getState()
    if (phase !== 'playing') return

    const stage = updateStageSystem(delta)

    updateSharedSpawner(delta, stage.allowSpawn)
    enemyPool.update(delta)

    updateWeapons(
      delta,
      shipRuntime.weaponTimers,
      powerUpLevels,
      shipRuntime.body.x,
      shipRuntime.body.y,
      shipRuntime.options,
      true,
    )

    updateEnemyFire(stageRuntime.segment === 'wave')
    projectilePool.update(delta)
    capsulePool.update(delta)
    resolveCollisions()

    const kills = getCombatFeedback().killPositions
    for (let i = 0; i < kills.length; i++) {
      explosionPool.spawn(kills[i].x, kills[i].y, 0.9 + Math.random() * 0.5)
    }
    explosionPool.update(delta)

    const moodKey = `${stageRuntime.stageIndex}|${stage.moodHorizon}`
    if (moodKey !== lastMoodKey.current) {
      lastMoodKey.current = moodKey
      useGameStore.getState().setStageMood({
        fog: stage.moodFog,
        horizon: stage.moodHorizon,
        accent: stage.moodAccent,
        starSpeed: stage.starSpeed,
      })
    }
  }, 1)

  return null
}
