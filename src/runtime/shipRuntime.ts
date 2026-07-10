import {
  createWeaponTimers,
  resetWeaponTimers,
  type OptionMuzzle,
  type WeaponTimers,
} from '@/systems/weaponSystem'
import { createShipBody, type ShipBody } from '@/systems/shipPhysics'
import { OptionTrail } from '@/systems/optionTrail'
import { OPTION_CONFIG } from '@/constants/playfield'

/**
 * High-frequency ship snapshot shared between systems without Zustand churn.
 * React HUD should NOT subscribe to this every frame — use store for discrete events.
 */
export interface ShipRuntime {
  body: ShipBody
  trail: OptionTrail
  invulnerableUntil: number
  weaponTimers: WeaponTimers
  /** Live option muzzle positions (updated by PlayerShip each frame). */
  options: OptionMuzzle[]
}

function createOptionSlots(): OptionMuzzle[] {
  return Array.from({ length: OPTION_CONFIG.maxCount }, () => ({
    x: 0,
    y: 0,
    active: false,
  }))
}

function createRuntime(): ShipRuntime {
  const body = createShipBody()
  const trail = new OptionTrail()
  trail.reset(body.x, body.y)
  return {
    body,
    trail,
    invulnerableUntil: 0,
    weaponTimers: createWeaponTimers(),
    options: createOptionSlots(),
  }
}

export const shipRuntime: ShipRuntime = createRuntime()

export function resetShipRuntime(): void {
  const body = createShipBody()
  shipRuntime.body.x = body.x
  shipRuntime.body.y = body.y
  shipRuntime.body.z = body.z
  shipRuntime.body.vx = body.vx
  shipRuntime.body.vy = body.vy
  shipRuntime.body.roll = body.roll
  shipRuntime.body.yaw = body.yaw
  shipRuntime.body.thrust = body.thrust
  shipRuntime.trail.reset(body.x, body.y)
  shipRuntime.invulnerableUntil = 0
  resetWeaponTimers(shipRuntime.weaponTimers)
  for (const opt of shipRuntime.options) {
    opt.active = false
    opt.x = body.x
    opt.y = body.y
  }
}
