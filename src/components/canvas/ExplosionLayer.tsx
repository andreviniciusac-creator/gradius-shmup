import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Mesh } from 'three'
import * as THREE from 'three'

import { explosionPool } from '@/systems/explosionPool'

const MAX_VISIBLE = 32

/**
 * Simple expanding emissive spheres for kill feedback (Bloom-friendly).
 */
export function ExplosionLayer() {
  const refs = useRef<(Mesh | null)[]>([])

  useFrame(() => {
    let slot = 0
    for (let i = 0; i < explosionPool.items.length && slot < MAX_VISIBLE; i++) {
      const e = explosionPool.items[i]
      const mesh = refs.current[slot]
      if (!mesh) {
        slot++
        continue
      }

      if (!e.active) {
        mesh.visible = false
        slot++
        continue
      }

      const t = 1 - e.life / e.maxLife
      mesh.visible = true
      mesh.position.set(e.x, e.y, 0.2)
      const s = e.scale * (0.4 + t * 1.8)
      mesh.scale.setScalar(s)
      const mat = mesh.material as THREE.MeshStandardMaterial
      mat.opacity = Math.max(0, 1 - t)
      mat.emissiveIntensity = 3.5 * (1 - t)
      slot++
    }

    for (let i = slot; i < MAX_VISIBLE; i++) {
      const mesh = refs.current[i]
      if (mesh) mesh.visible = false
    }
  })

  return (
    <group>
      {Array.from({ length: MAX_VISIBLE }, (_, i) => (
        <mesh
          key={i}
          ref={(node) => {
            refs.current[i] = node
          }}
          visible={false}
        >
          <sphereGeometry args={[0.35, 10, 10]} />
          <meshStandardMaterial
            color="#fdba74"
            emissive="#fb923c"
            emissiveIntensity={3}
            transparent
            opacity={1}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

export default ExplosionLayer
