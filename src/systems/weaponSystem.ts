import { WEAPON } from '@/constants/weapons'
import { gameInput } from '@/input/gameInput'
import { projectilePool } from '@/systems/projectilePool'
import type { PowerUpLevels } from '@/types/powerUp'
import type { FireRequest, ProjectileKind } from '@/types/projectile'

export interface WeaponTimers {
  primary: number
  option: number
  missile: number
}

export interface OptionMuzzle {
  x: number
  y: number
  active: boolean
}

export function createWeaponTimers(): WeaponTimers {
  return { primary: 0, option: 0, missile: 0 }
}

export function resetWeaponTimers(timers: WeaponTimers): void {
  timers.primary = 0
  timers.option = 0
  timers.missile = 0
}

function spawn(request: FireRequest): void {
  projectilePool.spawn(request)
}

function primaryKind(levels: PowerUpLevels): ProjectileKind {
  // Classic Gradius: Laser replaces standard / double as primary stream
  if (levels.laser > 0) return 'laser'
  return 'bullet'
}

function firePrimaryBolt(
  kind: ProjectileKind,
  x: number,
  y: number,
  angle: number,
): void {
  const stats = kind === 'laser' ? WEAPON.laser : WEAPON.bullet
  const speed = stats.speed
  spawn({
    kind,
    owner: 'player',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    damage: stats.damage,
    life: stats.life,
    radius: stats.radius,
    pierce: kind === 'laser' ? WEAPON.laser.pierce : false,
    length: stats.length,
  })
}

function fireDoubleCompanion(x: number, y: number): void {
  const { speed, damage, life, radius, length, angle } = WEAPON.double
  spawn({
    kind: 'bullet',
    owner: 'player',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    damage,
    life,
    radius,
    pierce: false,
    length,
  })
}

function fireMissile(x: number, y: number, diveSign: 1 | -1): void {
  const m = WEAPON.missile
  spawn({
    kind: 'missile',
    owner: 'player',
    x,
    y: y + diveSign * 0.15,
    vx: m.speedX,
    vy: diveSign * m.diveSpeed,
    damage: m.damage,
    life: m.life,
    radius: m.radius,
    pierce: false,
    length: m.length,
  })
}

/**
 * Tick weapon cooldowns and spawn shots from ship + options while fire is held.
 */
export function updateWeapons(
  delta: number,
  timers: WeaponTimers,
  levels: PowerUpLevels,
  shipX: number,
  shipY: number,
  options: readonly OptionMuzzle[],
  canFire: boolean,
): void {
  timers.primary = Math.max(0, timers.primary - delta)
  timers.option = Math.max(0, timers.option - delta)
  timers.missile = Math.max(0, timers.missile - delta)

  if (!canFire || !gameInput.fire) return

  const kind = primaryKind(levels)
  const muzzleX = shipX + WEAPON.muzzleOffsetX
  const muzzleY = shipY

  // ── Ship primary ──────────────────────────────────────────────
  if (timers.primary <= 0) {
    firePrimaryBolt(kind, muzzleX, muzzleY, 0)

    // Double: forward already fired; add upper diagonal (laser replaces this)
    if (levels.laser === 0 && levels.double > 0) {
      fireDoubleCompanion(muzzleX, muzzleY + 0.08)
    }

    timers.primary = WEAPON.primaryCooldown
  }

  // ── Options copy primary pattern ──────────────────────────────
  if (timers.option <= 0) {
    let anyOption = false
    for (let i = 0; i < options.length; i++) {
      const opt = options[i]
      if (!opt.active) continue
      anyOption = true
      const ox = opt.x + WEAPON.optionMuzzleOffsetX
      const oy = opt.y
      firePrimaryBolt(kind, ox, oy, 0)
      if (levels.laser === 0 && levels.double > 0) {
        fireDoubleCompanion(ox, oy + 0.05)
      }
    }
    if (anyOption) {
      timers.option = WEAPON.optionCooldown
    }
  }

  // ── Missiles (additive, independent stream) ───────────────────
  if (levels.missile > 0 && timers.missile <= 0) {
    fireMissile(muzzleX - 0.1, muzzleY, -1)
    if (levels.missile >= 2) {
      fireMissile(muzzleX - 0.1, muzzleY, 1)
    }
    timers.missile = WEAPON.missileCooldown
  }
}
