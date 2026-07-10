const EXPLOSION_POOL_SIZE = 32

export interface Explosion {
  active: boolean
  x: number
  y: number
  life: number
  maxLife: number
  scale: number
}

function createEmpty(): Explosion {
  return {
    active: false,
    x: 0,
    y: 0,
    life: 0,
    maxLife: 0.35,
    scale: 1,
  }
}

export class ExplosionPool {
  readonly items: Explosion[]
  private readonly free: number[] = []

  constructor(size = EXPLOSION_POOL_SIZE) {
    this.items = Array.from({ length: size }, () => createEmpty())
    for (let i = size - 1; i >= 0; i--) this.free.push(i)
  }

  spawn(x: number, y: number, scale = 1): void {
    const index = this.free.pop()
    if (index === undefined) return
    const e = this.items[index]
    e.active = true
    e.x = x
    e.y = y
    e.maxLife = 0.28 + Math.random() * 0.12
    e.life = e.maxLife
    e.scale = scale
  }

  update(delta: number): void {
    for (let i = 0; i < this.items.length; i++) {
      const e = this.items[i]
      if (!e.active) continue
      e.life -= delta
      if (e.life <= 0) {
        e.active = false
        this.free.push(i)
      }
    }
  }

  clear(): void {
    this.free.length = 0
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = false
      this.free.push(i)
    }
  }
}

export const explosionPool = new ExplosionPool()
