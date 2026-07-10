import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group, Mesh } from 'three'
import * as THREE from 'three'

import { ENEMY_DEFS, ENEMY_POOL_SIZE } from '@/constants/enemies'
import { enemyPool } from '@/systems/enemyPool'
import type { EnemyKind } from '@/types/enemy'

/**
 * Multi-part enemy visuals (not single lazy primitives).
 * Fixed pool of groups updated every frame — clear silhouettes:
 *  - grunt: red wedge fighter (nose left)
 *  - flyer: orange twin-wing interceptor
 *  - tank: bulky blocky destroyer with turrets
 */
export function EnemyLayer() {
  const slots = useMemo(
    () => Array.from({ length: ENEMY_POOL_SIZE }, (_, i) => i),
    [],
  )
  const groupRefs = useRef<(Group | null)[]>([])
  const kindRefs = useRef<EnemyKind[]>(
    Array.from({ length: ENEMY_POOL_SIZE }, () => 'grunt'),
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    let slot = 0

    enemyPool.forEachActive((e) => {
      if (slot >= ENEMY_POOL_SIZE) return
      const g = groupRefs.current[slot]
      if (!g) {
        slot++
        return
      }

      g.visible = true
      g.position.set(e.x, e.y, e.z)
      // Face travel direction (usually left)
      g.rotation.z = e.angle - Math.PI / 2
      g.scale.setScalar(e.hitFlash > 0 ? 1.08 : 1)

      // Swap visibility of kind subtrees via userData tag
      if (kindRefs.current[slot] !== e.kind) {
        kindRefs.current[slot] = e.kind
        g.traverse((obj) => {
          if (obj.userData.enemyKind) {
            obj.visible = obj.userData.enemyKind === e.kind
          }
        })
      }

      // Pulse engines + hit flash (restore base when not hit)
      g.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return
        const mat = obj.material as THREE.MeshStandardMaterial
        if (!mat.emissive) return
        if (obj.userData.isEngine) {
          mat.emissiveIntensity =
            (e.hitFlash > 0 ? 3.5 : 1.5) + Math.sin(t * 8 + e.x) * 0.4
        } else if (e.hitFlash > 0) {
          mat.emissiveIntensity = 2.8
        } else {
          mat.emissiveIntensity = mat.userData.baseEmissive ?? 0.4
        }
      })

      slot++
    })

    for (let i = slot; i < ENEMY_POOL_SIZE; i++) {
      const g = groupRefs.current[i]
      if (g) g.visible = false
    }
  })

  return (
    <group>
      {slots.map((i) => (
        <group
          key={i}
          ref={(node) => {
            groupRefs.current[i] = node
          }}
          visible={false}
        >
          <GruntModel />
          <FlyerModel />
          <TankModel />
        </group>
      ))}
    </group>
  )
}

function matProps(
  def: (typeof ENEMY_DEFS)[EnemyKind],
  role: 'hull' | 'accent' | 'engine',
) {
  if (role === 'engine') {
    return {
      color: def.glow,
      emissive: def.emissive,
      emissiveIntensity: 1.8,
      metalness: 0.2,
      roughness: 0.4,
      toneMapped: false as const,
    }
  }
  if (role === 'accent') {
    return {
      color: def.accent,
      emissive: def.emissive,
      emissiveIntensity: 0.85,
      metalness: 0.55,
      roughness: 0.35,
      toneMapped: false as const,
    }
  }
  return {
    color: def.hull,
    emissive: def.emissive,
    emissiveIntensity: 0.4,
    metalness: 0.7,
    roughness: 0.3,
  }
}

/** Red wedge fighter — nose toward local +Y (aligned to velocity). */
function GruntModel() {
  const d = ENEMY_DEFS.grunt
  return (
    <group userData={{ enemyKind: 'grunt' }} visible>
      {/* Fuselage */}
      <mesh>
        <coneGeometry args={[0.28, 0.95, 7]} />
        <meshStandardMaterial {...matProps(d, 'hull')} />
      </mesh>
      {/* Cockpit */}
      <mesh position={[0, 0.1, 0.12]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      {/* Wings */}
      <mesh position={[0.28, -0.05, 0]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.55, 0.08, 0.18]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      <mesh position={[-0.28, -0.05, 0]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.55, 0.08, 0.18]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      {/* Rear thruster */}
      <mesh
        position={[0, -0.52, 0]}
        rotation={[Math.PI, 0, 0]}
        userData={{ isEngine: true }}
      >
        <coneGeometry args={[0.1, 0.28, 6]} />
        <meshStandardMaterial {...matProps(d, 'engine')} />
      </mesh>
    </group>
  )
}

/** Orange twin-fin interceptor — faster look, thinner. */
function FlyerModel() {
  const d = ENEMY_DEFS.flyer
  return (
    <group userData={{ enemyKind: 'flyer' }} visible={false}>
      <mesh>
        <coneGeometry args={[0.18, 0.85, 5]} />
        <meshStandardMaterial {...matProps(d, 'hull')} />
      </mesh>
      {/* Long swept wings */}
      <mesh position={[0.42, 0, 0]} rotation={[0.2, 0, 0.75]}>
        <boxGeometry args={[0.75, 0.05, 0.14]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      <mesh position={[-0.42, 0, 0]} rotation={[-0.2, 0, -0.75]}>
        <boxGeometry args={[0.75, 0.05, 0.14]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      {/* Twin engines */}
      <mesh
        position={[0.12, -0.4, 0]}
        rotation={[Math.PI, 0, 0]}
        userData={{ isEngine: true }}
      >
        <coneGeometry args={[0.06, 0.22, 5]} />
        <meshStandardMaterial {...matProps(d, 'engine')} />
      </mesh>
      <mesh
        position={[-0.12, -0.4, 0]}
        rotation={[Math.PI, 0, 0]}
        userData={{ isEngine: true }}
      >
        <coneGeometry args={[0.06, 0.22, 5]} />
        <meshStandardMaterial {...matProps(d, 'engine')} />
      </mesh>
      <mesh position={[0, 0.05, 0.1]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
    </group>
  )
}

/** Heavy destroyer — blocky, armored, orange glow ports. */
function TankModel() {
  const d = ENEMY_DEFS.tank
  return (
    <group userData={{ enemyKind: 'tank' }} visible={false}>
      {/* Main hull */}
      <mesh>
        <boxGeometry args={[0.7, 1.05, 0.45]} />
        <meshStandardMaterial {...matProps(d, 'hull')} />
      </mesh>
      {/* Armored nose */}
      <mesh position={[0, 0.55, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.38, 0.4, 4]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      {/* Side armor plates */}
      <mesh position={[0.42, 0, 0]}>
        <boxGeometry args={[0.12, 0.7, 0.35]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      <mesh position={[-0.42, 0, 0]}>
        <boxGeometry args={[0.12, 0.7, 0.35]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      {/* Turret */}
      <mesh position={[0, 0.1, 0.28]}>
        <cylinderGeometry args={[0.14, 0.16, 0.2, 8]} />
        <meshStandardMaterial {...matProps(d, 'accent')} />
      </mesh>
      {/* Engine bank */}
      <mesh
        position={[0, -0.58, 0]}
        rotation={[Math.PI, 0, 0]}
        userData={{ isEngine: true }}
      >
        <boxGeometry args={[0.45, 0.22, 0.25]} />
        <meshStandardMaterial {...matProps(d, 'engine')} />
      </mesh>
    </group>
  )
}

// silence unused Mesh import if tree shakes
void (null as unknown as Mesh)

export default EnemyLayer
