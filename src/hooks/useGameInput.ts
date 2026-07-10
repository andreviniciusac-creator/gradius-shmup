import { useEffect } from 'react'

import {
  isTypingTarget,
  resetGameInput,
  setInputKey,
} from '@/input/gameInput'
import { skipWaveToBoss } from '@/systems/stageSystem'
import { useGameStore } from '@/store/useGameStore'

/**
 * Single keyboard bridge for movement, fire holds, power bar, and capsules.
 *
 * | Key              | Action              |
 * |------------------|---------------------|
 * | WASD / Arrows    | Move ship           |
 * | Z / Space        | Fire (hold)         |
 * | Enter / Shift    | Activate power-up   |
 * | C                | Simulate capsule    |
 * | F9               | Skip wave → boss    |
 * | P / Escape       | Pause toggle        |
 */
export function useGameInput() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return

      const key = event.key.toLowerCase()
      const { phase, setPhase, capsulesCollected, activatePowerUp, resetSession } =
        useGameStore.getState()

      // Restart from game over or victory
      if (
        key === 'r' &&
        !event.repeat &&
        (phase === 'gameover' || phase === 'victory')
      ) {
        event.preventDefault()
        resetSession()
        return
      }

      // Pause always available while alive
      if (key === 'p' || key === 'escape') {
        if (event.repeat) return
        event.preventDefault()
        if (phase === 'playing') setPhase('paused')
        else if (phase === 'paused') setPhase('playing')
        return
      }

      // F9 — skip remaining wave and start boss warning (playtest)
      if ((key === 'f9' || event.code === 'F9') && !event.repeat) {
        if (phase === 'playing') {
          event.preventDefault()
          skipWaveToBoss()
        }
        return
      }

      // Movement + fire (repeat ok — state is boolean holds)
      setInputKey(key, true)

      if (phase !== 'playing') return

      if (key === 'c' && !event.repeat) {
        event.preventDefault()
        capsulesCollected()
        return
      }

      // Activate power — keep Space free for fire
      if ((key === 'enter' || key === 'shift') && !event.repeat) {
        event.preventDefault()
        activatePowerUp()
      }

      // Prevent page scroll on arrows / space while playing
      if (
        key === ' ' ||
        key === 'arrowup' ||
        key === 'arrowdown' ||
        key === 'arrowleft' ||
        key === 'arrowright'
      ) {
        event.preventDefault()
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return
      setInputKey(event.key.toLowerCase(), false)
    }

    const onBlur = () => {
      resetGameInput()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      resetGameInput()
    }
  }, [])
}
