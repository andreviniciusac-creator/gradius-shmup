import { Canvas } from '@react-three/fiber'
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Vignette,
} from '@react-three/postprocessing'
import { Suspense } from 'react'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

import { SceneRoot } from '@/components/canvas/SceneRoot'

/** Wider FOV + closer cam = larger visible playfield. */
const CAMERA_FOV = 55
const CAMERA_POSITION: [number, number, number] = [0, 0, 16]

/**
 * Primary 3D viewport with premium post stack (Bloom + light CA + Vignette).
 */
export function GameCanvas() {
  return (
    <div className="absolute inset-0 z-0 bg-[#02040a]">
      <Canvas
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{
          fov: CAMERA_FOV,
          position: CAMERA_POSITION,
          near: 0.1,
          far: 200,
        }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor('#02040a', 1)
          camera.lookAt(0, 0, 0)
        }}
      >
        <color attach="background" args={['#02040a']} />

        <Suspense fallback={null}>
          <SceneRoot />

          <EffectComposer multisampling={0} enableNormalPass={false}>
            <Bloom
              intensity={1.55}
              luminanceThreshold={0.18}
              luminanceSmoothing={0.4}
              mipmapBlur
              radius={0.65}
            />
            <ChromaticAberration
              blendFunction={BlendFunction.NORMAL}
              offset={new THREE.Vector2(0.0006, 0.0006)}
              radialModulation={false}
              modulationOffset={0}
            />
            <Vignette eskil={false} offset={0.15} darkness={0.62} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  )
}

export default GameCanvas
