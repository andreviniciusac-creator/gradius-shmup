import { PROJECTILE_POOL_SIZE, WEAPON } from '@/constants/weapons'
import type {
  FireRequest,
  Projectile,
  ProjectileKind,
  ProjectileOwner,
} from '@/types/projectile'

let nextProjectileId = 1

function createEmptyProjectile(poolIndex: number): Projectile {
  return {
    active: false,
    id: 0,
    poolIndex,
    kind: 'bullet',
    owner: 'player',
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    damage: 0,
    life: 0,
    radius: 0.1,
    pierce: false,
    length: 0.5,
    intensity: 1,
  }
}

/**
 * Fixed-capacity object pool — zero allocation in the hot path after boot.
 */
export class ProjectilePool {
  readonly projectiles: Projectile[]
  private readonly free: number[] = []

  constructor(size = PROJECTILE_POOL_SIZE) {
    this.projectiles = Array.from({ length: size }, (_, i) =>
      createEmptyProjectile(i),
    )
    for (let i = size - 1; i >= 0; i--) {
      this.free.push(i)
    }
  }

  get activeCount(): number {
    return this.projectiles.length - this.free.length
  }

  spawn(request: FireRequest): Projectile | null {
    const index = this.free.pop()
    if (index === undefined) return null

    const p = this.projectiles[index]
    p.active = true
    p.id = nextProjectileId++
    p.kind = request.kind
    p.owner = request.owner
    p.x = request.x
    p.y = request.y
    p.z = request.owner === 'enemy' ? 0.1 : 0.08
    p.vx = request.vx
    p.vy = request.vy
    p.angle = Math.atan2(request.vy, request.vx)
    p.damage = request.damage
    p.life = request.life
    p.radius = request.radius
    p.pierce = request.pierce
    p.length = request.length
    p.intensity = request.intensity ?? 1
    return p
  }

  release(p: Projectile): void {
    if (!p.active) return
    p.active = false
    this.free.push(p.poolIndex)
  }

  clear(): void {
    this.free.length = 0
    for (let i = 0; i < this.projectiles.length; i++) {
      this.projectiles[i].active = false
      this.free.push(i)
    }
  }

  /** Drop only shots from a given owner (e.g. before boss intro). */
  clearOwner(owner: ProjectileOwner): void {
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i]
      if (p.active && p.owner === owner) {
        this.release(p)
      }
    }
  }

  update(delta: number): void {
    const dt = Math.min(delta, 0.05)
    const margin = WEAPON.despawnMargin
    const minX = -14
    const maxX = 16
    const minY = -8
    const maxY = 8

    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i]
      if (!p.active) continue

      if (p.kind === 'missile' && p.owner === 'player') {
        if (p.vy < 0) {
          p.vy += WEAPON.missile.levelOutRate * dt
          if (p.vy > 0) p.vy = 0
        } else if (p.vy > 0) {
          p.vy -= WEAPON.missile.levelOutRate * dt
          if (p.vy < 0) p.vy = 0
        }
      }

      p.x += p.vx * dt
      p.y += p.vy * dt
      p.angle = Math.atan2(p.vy, p.vx || 0.0001)
      p.life -= dt

      const fadeStart = 0.2
      if (p.life < fadeStart) {
        p.intensity = Math.max(0, p.life / fadeStart)
      }

      if (
        p.life <= 0 ||
        p.x > maxX + margin ||
        p.x < minX - margin ||
        p.y > maxY + margin ||
        p.y < minY - margin
      ) {
        this.release(p)
      }
    }
  }

  forEachActive(kind: ProjectileKind | null, fn: (p: Projectile, index: number) => void): void {
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i]
      if (!p.active) continue
      if (kind !== null && p.kind !== kind) continue
      fn(p, i)
    }
  }
}

export const projectilePool = new ProjectilePool()
