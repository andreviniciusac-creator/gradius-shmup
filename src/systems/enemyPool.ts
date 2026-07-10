import { ENEMY_DEFS, ENEMY_POOL_SIZE } from '@/constants/enemies'
import type { Enemy, EnemyKind, EnemySpawnRequest } from '@/types/enemy'

function createEmptyEnemy(poolIndex: number): Enemy {
  return {
    active: false,
    poolIndex,
    kind: 'grunt',
    pattern: 'straight',
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    phase: 0,
    baseY: 0,
    hp: 1,
    maxHp: 1,
    radius: 0.4,
    scoreValue: 100,
    fireInterval: 0,
    fireCooldown: 0,
    hitFlash: 0,
    lastHitProjectileId: -1,
    angle: Math.PI,
  }
}

export class EnemyPool {
  readonly enemies: Enemy[]
  private readonly free: number[] = []

  constructor(size = ENEMY_POOL_SIZE) {
    this.enemies = Array.from({ length: size }, (_, i) => createEmptyEnemy(i))
    for (let i = size - 1; i >= 0; i--) this.free.push(i)
  }

  get activeCount(): number {
    return this.enemies.length - this.free.length
  }

  spawn(request: EnemySpawnRequest): Enemy | null {
    const index = this.free.pop()
    if (index === undefined) return null

    const def = ENEMY_DEFS[request.kind]
    const e = this.enemies[index]
    e.active = true
    e.kind = def.kind
    e.pattern = def.pattern
    e.x = request.x
    e.y = request.y
    e.z = 0
    e.vx = -def.speed
    e.vy = 0
    e.phase = Math.random() * Math.PI * 2
    e.baseY = request.y
    e.hp = def.hp
    e.maxHp = def.hp
    e.radius = def.radius
    e.scoreValue = def.scoreValue
    e.fireInterval = def.fireInterval
    e.fireCooldown = def.fireInterval * (0.4 + Math.random() * 0.6)
    e.hitFlash = 0
    e.lastHitProjectileId = -1
    e.angle = Math.PI
    return e
  }

  release(e: Enemy): void {
    if (!e.active) return
    e.active = false
    this.free.push(e.poolIndex)
  }

  clear(): void {
    this.free.length = 0
    for (let i = 0; i < this.enemies.length; i++) {
      this.enemies[i].active = false
      this.free.push(i)
    }
  }

  update(delta: number): void {
    const dt = Math.min(delta, 0.05)

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]
      if (!e.active) continue

      e.phase += dt
      e.hitFlash = Math.max(0, e.hitFlash - dt)
      e.fireCooldown = Math.max(0, e.fireCooldown - dt)

      if (e.pattern === 'sine') {
        e.vy = Math.cos(e.phase * 2.8) * 3.2
        e.y = e.baseY + Math.sin(e.phase * 2.8) * 1.35
        e.x += e.vx * dt
      } else if (e.pattern === 'dive') {
        e.vy = Math.sin(e.phase * 1.5) * 2.5
        e.x += e.vx * dt
        e.y += e.vy * dt
      } else {
        e.x += e.vx * dt
        e.y += e.vy * dt
      }

      e.angle = Math.atan2(e.vy, e.vx)

      // Despawn off left edge
      if (e.x < -14 || e.y < -9 || e.y > 9) {
        this.release(e)
      }
    }
  }

  forEachActive(fn: (e: Enemy, index: number) => void): void {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]
      if (e.active) fn(e, i)
    }
  }
}

export const enemyPool = new EnemyPool()

export function damageEnemy(
  e: Enemy,
  amount: number,
  projectileId: number,
): 'ignored' | 'hit' | 'killed' {
  if (!e.active) return 'ignored'
  if (e.lastHitProjectileId === projectileId) return 'ignored'

  e.lastHitProjectileId = projectileId
  e.hp -= amount
  e.hitFlash = 0.12

  if (e.hp <= 0) {
    enemyPool.release(e)
    return 'killed'
  }
  return 'hit'
}

export type { EnemyKind }
