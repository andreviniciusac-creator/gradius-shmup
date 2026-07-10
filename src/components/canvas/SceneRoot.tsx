import { BossEntity } from '@/components/canvas/BossEntity'
import { CapsuleLayer } from '@/components/canvas/CapsuleLayer'
import { CombatController } from '@/components/canvas/CombatController'
import { EnemyLayer } from '@/components/canvas/EnemyLayer'
import { ExplosionLayer } from '@/components/canvas/ExplosionLayer'
import { PlayerShip } from '@/components/canvas/PlayerShip'
import { ProjectileLayer } from '@/components/canvas/ProjectileLayer'
import { SpaceBackdrop } from '@/components/canvas/SpaceBackdrop'

/**
 * World root — lighting, space backdrop, combat entities.
 */
export function SceneRoot() {
  return (
    <>
      <ambientLight intensity={0.28} />
      <hemisphereLight args={['#bae6fd', '#020617', 0.45]} />
      <directionalLight
        position={[8, 10, 16]}
        intensity={0.95}
        color="#f0f9ff"
      />
      <pointLight
        position={[-5, 2, 8]}
        intensity={3.2}
        color="#22d3ee"
        distance={36}
      />
      <pointLight
        position={[10, -3, 5]}
        intensity={1.8}
        color="#fb923c"
        distance={28}
      />
      <pointLight
        position={[0, 0, 10]}
        intensity={0.6}
        color="#a5b4fc"
        distance={40}
      />

      <SpaceBackdrop />

      <PlayerShip />
      <CombatController />
      <EnemyLayer />
      <CapsuleLayer />
      <BossEntity />
      <ProjectileLayer />
      <ExplosionLayer />
    </>
  )
}
