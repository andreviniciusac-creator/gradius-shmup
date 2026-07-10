import type { BossRuntime } from '@/types/boss'

function createEmptyBoss(): BossRuntime {
  return {
    active: false,
    kind: 'sentinel',
    name: '',
    x: 14,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    phaseT: 0,
    combatPhase: 0,
    hp: 0,
    maxHp: 1,
    radius: 1.2,
    scoreValue: 0,
    hitFlash: 0,
    lastHitProjectileId: -1,
    fireCooldown: 0,
    attackTimer: 0,
    intro: 0,
    dying: false,
    deathTimer: 0,
    homeX: 5,
  }
}

export const bossRuntime: BossRuntime = createEmptyBoss()

export function clearBoss(): void {
  const b = bossRuntime
  b.active = false
  b.dying = false
  b.hp = 0
  b.hitFlash = 0
  b.fireCooldown = 0
  b.attackTimer = 0
  b.intro = 0
  b.deathTimer = 0
  b.combatPhase = 0
}
