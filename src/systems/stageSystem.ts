import { STAGE_TIMING, STAGES, getStage, isFinalStage } from '@/constants/stages'
import { bossRuntime } from '@/runtime/bossRuntime'
import {
  finishBossCleanup,
  isBossDefeatedAndDone,
  spawnBoss,
  updateBoss,
} from '@/systems/bossSystem'
import { capsulePool } from '@/systems/capsulePool'
import { enemyPool } from '@/systems/enemyPool'
import { explosionPool } from '@/systems/explosionPool'
import { projectilePool } from '@/systems/projectilePool'
import { stageBridge } from '@/systems/stageBridge'
import type { StageSegment } from '@/types/boss'

export interface StageRuntime {
  stageIndex: number
  segment: StageSegment
  timer: number
  waveElapsed: number
  bannerText: string
  bannerSub: string
  bannerTimer: number
}

function createStageRuntime(): StageRuntime {
  return {
    stageIndex: 0,
    segment: 'wave',
    timer: 0,
    waveElapsed: 0,
    bannerText: STAGES[0].name,
    bannerSub: STAGES[0].codename,
    bannerTimer: 3.5,
  }
}

export const stageRuntime: StageRuntime = createStageRuntime()

export function resetStageSystem(): void {
  stageRuntime.stageIndex = 0
  stageRuntime.segment = 'wave'
  stageRuntime.timer = 0
  stageRuntime.waveElapsed = 0
  stageRuntime.bannerText = STAGES[0].name
  stageRuntime.bannerSub = STAGES[0].codename
  stageRuntime.bannerTimer = 3.5
  finishBossCleanup()
  stageBridge.setBanner(STAGES[0].name, STAGES[0].codename, true)
  syncStoreStage()
  stageBridge.onWaveStart()
}

function syncStoreStage(): void {
  const stage = getStage(stageRuntime.stageIndex)
  stageBridge.setStageMeta({
    stage: stage.id,
    stageName: stage.name,
    stageCodename: stage.codename,
    segment: stageRuntime.segment,
    bossName: bossRuntime.active ? bossRuntime.name : null,
    bossHp: bossRuntime.active ? bossRuntime.hp : 0,
    bossMaxHp: bossRuntime.active ? bossRuntime.maxHp : 0,
  })
}

function setSegment(
  segment: StageSegment,
  banner?: { title: string; sub: string; duration?: number },
): void {
  stageRuntime.segment = segment
  stageRuntime.timer = 0
  if (banner) {
    stageRuntime.bannerText = banner.title
    stageRuntime.bannerSub = banner.sub
    stageRuntime.bannerTimer = banner.duration ?? 3
    stageBridge.setBanner(banner.title, banner.sub, true)
  }
  syncStoreStage()
}

function clearFodder(): void {
  enemyPool.clear()
}

/**
 * Debug / playtest: jump from the current wave straight into boss warning.
 * Returns true if the skip was applied (only valid during `wave`).
 */
export function skipWaveToBoss(): boolean {
  if (stageRuntime.segment !== 'wave') return false

  clearFodder()
  projectilePool.clearOwner('enemy')
  // Keep capsules on field — player may still grab them
  const stage = getStage(stageRuntime.stageIndex)
  stageRuntime.waveElapsed = stage.waveDuration
  setSegment('warning', {
    title: 'WARNING',
    sub: 'HUGE BATTLESHIP APPROACHING',
    duration: STAGE_TIMING.warningDuration,
  })
  return true
}

/**
 * Advances stage state machine. Returns whether fodder spawning is allowed.
 * Does not import Zustand — UI side-effects go through `stageBridge`.
 */
export function updateStageSystem(delta: number): {
  allowSpawn: boolean
  starSpeed: number
  moodFog: string
  moodHorizon: string
  moodAccent: string
} {
  const rt = stageRuntime
  const stage = getStage(rt.stageIndex)
  rt.timer += delta
  if (rt.bannerTimer > 0) {
    rt.bannerTimer -= delta
    if (rt.bannerTimer <= 0) {
      stageBridge.setBanner(rt.bannerText, rt.bannerSub, false)
    }
  }

  let allowSpawn = false

  switch (rt.segment) {
    case 'wave': {
      allowSpawn = true
      rt.waveElapsed += delta
      if (rt.waveElapsed >= stage.waveDuration) {
        clearFodder()
        setSegment('warning', {
          title: 'WARNING',
          sub: 'HUGE BATTLESHIP APPROACHING',
          duration: STAGE_TIMING.warningDuration,
        })
      }
      break
    }

    case 'warning': {
      if (rt.timer >= STAGE_TIMING.warningDuration) {
        spawnBoss(stage.boss)
        setSegment('boss_intro', {
          title: stage.boss.name,
          sub: 'BOSS ENCOUNTER',
          duration: STAGE_TIMING.bossIntroDuration,
        })
      }
      break
    }

    case 'boss_intro': {
      updateBoss(delta, true)
      if (rt.timer >= STAGE_TIMING.bossIntroDuration || bossRuntime.intro >= 1) {
        bossRuntime.intro = 1
        setSegment('boss', {
          title: stage.boss.name,
          sub: 'DESTROY THE CORE',
          duration: 2,
        })
      }
      break
    }

    case 'boss': {
      updateBoss(delta, false)
      if (Math.floor(rt.timer * 10) !== Math.floor((rt.timer - delta) * 10)) {
        stageBridge.setBossHp(bossRuntime.hp, bossRuntime.maxHp)
      }

      if (bossRuntime.dying) {
        setSegment('boss_death', {
          title: 'CORE DESTABILIZED',
          sub: stage.boss.name,
          duration: STAGE_TIMING.bossDeathDuration,
        })
        stageBridge.addScore(stage.boss.scoreValue)
        // Physical capsule rewards at boss death
        for (let i = 0; i < 3; i++) {
          capsulePool.spawn(
            bossRuntime.x - 0.5 - i * 0.4,
            bossRuntime.y + (i - 1) * 0.6,
          )
        }
        for (let i = 0; i < 6; i++) {
          explosionPool.spawn(
            bossRuntime.x + (Math.random() - 0.5) * 2,
            bossRuntime.y + (Math.random() - 0.5) * 2,
            1.2 + Math.random(),
          )
        }
      }
      break
    }

    case 'boss_death': {
      updateBoss(delta, false)
      if (Math.random() < 0.35) {
        explosionPool.spawn(
          bossRuntime.x + (Math.random() - 0.5) * 2.5,
          bossRuntime.y + (Math.random() - 0.5) * 2.5,
          0.8 + Math.random() * 0.8,
        )
      }

      if (isBossDefeatedAndDone() || rt.timer >= STAGE_TIMING.bossDeathDuration) {
        finishBossCleanup()
        if (isFinalStage(rt.stageIndex)) {
          setSegment('victory', {
            title: 'MISSION COMPLETE',
            sub: 'ORBITAL THREAT NEUTRALIZED',
            duration: 99,
          })
          stageBridge.setPhaseVictory()
        } else {
          setSegment('clear', {
            title: 'STAGE CLEAR',
            sub: stage.name,
            duration: STAGE_TIMING.clearDuration,
          })
        }
      }
      break
    }

    case 'clear': {
      if (rt.timer >= STAGE_TIMING.clearDuration) {
        rt.stageIndex += 1
        rt.waveElapsed = 0
        const next = getStage(rt.stageIndex)
        setSegment('wave', {
          title: next.name,
          sub: next.codename,
          duration: 3.5,
        })
        // Fresh spawn pressure for the new stage
        stageBridge.onWaveStart()
      }
      break
    }

    case 'victory': {
      break
    }
  }

  return {
    allowSpawn,
    starSpeed: stage.mood.starSpeed,
    moodFog: stage.mood.fog,
    moodHorizon: stage.mood.horizon,
    moodAccent: stage.mood.accent,
  }
}

export function getStageSpawnProfile() {
  const stage = getStage(stageRuntime.stageIndex)
  return {
    intervalScale: stage.spawnIntervalScale,
    pairChanceBonus: stage.pairChanceBonus,
    enemyWeights: stage.enemyWeights,
  }
}
