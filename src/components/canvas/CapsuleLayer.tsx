import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'

import { CAPSULE_CONFIG } from '@/constants/playfield'
import { capsulePool } from '@/systems/capsulePool'

/**
 * Classic Gradius red power capsules — unmistakable vs enemies:
 * bright red pill + white stripe + outer glow halo.
 */
export function CapsuleLayer() {
  const slots = useMemo(
    () => Array.from({ length: CAPSULE_CONFIG.poolSize }, (_, i) => i),
    [],
  )
  const refs = useRef<(Group | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    let slot = 0

    capsulePool.forEachActive((c) => {
      const g = refs.current[slot]
      if (!g) {
        slot++
        return
      }
      g.visible = true
      const bob = Math.sin(c.phase) * CAPSULE_CONFIG.bobAmp
      g.position.set(c.x, c.y + bob, c.z)
      g.rotation.z = t * 2.2
      g.rotation.x = Math.sin(t * 1.5 + c.phase) * 0.25
      // Gentle pulse
      const s = 1 + Math.sin(t * 6 + c.phase) * 0.08
      g.scale.setScalar(s)
      slot++
    })

    for (let i = slot; i < CAPSULE_CONFIG.poolSize; i++) {
      const g = refs.current[i]
      if (g) g.visible = false
    }
  })

  return (
    <group>
      {slots.map((i) => (
        <group
          key={i}
          ref={(node) => {
            refs.current[i] = node
          }}
          visible={false}
        >
          {/* Outer bloom halo */}
          <mesh scale={1.55}>
            <sphereGeometry args={[CAPSULE_CONFIG.radius, 12, 12]} />
            <meshStandardMaterial
              color="#ff2a2a"
              emissive="#ff0040"
              emissiveIntensity={2.2}
              transparent
              opacity={0.28}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          {/* Main red capsule body (pill) */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.16, 0.22, 6, 12]} />
            <meshStandardMaterial
              color="#dc2626"
              emissive="#ef4444"
              emissiveIntensity={1.6}
              metalness={0.25}
              roughness={0.35}
              toneMapped={false}
            />
          </mesh>
          {/* White power stripe — classic Gradius cue */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.17, 0.17, 0.08, 12]} />
            <meshStandardMaterial
              color="#fef2f2"
              emissive="#ffffff"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
          {/* Core spark */}
          <mesh>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial
              color="#fff7ed"
              emissive="#fde68a"
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default CapsuleLayer
