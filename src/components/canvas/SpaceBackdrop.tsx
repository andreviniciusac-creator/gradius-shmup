import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Mesh, Points } from 'three'
import * as THREE from 'three'

import { useGameStore } from '@/store/useGameStore'

/**
 * Layered space backdrop: deep stars + mid dust + soft nebula sheets.
 */
export function SpaceBackdrop() {
  const farStars = useRef<Points>(null)
  const nearStars = useRef<Points>(null)
  const nebulaA = useRef<Mesh>(null)
  const nebulaB = useRef<Mesh>(null)
  const fogRef = useRef<THREE.Fog | null>(null)

  const far = useMemo(() => makeStars(700, 100, 55, 50), [])
  const near = useMemo(() => makeStars(180, 70, 40, 25), [])

  useFrame((_, delta) => {
    const { phase, starSpeed, moodFog, moodHorizon, moodAccent } =
      useGameStore.getState()
    if (phase !== 'playing' && phase !== 'victory') return

    if (fogRef.current) fogRef.current.color.set(moodFog)

    const scroll = phase === 'playing' ? starSpeed * delta : 0

    scrollStars(farStars.current, scroll * 0.55, 50)
    scrollStars(nearStars.current, scroll * 1.15, 35)

    if (nebulaA.current) {
      nebulaA.current.position.x -= scroll * 0.15
      if (nebulaA.current.position.x < -40) nebulaA.current.position.x = 40
      const mat = nebulaA.current.material as THREE.MeshBasicMaterial
      mat.color.set(moodHorizon)
    }
    if (nebulaB.current) {
      nebulaB.current.position.x -= scroll * 0.22
      if (nebulaB.current.position.x < -45) nebulaB.current.position.x = 45
      const mat = nebulaB.current.material as THREE.MeshBasicMaterial
      mat.color.set(moodAccent)
    }
  })

  return (
    <group>
      <fog
        ref={(f) => {
          fogRef.current = f
        }}
        attach="fog"
        args={['#030712', 28, 80]}
      />

      <points ref={farStars}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[far, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.045}
          color="#64748b"
          sizeAttenuation
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </points>

      <points ref={nearStars}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[near, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          color="#e2e8f0"
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>

      {/* Soft nebula volumes */}
      <mesh ref={nebulaA} position={[8, 2, -28]} rotation={[0.1, 0.2, 0.15]}>
        <planeGeometry args={[48, 22]} />
        <meshBasicMaterial
          color="#0e7490"
          transparent
          opacity={0.07}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={nebulaB} position={[-6, -3, -22]} rotation={[-0.15, -0.1, -0.2]}>
        <planeGeometry args={[36, 18]} />
        <meshBasicMaterial
          color="#4c1d95"
          transparent
          opacity={0.06}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floor glow strip — well below play area */}
      <mesh position={[1, -8.5, -8]} rotation={[-Math.PI / 2.4, 0, 0]}>
        <planeGeometry args={[60, 8]} />
        <meshBasicMaterial
          color="#0c4a6e"
          transparent
          opacity={0.1}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function makeStars(
  count: number,
  spanX: number,
  spanY: number,
  spanZ: number,
): Float32Array {
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spanX
    positions[i * 3 + 1] = (Math.random() - 0.5) * spanY
    positions[i * 3 + 2] = -Math.random() * spanZ - 6
  }
  return positions
}

function scrollStars(
  points: Points | null,
  scroll: number,
  halfSpan: number,
): void {
  if (!points || scroll === 0) return
  const positions = points.geometry.attributes.position
  const arr = positions.array as Float32Array
  for (let i = 0; i < arr.length; i += 3) {
    arr[i] -= scroll * (0.35 + ((i * 0.013) % 1))
    if (arr[i] < -halfSpan) {
      arr[i] = halfSpan
      arr[i + 1] = (Math.random() - 0.5) * halfSpan * 0.9
    }
  }
  positions.needsUpdate = true
}

export default SpaceBackdrop
