import { resetSpawnerProgress } from '@/systems/combatWorld'
import { bindStageBridge } from '@/systems/stageBridge'
import { useGameStore } from '@/store/useGameStore'

/**
 * Wires pure game systems → Zustand at app boot.
 * Keeps stage FSM free of store imports (no circular dependency).
 */
export function bindGameSystems(): void {
  bindStageBridge({
    setBanner: (text, sub, visible) => {
      useGameStore.getState().setBanner(text, sub, visible)
    },
    setStageMeta: (meta) => {
      useGameStore.getState().setStageMeta(meta)
    },
    setBossHp: (hp, maxHp) => {
      useGameStore.getState().setBossHp(hp, maxHp)
    },
    addScore: (amount) => {
      useGameStore.getState().addScore(amount)
    },
    capsulesCollected: () => {
      useGameStore.getState().capsulesCollected()
    },
    setPhaseVictory: () => {
      useGameStore.getState().setPhase('victory')
    },
    onWaveStart: () => {
      resetSpawnerProgress()
    },
  })
}
