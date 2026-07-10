import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import { PROJECTILE_COLORS, PROJECTILE_POOL_SIZE } from '@/constants/weapons'
import { projectilePool } from '@/systems/projectilePool'
import type { ProjectileKind } from '@/types/projectile'

const KINDS: ProjectileKind[] = ['bullet', 'laser', 'missile']

const _object = new THREE.Object3D()
const _color = new THREE.Color()

/**
 * Instanced rendering of the projectile pool.
 * One InstancedMesh per kind keeps materials (and Bloom response) distinct.
 */
export function ProjectileLayer() {
  const meshRefs = useRef<Record<ProjectileKind, THREE.InstancedMesh | null>>({
    bullet: null,
    laser: null,
    missile: null,
  })

  const geometries = useMemo(
    () => ({
      bullet: new THREE.CapsuleGeometry(0.07, 0.35, 3, 6),
      laser: new THREE.CapsuleGeometry(0.09, 1.2, 3, 8),
      missile: new THREE.ConeGeometry(0.1, 0.42, 6),
    }),
    [],
  )

  const materials = useMemo(() => {
    const make = (kind: ProjectileKind) => {
      const cfg = PROJECTILE_COLORS[kind]
      return new THREE.MeshStandardMaterial({
        color: cfg.core,
        emissive: cfg.emissive,
        emissiveIntensity: cfg.intensity,
        toneMapped: false,
        transparent: true,
        opacity: 1,
        roughness: 0.2,
        metalness: 0.1,
      })
    }
    return {
      bullet: make('bullet'),
      laser: make('laser'),
      missile: make('missile'),
    }
  }, [])

  useLayoutEffect(() => {
    return () => {
      for (const g of Object.values(geometries)) g.dispose()
      for (const m of Object.values(materials)) m.dispose()
    }
  }, [geometries, materials])

  useFrame(() => {
    for (const kind of KINDS) {
      const mesh = meshRefs.current[kind]
      if (!mesh) continue

      let count = 0
      projectilePool.forEachActive(kind, (p) => {
        _object.position.set(p.x, p.y, p.z)
        _object.rotation.set(0, 0, p.angle - Math.PI / 2)
        // length scales visual stretch; intensity fades near despawn
        const sx = 0.85 + p.intensity * 0.2
        const sy = (p.length / 0.5) * (0.7 + p.intensity * 0.3)
        const sz = sx
        _object.scale.set(sx, sy, sz)
        _object.updateMatrix()
        mesh.setMatrixAt(count, _object.matrix)

        if (p.owner === 'enemy') {
          _color.set('#f87171')
        } else {
          _color.set(PROJECTILE_COLORS[kind].emissive)
        }
        _color.multiplyScalar(0.6 + p.intensity * 0.4)
        mesh.setColorAt(count, _color)
        count++
      })

      mesh.count = count
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  })

  return (
    <group>
      {KINDS.map((kind) => (
        <instancedMesh
          key={kind}
          ref={(node) => {
            meshRefs.current[kind] = node
            if (node && !node.instanceColor) {
              node.instanceColor = new THREE.InstancedBufferAttribute(
                new Float32Array(PROJECTILE_POOL_SIZE * 3),
                3,
              )
            }
          }}
          args={[geometries[kind], materials[kind], PROJECTILE_POOL_SIZE]}
          frustumCulled={false}
        />
      ))}
    </group>
  )
}

export default ProjectileLayer
