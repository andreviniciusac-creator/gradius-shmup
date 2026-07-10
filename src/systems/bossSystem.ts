import { STAGE_TIMING } from '@/constants/stages'
import type { StageBossConfig } from '@/constants/stages'
import { shipRuntime } from '@/runtime/shipRuntime'
import { bossRuntime, clearBoss } from '@/runtime/bossRuntime'
import { projectilePool } from '@/systems/projectilePool'
import type { BossAttack, BossKind } from '@/types/boss'

export function spawnBoss(config: StageBossConfig): void {
  const b = bossRuntime
  b.active = true
  b.dying = false
  b.kind = config.kind
  b.name = config.name
  b.maxHp = config.maxHp
  b.hp = config.maxHp
  b.radius = config.radius
  b.scoreValue = config.scoreValue
  b.homeX = config.homeX
  b.x = 14
  b.y = 0
  b.z = 0
  b.vx = 0
  b.vy = 0
  b.phaseT = 0
  b.combatPhase = 0
  b.hitFlash = 0
  b.lastHitProjectileId = -1
  b.fireCooldown = 1.2
  b.attackTimer = 0
  b.intro = 0
  b.deathTimer = 0
}

export function damageBoss(
  amount: number,
  projectileId: number,
): 'ignored' | 'hit' | 'killed' {
  const b = bossRuntime
  if (!b.active || b.dying) return 'ignored'
  if (b.intro < 1) return 'ignored'
  if (b.lastHitProjectileId === projectileId) return 'ignored'

  b.lastHitProjectileId = projectileId
  b.hp = Math.max(0, b.hp - amount)
  b.hitFlash = 0.1

  const ratio = b.hp / b.maxHp
  if (ratio <= 0.33) b.combatPhase = 2
  else if (ratio <= 0.66) b.combatPhase = 1
  else b.combatPhase = 0

  if (b.hp <= 0) {
    b.dying = true
    b.deathTimer = STAGE_TIMING.bossDeathDuration
    b.fireCooldown = 999
    return 'killed'
  }
  return 'hit'
}

function spawnEnemyBolt(
  x: number,
  y: number,
  angle: number,
  speed: number,
  life = 2.8,
): void {
  projectilePool.spawn({
    kind: 'bullet',
    owner: 'enemy',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    damage: 1,
    life,
    radius: 0.16,
    pierce: false,
    length: 0.45,
    intensity: 1,
  })
}

function fireAttack(attack: BossAttack, intensity: number): void {
  const b = bossRuntime
  const originX = b.x - b.radius * 0.55
  const originY = b.y
  const ship = shipRuntime.body
  const aimed = Math.atan2(ship.y - originY, ship.x - originX)

  switch (attack) {
    case 'stream': {
      spawnEnemyBolt(originX, originY, Math.PI, 12 + intensity * 2)
      break
    }
    case 'fan': {
      const count = 5 + intensity * 2
      const spread = 0.55 + intensity * 0.12
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1)
        const a = Math.PI - spread / 2 + spread * t
        spawnEnemyBolt(originX, originY, a, 10 + intensity)
      }
      break
    }
    case 'spiral': {
      const arms = 3 + intensity
      for (let i = 0; i < arms; i++) {
        const a = b.phaseT * 2.4 + (i / arms) * Math.PI * 2
        spawnEnemyBolt(originX, originY, a, 8 + intensity)
      }
      break
    }
    case 'aimed': {
      spawnEnemyBolt(originX, originY, aimed, 13 + intensity * 1.5)
      spawnEnemyBolt(originX, originY + 0.25, aimed + 0.12, 12)
      spawnEnemyBolt(originX, originY - 0.25, aimed - 0.12, 12)
      break
    }
    case 'ring': {
      const n = 10 + intensity * 2
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + b.phaseT
        spawnEnemyBolt(b.x, b.y, a, 7 + intensity * 0.5, 2.2)
      }
      break
    }
  }
}

function pickAttack(kind: BossKind, combatPhase: 0 | 1 | 2): BossAttack {
  if (kind === 'sentinel') {
    return combatPhase === 0 ? 'stream' : combatPhase === 1 ? 'fan' : 'aimed'
  }
  if (kind === 'magma') {
    return combatPhase === 0 ? 'fan' : combatPhase === 1 ? 'stream' : 'ring'
  }
  if (kind === 'viper') {
    return combatPhase === 0 ? 'aimed' : combatPhase === 1 ? 'stream' : 'spiral'
  }
  return combatPhase === 0 ? 'fan' : combatPhase === 1 ? 'spiral' : 'ring'
}

export function updateBoss(delta: number, inIntro: boolean): void {
  const b = bossRuntime
  if (!b.active) return

  const dt = Math.min(delta, 0.05)
  b.phaseT += dt
  b.hitFlash = Math.max(0, b.hitFlash - dt)

  if (b.dying) {
    b.deathTimer -= dt
    b.x += Math.sin(b.phaseT * 40) * 0.04
    b.y += Math.cos(b.phaseT * 33) * 0.03
    return
  }

  if (inIntro || b.intro < 1) {
    b.intro = Math.min(1, b.intro + dt / STAGE_TIMING.bossIntroDuration)
    b.x = 14 + (b.homeX - 14) * easeOutCubic(b.intro)
    b.y = Math.sin(b.phaseT * 1.5) * 0.3
    return
  }

  switch (b.kind) {
    case 'sentinel':
      b.y = Math.sin(b.phaseT * 1.1) * 2.4
      b.x = b.homeX + Math.sin(b.phaseT * 0.55) * 0.6
      break
    case 'magma':
      b.y = Math.sin(b.phaseT * 0.7) * 1.4
      b.x = b.homeX + Math.sin(b.phaseT * 0.35) * 0.35
      break
    case 'viper':
      b.y = Math.sin(b.phaseT * 2.2) * 3.0
      b.x = b.homeX + Math.cos(b.phaseT * 1.4) * 1.1
      break
    case 'nexus':
      b.y = Math.sin(b.phaseT * 1.4) * 2.6 + Math.sin(b.phaseT * 0.4) * 0.5
      b.x = b.homeX + Math.sin(b.phaseT * 0.9) * 0.9
      break
  }

  b.fireCooldown -= dt
  b.attackTimer += dt
  const intensity = b.combatPhase
  const interval =
    b.kind === 'nexus'
      ? 0.55 - intensity * 0.08
      : b.kind === 'viper'
        ? 0.7 - intensity * 0.1
        : 0.85 - intensity * 0.12

  if (b.fireCooldown <= 0) {
    const attack = pickAttack(b.kind, b.combatPhase)
    fireAttack(attack, intensity)
    if (intensity >= 2 && Math.random() < 0.35) {
      fireAttack(attack === 'ring' ? 'aimed' : 'stream', intensity)
    }
    b.fireCooldown = Math.max(0.28, interval)
  }
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

export function isBossDefeatedAndDone(): boolean {
  return bossRuntime.active && bossRuntime.dying && bossRuntime.deathTimer <= 0
}

export function finishBossCleanup(): void {
  clearBoss()
}
