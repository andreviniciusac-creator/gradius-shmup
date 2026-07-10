import { CAPSULE_CONFIG, PLAYFIELD } from '@/constants/playfield'

export interface PowerCapsule {
  active: boolean
  poolIndex: number
  x: number
  y: number
  z: number
  phase: number
  life: number
}

function createEmpty(poolIndex: number): PowerCapsule {
  return {
    active: false,
    poolIndex,
    x: 0,
    y: 0,
    z: 0.15,
    phase: 0,
    life: 0,
  }
}

export class CapsulePool {
  readonly items: PowerCapsule[]
  private readonly free: number[] = []

  constructor(size = CAPSULE_CONFIG.poolSize) {
    this.items = Array.from({ length: size }, (_, i) => createEmpty(i))
    for (let i = size - 1; i >= 0; i--) this.free.push(i)
  }

  spawn(x: number, y: number): PowerCapsule | null {
    const index = this.free.pop()
    if (index === undefined) return null
    const c = this.items[index]
    c.active = true
    c.x = x
    c.y = y
    c.z = 0.15
    c.phase = Math.random() * Math.PI * 2
    c.life = CAPSULE_CONFIG.life
    return c
  }

  release(c: PowerCapsule): void {
    if (!c.active) return
    c.active = false
    this.free.push(c.poolIndex)
  }

  clear(): void {
    this.free.length = 0
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = false
      this.free.push(i)
    }
  }

  update(delta: number): void {
    const dt = Math.min(delta, 0.05)
    for (let i = 0; i < this.items.length; i++) {
      const c = this.items[i]
      if (!c.active) continue

      c.phase += dt * CAPSULE_CONFIG.bobSpeed
      c.x -= CAPSULE_CONFIG.driftSpeed * dt
      c.y += Math.sin(c.phase) * CAPSULE_CONFIG.bobAmp * dt * 4
      c.life -= dt

      // Soft clamp vertical so they stay on-screen
      if (c.y > PLAYFIELD.maxY - 0.4) c.y = PLAYFIELD.maxY - 0.4
      if (c.y < PLAYFIELD.minY + 0.4) c.y = PLAYFIELD.minY + 0.4

      if (c.life <= 0 || c.x < PLAYFIELD.minX - 2) {
        this.release(c)
      }
    }
  }

  forEachActive(fn: (c: PowerCapsule) => void): void {
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].active) fn(this.items[i])
    }
  }
}

export const capsulePool = new CapsulePool()
