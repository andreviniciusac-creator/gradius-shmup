import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group, Mesh } from 'three'
import * as THREE from 'three'

import { getStage } from '@/constants/stages'
import { bossRuntime } from '@/runtime/bossRuntime'
import { stageRuntime } from '@/systems/stageSystem'

/**
 * Single premium boss craft — silhouette and emissive core change by kind.
 */
export function BossEntity() {
  const rootRef = useRef<Group>(null)
  const coreRef = useRef<Mesh>(null)
  const ringRef = useRef<Mesh>(null)
  const bodyRef = useRef<Mesh>(null)

  const materials = useMemo(() => {
    return {
      hull: new THREE.MeshStandardMaterial({
        color: '#164e63',
        metalness: 0.85,
        roughness: 0.25,
        emissive: '#0e7490',
        emissiveIntensity: 0.5,
      }),
      core: new THREE.MeshStandardMaterial({
        color: '#67e8f9',
        emissive: '#22d3ee',
        emissiveIntensity: 2.2,
        toneMapped: false,
      }),
      ring: new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#22d3ee',
        emissiveIntensity: 1.5,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      }),
    }
  }, [])

  useFrame((state) => {
    const root = rootRef.current
    if (!root) return

    const b = bossRuntime
    if (!b.active) {
      root.visible = false
      return
    }

    root.visible = true
    root.position.set(b.x, b.y, b.z)
    root.rotation.z = Math.sin(b.phaseT * 1.2) * 0.08
    root.rotation.y = Math.sin(b.phaseT * 0.7) * 0.15

    const stage = getStage(stageRuntime.stageIndex)
    const cfg = stage.boss

    materials.hull.color.set(cfg.color)
    materials.hull.emissive.set(cfg.emissive)
    materials.core.color.set(cfg.emissive)
    materials.core.emissive.set(cfg.emissive)
    materials.ring.color.set(cfg.emissive)
    materials.ring.emissive.set(cfg.emissive)

    const flash = b.hitFlash > 0 || (b.dying && Math.floor(state.clock.elapsedTime * 20) % 2 === 0)
    materials.hull.emissiveIntensity = flash ? 2.8 : 0.55 + b.combatPhase * 0.35
    materials.core.emissiveIntensity = flash
      ? 5
      : 2.2 + b.combatPhase * 0.8 + (b.dying ? 3 : 0)

    if (coreRef.current) {
      const s = b.radius * (0.35 + (b.dying ? Math.sin(b.phaseT * 20) * 0.1 : 0))
      coreRef.current.scale.setScalar(s)
    }
    if (bodyRef.current) {
      bodyRef.current.scale.setScalar(b.radius)
    }
    if (ringRef.current) {
      ringRef.current.scale.setScalar(b.radius * 1.15)
      ringRef.current.rotation.x = state.clock.elapsedTime * 0.8
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.5
      materials.ring.opacity = b.dying ? 0.2 : 0.45 + b.combatPhase * 0.1
    }

    // Death scale pulse
    if (b.dying) {
      const pulse = 1 + Math.sin(b.phaseT * 25) * 0.08
      root.scale.setScalar(pulse)
    } else {
      root.scale.setScalar(0.85 + b.intro * 0.15)
    }
  })

  return (
    <group ref={rootRef} visible={false}>
      {/* Hull core — faces player (left) */}
      <mesh ref={bodyRef}>
        <icosahedronGeometry args={[0.85, 1]} />
        <primitive object={materials.hull} attach="material" />
      </mesh>

      {/* Forward weapon spines toward player (-X) */}
      <mesh position={[-0.9, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.12, 0.7, 6]} />
        <primitive object={materials.hull} attach="material" />
      </mesh>
      <mesh position={[-0.9, -0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.12, 0.7, 6]} />
        <primitive object={materials.hull} attach="material" />
      </mesh>

      {/* Side wings */}
      <mesh position={[0.1, 0.95, 0]}>
        <boxGeometry args={[0.9, 0.12, 0.35]} />
        <primitive object={materials.hull} attach="material" />
      </mesh>
      <mesh position={[0.1, -0.95, 0]}>
        <boxGeometry args={[0.9, 0.12, 0.35]} />
        <primitive object={materials.hull} attach="material" />
      </mesh>

      {/* Energy core */}
      <mesh ref={coreRef} position={[-0.15, 0, 0.2]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <primitive object={materials.core} attach="material" />
      </mesh>

      {/* Halo */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.05, 8, 40]} />
        <primitive object={materials.ring} attach="material" />
      </mesh>
    </group>
  )
}

export default BossEntity
