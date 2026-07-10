import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

import {
  EMPTY_POWER_UP_LEVELS,
  POWER_UP_SLOT_COUNT,
  getPowerUpByIndex,
  isPowerUpIndex,
} from '@/constants/powerUps'
import { STAGES } from '@/constants/stages'
import { resetShipRuntime } from '@/runtime/shipRuntime'
import { resetCombatWorld } from '@/systems/combatWorld'
import type { StageMetaPayload } from '@/systems/stageBridge'
import type { StageSegment } from '@/types/boss'
import type {
  ActivePowerUpState,
  PowerUpId,
  PowerUpLevels,
  PowerUpSelection,
} from '@/types/powerUp'

export type GamePhase = 'boot' | 'playing' | 'paused' | 'gameover' | 'victory'
export type { StageMetaPayload }

export interface ActivationResult {
  success: boolean
  powerUpId: PowerUpId | null
  previousLevel: number
  newLevel: number
  reason?: 'idle' | 'maxed'
}

export interface StageMoodPayload {
  fog: string
  horizon: string
  accent: string
  starSpeed: number
}

export interface GameStoreState {
  phase: GamePhase
  score: number
  lives: number

  // ── Stage / boss HUD ───────────────────────────────────────────
  stage: number
  stageName: string
  stageCodename: string
  segment: StageSegment
  bossName: string | null
  bossHp: number
  bossMaxHp: number
  bannerText: string
  bannerSub: string
  bannerVisible: boolean
  moodFog: string
  moodHorizon: string
  moodAccent: string
  starSpeed: number

  currentPowerUpIndex: PowerUpSelection
  powerUpLevels: PowerUpLevels
  lastActivated: PowerUpId | null
  lastActivatedAt: number

  capsulesCollected: () => void
  activatePowerUp: () => ActivationResult

  setPhase: (phase: GamePhase) => void
  addScore: (amount: number) => void
  consumeShieldHit: () => boolean
  loseLife: () => void
  setStageMeta: (meta: StageMetaPayload) => void
  setBossHp: (hp: number, maxHp: number) => void
  setStageMood: (mood: StageMoodPayload) => void
  setBanner: (text: string, sub: string, visible: boolean) => void
  resetPowerSystem: () => void
  resetSession: () => void
}

function createInitialActiveState(): ActivePowerUpState {
  return {
    levels: { ...EMPTY_POWER_UP_LEVELS },
    lastActivated: null,
    lastActivatedAt: 0,
  }
}

const initialStage = STAGES[0]

export const useGameStore = create<GameStoreState>()(
  subscribeWithSelector((set, get) => {
    const initialActive = createInitialActiveState()

    return {
      phase: 'playing',
      score: 0,
      lives: 3,

      stage: initialStage.id,
      stageName: initialStage.name,
      stageCodename: initialStage.codename,
      segment: 'wave',
      bossName: null,
      bossHp: 0,
      bossMaxHp: 0,
      bannerText: initialStage.name,
      bannerSub: initialStage.codename,
      bannerVisible: true,
      moodFog: initialStage.mood.fog,
      moodHorizon: initialStage.mood.horizon,
      moodAccent: initialStage.mood.accent,
      starSpeed: initialStage.mood.starSpeed,

      currentPowerUpIndex: -1,
      powerUpLevels: initialActive.levels,
      lastActivated: initialActive.lastActivated,
      lastActivatedAt: initialActive.lastActivatedAt,

      capsulesCollected: () => {
        set((state) => {
          const next =
            state.currentPowerUpIndex === -1
              ? 0
              : (state.currentPowerUpIndex + 1) % POWER_UP_SLOT_COUNT

          return {
            currentPowerUpIndex: next as PowerUpSelection,
          }
        })
      },

      activatePowerUp: (): ActivationResult => {
        const { currentPowerUpIndex, powerUpLevels } = get()

        if (currentPowerUpIndex === -1 || !isPowerUpIndex(currentPowerUpIndex)) {
          return {
            success: false,
            powerUpId: null,
            previousLevel: 0,
            newLevel: 0,
            reason: 'idle',
          }
        }

        const definition = getPowerUpByIndex(currentPowerUpIndex)
        const previousLevel = powerUpLevels[definition.id]
        const atMax = previousLevel >= definition.maxLevel
        const newLevel = atMax ? previousLevel : previousLevel + 1

        const nextLevels: PowerUpLevels = {
          ...powerUpLevels,
          [definition.id]: newLevel,
        }
        if (!atMax && definition.id === 'laser') {
          nextLevels.double = 0
        } else if (!atMax && definition.id === 'double') {
          nextLevels.laser = 0
        }

        set({
          currentPowerUpIndex: -1,
          powerUpLevels: nextLevels,
          lastActivated: definition.id,
          lastActivatedAt: performance.now(),
        })

        return {
          success: !atMax,
          powerUpId: definition.id,
          previousLevel,
          newLevel,
          reason: atMax ? 'maxed' : undefined,
        }
      },

      setPhase: (phase) => set({ phase }),

      addScore: (amount) =>
        set((state) => ({ score: Math.max(0, state.score + amount) })),

      consumeShieldHit: () => {
        const { powerUpLevels } = get()
        if (powerUpLevels.shield <= 0) return false
        set({
          powerUpLevels: {
            ...powerUpLevels,
            shield: powerUpLevels.shield - 1,
          },
        })
        return true
      },

      loseLife: () => {
        const { lives, powerUpLevels } = get()
        const nextLives = lives - 1
        if (nextLives <= 0) {
          set({
            lives: 0,
            phase: 'gameover',
            currentPowerUpIndex: -1,
          })
          return
        }

        set({
          lives: nextLives,
          currentPowerUpIndex: -1,
          powerUpLevels: {
            ...powerUpLevels,
            speed: Math.max(0, powerUpLevels.speed - 1),
            option: Math.max(0, powerUpLevels.option - 1),
            missile: Math.max(0, powerUpLevels.missile - 1),
            shield: 0,
          },
        })
      },

      setStageMeta: (meta) =>
        set({
          stage: meta.stage,
          stageName: meta.stageName,
          stageCodename: meta.stageCodename,
          segment: meta.segment,
          bossName: meta.bossName,
          bossHp: meta.bossHp,
          bossMaxHp: meta.bossMaxHp,
        }),

      setBossHp: (hp, maxHp) => set({ bossHp: hp, bossMaxHp: maxHp }),

      setStageMood: (mood) =>
        set({
          moodFog: mood.fog,
          moodHorizon: mood.horizon,
          moodAccent: mood.accent,
          starSpeed: mood.starSpeed,
        }),

      setBanner: (text, sub, visible) =>
        set({
          bannerText: text,
          bannerSub: sub,
          bannerVisible: visible,
        }),

      resetPowerSystem: () => {
        const active = createInitialActiveState()
        set({
          currentPowerUpIndex: -1,
          powerUpLevels: active.levels,
          lastActivated: active.lastActivated,
          lastActivatedAt: active.lastActivatedAt,
        })
      },

      resetSession: () => {
        const active = createInitialActiveState()
        resetShipRuntime()
        resetCombatWorld()
        set({
          phase: 'playing',
          score: 0,
          lives: 3,
          stage: initialStage.id,
          stageName: initialStage.name,
          stageCodename: initialStage.codename,
          segment: 'wave',
          bossName: null,
          bossHp: 0,
          bossMaxHp: 0,
          bannerText: initialStage.name,
          bannerSub: initialStage.codename,
          bannerVisible: true,
          moodFog: initialStage.mood.fog,
          moodHorizon: initialStage.mood.horizon,
          moodAccent: initialStage.mood.accent,
          starSpeed: initialStage.mood.starSpeed,
          currentPowerUpIndex: -1,
          powerUpLevels: active.levels,
          lastActivated: active.lastActivated,
          lastActivatedAt: active.lastActivatedAt,
        })
      },
    }
  }),
)

export const selectPowerUpIndex = (s: GameStoreState) => s.currentPowerUpIndex
export const selectPowerUpLevels = (s: GameStoreState) => s.powerUpLevels
export const selectPhase = (s: GameStoreState) => s.phase
