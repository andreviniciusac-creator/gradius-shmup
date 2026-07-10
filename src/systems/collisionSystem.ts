import { CAPSULE_CONFIG, PLAYFIELD } from '@/constants/playfield'
import { PLAYER_COMBAT, SPAWN } from '@/constants/enemies'
import { shipRuntime } from '@/runtime/shipRuntime'
import { bossRuntime } from '@/runtime/bossRuntime'
import { damageBoss } from '@/systems/bossSystem'
import { capsulePool } from '@/systems/capsulePool'
import { damageEnemy, enemyPool } from '@/systems/enemyPool'
import { projectilePool } from '@/systems/projectilePool'
import { useGameStore } from '@/store/useGameStore'
import type { Enemy } from '@/types/enemy'

export interface CombatFeedback {
  killPositions: { x: number; y: number }[]
}

const feedback: CombatFeedback = {
  killPositions: [],
}

export function getCombatFeedback(): CombatFeedback {
  return feedback
}

function circlesOverlap(
  ax: number,
  ay: number,
  ar: number,
  bx: number,
  by: number,
  br: number,
): boolean {
  const dx = ax - bx
  const dy = ay - by
  const r = ar + br
  return dx * dx + dy * dy <= r * r
}

function tryDamagePlayer(): void {
  const now = performance.now()
  if (now < shipRuntime.invulnerableUntil) return

  const store = useGameStore.getState()
  if (store.phase !== 'playing') return

  if (store.powerUpLevels.shield > 0) {
    store.consumeShieldHit()
    shipRuntime.invulnerableUntil =
      now + PLAYER_COMBAT.invulnerableDuration * 0.55
    return
  }

  store.loseLife()
  shipRuntime.invulnerableUntil = now + PLAYER_COMBAT.invulnerableDuration

  if (useGameStore.getState().phase === 'playing') {
    shipRuntime.body.x = PLAYFIELD.spawnX
    shipRuntime.body.y = PLAYFIELD.spawnY
    shipRuntime.body.vx = 0
    shipRuntime.body.vy = 0
    shipRuntime.trail.reset(PLAYFIELD.spawnX, PLAYFIELD.spawnY)
  }
}

function onEnemyKilled(e: Enemy): void {
  feedback.killPositions.push({ x: e.x, y: e.y })
  useGameStore.getState().addScore(e.scoreValue)

  // Physical red capsule drop (player must fly over it)
  if (Math.random() < SPAWN.capsuleDropChance) {
    capsulePool.spawn(e.x, e.y)
  }
}

export function resolveCollisions(): void {
  feedback.killPositions.length = 0

  const projectiles = projectilePool.projectiles
  const enemies = enemyPool.enemies
  const ship = shipRuntime.body
  const shipR = PLAYFIELD.shipRadius
  const boss = bossRuntime

  // ── Player projectiles → enemies ──────────────────────────────
  for (let pi = 0; pi < projectiles.length; pi++) {
    const p = projectiles[pi]
    if (!p.active || p.owner !== 'player') continue

    let consumed = false

    for (let ei = 0; ei < enemies.length; ei++) {
      const e = enemies[ei]
      if (!e.active) continue

      const pr =
        p.kind === 'laser' ? p.radius + p.length * 0.15 : p.radius

      if (!circlesOverlap(p.x, p.y, pr, e.x, e.y, e.radius)) continue

      const result = damageEnemy(e, p.damage, p.id)
      if (result === 'ignored') continue

      if (result === 'killed') onEnemyKilled(e)

      if (!p.pierce) {
        projectilePool.release(p)
        consumed = true
        break
      }
    }

    if (consumed || !p.active) continue

    // ── Player projectiles → boss ───────────────────────────────
    if (boss.active && !boss.dying) {
      const pr =
        p.kind === 'laser' ? p.radius + p.length * 0.2 : p.radius
      if (circlesOverlap(p.x, p.y, pr, boss.x, boss.y, boss.radius * 0.85)) {
        const result = damageBoss(p.damage, p.id)
        if (result !== 'ignored') {
          useGameStore.getState().setBossHp(boss.hp, boss.maxHp)
          if (result === 'hit' || result === 'killed') {
            feedback.killPositions.push({
              x: p.x,
              y: p.y,
            })
          }
          if (!p.pierce) {
            projectilePool.release(p)
          }
        }
      }
    }
  }

  // ── Enemy projectiles → player ────────────────────────────────
  for (let pi = 0; pi < projectiles.length; pi++) {
    const p = projectiles[pi]
    if (!p.active || p.owner !== 'enemy') continue

    if (circlesOverlap(p.x, p.y, p.radius, ship.x, ship.y, shipR)) {
      projectilePool.release(p)
      tryDamagePlayer()
    }
  }

  // ── Enemy body → player ───────────────────────────────────────
  for (let ei = 0; ei < enemies.length; ei++) {
    const e = enemies[ei]
    if (!e.active) continue

    if (circlesOverlap(e.x, e.y, e.radius * 0.85, ship.x, ship.y, shipR)) {
      tryDamagePlayer()
    }
  }

  // ── Boss body → player ────────────────────────────────────────
  if (boss.active && !boss.dying && boss.intro >= 1) {
    if (
      circlesOverlap(
        boss.x,
        boss.y,
        boss.radius * 0.75,
        ship.x,
        ship.y,
        shipR,
      )
    ) {
      tryDamagePlayer()
    }
  }

  // ── Power capsules → player (must touch the red pill) ──────────
  capsulePool.forEachActive((c) => {
    if (
      circlesOverlap(
        c.x,
        c.y,
        CAPSULE_CONFIG.radius,
        ship.x,
        ship.y,
        shipR * 1.15,
      )
    ) {
      capsulePool.release(c)
      useGameStore.getState().capsulesCollected()
    }
  })
}

export function updateEnemyFire(canFire: boolean): void {
  if (!canFire) return

  enemyPool.forEachActive((e) => {
    if (e.fireInterval <= 0 || e.fireCooldown > 0) return
    if (e.x > 11 || e.x < -8) return

    e.fireCooldown = e.fireInterval * (0.85 + Math.random() * 0.4)

    projectilePool.spawn({
      kind: 'bullet',
      owner: 'enemy',
      x: e.x - e.radius,
      y: e.y,
      vx: -11,
      vy: (Math.random() - 0.5) * 1.5,
      damage: 1,
      life: 2.5,
      radius: 0.14,
      pierce: false,
      length: 0.4,
      intensity: 1,
    })
  })
}
