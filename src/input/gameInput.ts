/**
 * Mutable input snapshot for the fixed/variable game loop.
 * Updated by DOM keyboard listeners; read every frame from R3F `useFrame`.
 * Keeping this outside React avoids re-renders on every key event.
 */

export interface GameInputState {
  up: boolean
  down: boolean
  left: boolean
  right: boolean
  /** Weapon fire (wired for step 3 — projectiles). */
  fire: boolean
  /** Activate highlighted power-up (edge-triggered by store API). */
  power: boolean
  /** Debug / design: simulate capsule pickup. */
  capsule: boolean
}

export const gameInput: GameInputState = {
  up: false,
  down: false,
  left: false,
  right: false,
  fire: false,
  power: false,
  capsule: false,
}

/** Keys that count as movement / fire holds. */
const KEY_MAP: Record<string, keyof GameInputState> = {
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
  z: 'fire',
  ' ': 'fire',
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.isContentEditable
  )
}

export function setInputKey(codeOrKey: string, pressed: boolean): void {
  const key = codeOrKey.toLowerCase()
  const axis = KEY_MAP[key]
  if (axis) {
    gameInput[axis] = pressed
  }
}

export function resetGameInput(): void {
  gameInput.up = false
  gameInput.down = false
  gameInput.left = false
  gameInput.right = false
  gameInput.fire = false
  gameInput.power = false
  gameInput.capsule = false
}

/** Normalized move vector from current holds (−1..1). */
export function getMoveVector(): { x: number; y: number } {
  let x = 0
  let y = 0
  if (gameInput.left) x -= 1
  if (gameInput.right) x += 1
  if (gameInput.down) y -= 1
  if (gameInput.up) y += 1

  // Diagonal normalization so WASD diagonals aren't faster
  if (x !== 0 && y !== 0) {
    const inv = 1 / Math.SQRT2
    x *= inv
    y *= inv
  }

  return { x, y }
}
