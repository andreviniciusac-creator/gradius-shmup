import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group, Mesh } from 'three'
import * as THREE from 'three'

import { OPTION_CONFIG, SHIELD_CONFIG, SHIP_PHYSICS } from '@/constants/playfield'
import { shipRuntime } from '@/runtime/shipRuntime'
import { useGameStore } from '@/store/useGameStore'
import { integrateShip } from '@/systems/shipPhysics'

/**
 * Player craft facing +X (right) — classic side-scroller orientation.
 * Cone tip default is +Y; rotation.z = -π/2 points the nose to +X.
 */
export function PlayerShip() {
  const rootRef = useRef<Group>(null)
  const coreRef = useRef<Mesh>(null)
  const engineRef = useRef<Mesh>(null)
  const shieldRef = useRef<Mesh>(null)
  const optionRefs = useRef<(Group | null)[]>([])

  const optionSlots = useMemo(
    () => Array.from({ length: OPTION_CONFIG.maxCount }, (_, i) => i),
    [],
  )

  useFrame((state, delta) => {
    const root = rootRef.current
    if (!root) return

    const { phase, powerUpLevels, lastActivatedAt } = useGameStore.getState()
    const canMove = phase === 'playing'
    const { body, trail, invulnerableUntil } = shipRuntime

    integrateShip(body, delta, powerUpLevels.speed, canMove)
    trail.push(body.x, body.y, delta)

    root.position.set(body.x, body.y, body.z)
    // Bank on Z, slight pitch feel on X from vertical velocity only
    root.rotation.set(body.roll * 0.15, 0, body.roll)

    const now = performance.now()
    if (now < invulnerableUntil) {
      root.visible = Math.floor(now / 70) % 2 === 0
    } else {
      root.visible = true
    }

    const core = coreRef.current
    if (core) {
      const pulseBoost =
        lastActivatedAt > 0
          ? Math.max(0, 1 - (performance.now() - lastActivatedAt) / 550)
          : 0
      const target =
        1.15 +
        pulseBoost * 2.4 +
        powerUpLevels.shield * 0.18 +
        powerUpLevels.speed * 0.06
      const mat = core.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = THREE.MathUtils.damp(
        mat.emissiveIntensity,
        target,
        8,
        delta,
      )
    }

    const engine = engineRef.current
    if (engine) {
      const intensity =
        SHIP_PHYSICS.engineIdle +
        body.thrust * (SHIP_PHYSICS.engineThrust - SHIP_PHYSICS.engineIdle)
      const mat = engine.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = THREE.MathUtils.damp(
        mat.emissiveIntensity,
        intensity,
        12,
        delta,
      )
      engine.scale.set(0.85 + body.thrust * 0.55, 1, 0.85 + body.thrust * 0.25)
    }

    const shield = shieldRef.current
    if (shield) {
      const level = powerUpLevels.shield
      shield.visible = level > 0
      if (level > 0) {
        const t = state.clock.elapsedTime
        const radius =
          SHIELD_CONFIG.baseRadius + level * SHIELD_CONFIG.radiusPerLevel
        shield.scale.setScalar(radius)
        shield.rotation.z = t * 0.6
        const mat = shield.material as THREE.MeshStandardMaterial
        const pulse =
          0.55 + Math.sin(t * SHIELD_CONFIG.pulseSpeed) * 0.25 + level * 0.12
        mat.opacity = THREE.MathUtils.clamp(pulse * 0.4, 0.12, 0.65)
        mat.emissiveIntensity = 0.8 + pulse
      }
    }

    const optionCount = Math.min(OPTION_CONFIG.maxCount, powerUpLevels.option)
    const t = state.clock.elapsedTime
    const optionSlotsRuntime = shipRuntime.options

    for (let i = 0; i < OPTION_CONFIG.maxCount; i++) {
      const group = optionRefs.current[i]
      const muzzle = optionSlotsRuntime[i]
      if (!group || !muzzle) continue

      if (i >= optionCount) {
        group.visible = false
        muzzle.active = false
        continue
      }

      group.visible = true
      const sample = trail.getDelayed(i, body.x, body.y)
      const bob = Math.sin(t * 4 + i * 1.3) * OPTION_CONFIG.orbitBob
      const ox = sample.x
      const oy = sample.y + bob
      group.position.set(ox, oy, 0.05)
      group.rotation.z = t * 2 + i

      muzzle.active = true
      muzzle.x = ox
      muzzle.y = oy
    }
  }, -1)

  return (
    <group>
      <group ref={rootRef} position={[-5.2, 0, 0]}>
        {/* ── Fuselage body (capsule default = Y; rotate to +X) ─ */}
        <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.16, 0.95, 6, 12]} />
          <meshStandardMaterial
            color="#0c4a6e"
            metalness={0.75}
            roughness={0.28}
            emissive="#0369a1"
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Nose — tip points +X (right) */}
        <mesh position={[0.72, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.18, 0.55, 8]} />
          <meshStandardMaterial
            color="#082f49"
            metalness={0.8}
            roughness={0.22}
            emissive="#0e7490"
            emissiveIntensity={0.5}
          />
        </mesh>

        {/* Upper wing */}
        <mesh position={[-0.05, 0.28, 0]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.7, 0.06, 0.22]} />
          <meshStandardMaterial
            color="#155e75"
            metalness={0.65}
            roughness={0.3}
            emissive="#0891b2"
            emissiveIntensity={0.55}
          />
        </mesh>
        {/* Lower wing */}
        <mesh position={[-0.05, -0.28, 0]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.7, 0.06, 0.22]} />
          <meshStandardMaterial
            color="#155e75"
            metalness={0.65}
            roughness={0.3}
            emissive="#0891b2"
            emissiveIntensity={0.55}
          />
        </mesh>

        {/* Cockpit canopy (top) */}
        <mesh ref={coreRef} position={[0.2, 0.08, 0.12]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>

        {/* Engine block */}
        <mesh position={[-0.55, 0, 0]}>
          <boxGeometry args={[0.28, 0.22, 0.22]} />
          <meshStandardMaterial
            color="#0f172a"
            metalness={0.9}
            roughness={0.2}
            emissive="#164e63"
            emissiveIntensity={0.4}
          />
        </mesh>

        {/* Engine exhaust plume — flares to the left (-X) */}
        <mesh
          ref={engineRef}
          position={[-0.95, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <coneGeometry args={[0.14, 0.55, 8]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={SHIP_PHYSICS.engineIdle}
            transparent
            opacity={0.92}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>

        {/* Shield */}
        <mesh ref={shieldRef} visible={false}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#7dd3fc"
            emissiveIntensity={1}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {optionSlots.map((i) => (
        <group
          key={i}
          ref={(node) => {
            optionRefs.current[i] = node
          }}
          visible={false}
        >
          <mesh>
            <sphereGeometry args={[OPTION_CONFIG.radius, 14, 14]} />
            <meshStandardMaterial
              color="#f472b6"
              emissive="#f472b6"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
          <mesh scale={1.4}>
            <sphereGeometry args={[OPTION_CONFIG.radius, 10, 10]} />
            <meshStandardMaterial
              color="#f9a8d4"
              emissive="#f472b6"
              emissiveIntensity={0.7}
              transparent
              opacity={0.22}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default PlayerShip
