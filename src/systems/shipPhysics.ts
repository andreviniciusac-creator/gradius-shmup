import { PLAYFIELD, SHIP_PHYSICS } from '@/constants/playfield'
import { getMoveVector } from '@/input/gameInput'

export interface ShipBody {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  /** Visual bank (roll) around Z. */
  roll: number
  /** Visual yaw around Y. */
  yaw: number
  /** 0..1 thrust intensity for engine VFX. */
  thrust: number
}

export function createShipBody(
  x = PLAYFIELD.spawnX,
  y = PLAYFIELD.spawnY,
): ShipBody {
  return {
    x,
    y,
    z: 0,
    vx: 0,
    vy: 0,
    roll: 0,
    yaw: 0,
    thrust: 0,
  }
}

export function getMaxSpeed(speedLevel: number): number {
  const level = Math.max(0, Math.min(5, speedLevel))
  return SHIP_PHYSICS.baseSpeed + level * SHIP_PHYSICS.speedPerLevel
}

/**
 * Integrates player craft for one frame.
 * Pure-ish mutation of `body` for zero GC in the hot path.
 */
export function integrateShip(
  body: ShipBody,
  delta: number,
  speedLevel: number,
  canMove: boolean,
): void {
  const dt = Math.min(delta, 0.05) // clamp long frames (tab blur)

  const move = canMove ? getMoveVector() : { x: 0, y: 0 }
  const maxSpeed = getMaxSpeed(speedLevel)

  const targetVx = move.x * maxSpeed
  const targetVy = move.y * maxSpeed
  const hasInput = move.x !== 0 || move.y !== 0

  const rate = hasInput ? SHIP_PHYSICS.acceleration : SHIP_PHYSICS.drag
  const blend = 1 - Math.exp(-rate * dt)

  body.vx += (targetVx - body.vx) * blend
  body.vy += (targetVy - body.vy) * blend

  // Snap residual drift to zero so the ship doesn't crawl forever
  if (!hasInput) {
    if (Math.abs(body.vx) < 0.02) body.vx = 0
    if (Math.abs(body.vy) < 0.02) body.vy = 0
  }

  body.x += body.vx * dt
  body.y += body.vy * dt

  clampShipToPlayfield(body)

  // Visual attitude
  const speedRatio = maxSpeed > 0 ? Math.abs(body.vy) / maxSpeed : 0
  const targetRoll = -Math.sign(body.vy || 1) * SHIP_PHYSICS.bankAngle * speedRatio
  const yawRatio = maxSpeed > 0 ? body.vx / maxSpeed : 0
  const targetYaw = yawRatio * SHIP_PHYSICS.yawAngle

  const visualBlend = 1 - Math.exp(-14 * dt)
  body.roll += (targetRoll - body.roll) * visualBlend
  body.yaw += (targetYaw - body.yaw) * visualBlend

  const thrustMag =
    Math.min(1, Math.hypot(body.vx, body.vy) / Math.max(maxSpeed, 0.001))
  body.thrust += (thrustMag - body.thrust) * (1 - Math.exp(-10 * dt))
}

export function clampShipToPlayfield(body: ShipBody): void {
  const r = PLAYFIELD.shipRadius
  const minX = PLAYFIELD.minX + r
  const maxX = PLAYFIELD.maxX - r
  const minY = PLAYFIELD.minY + r
  const maxY = PLAYFIELD.maxY - r

  if (body.x < minX) {
    body.x = minX
    body.vx = Math.max(0, body.vx)
  } else if (body.x > maxX) {
    body.x = maxX
    body.vx = Math.min(0, body.vx)
  }

  if (body.y < minY) {
    body.y = minY
    body.vy = Math.max(0, body.vy)
  } else if (body.y > maxY) {
    body.y = maxY
    body.vy = Math.min(0, body.vy)
  }
}

export function resetShipBody(body: ShipBody): void {
  body.x = PLAYFIELD.spawnX
  body.y = PLAYFIELD.spawnY
  body.z = 0
  body.vx = 0
  body.vy = 0
  body.roll = 0
  body.yaw = 0
  body.thrust = 0
}
