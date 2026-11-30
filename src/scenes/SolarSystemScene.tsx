import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, ChromaticAberration, SMAA } from '@react-three/postprocessing'
import * as THREE from 'three'
import { PLANETS } from '../data/planets'
import { useSolarStore } from '../store/useSolarStore'
import { Sun } from '../components/Sun'
import { Planet } from '../components/Planet'
import { AsteroidBelt } from '../components/AsteroidBelt'
import { SpaceEnvironment } from '../components/SpaceEnvironment'
import { CameraController } from '../components/CameraController'

export function SolarSystemScene() {
  const isReady = useSolarStore((s) => s.isReady)

  if (!isReady) {
    return null
  }

  return (
    <Canvas
      shadows="soft"
      dpr={[1, 2]}
      camera={{ position: [0, 42, 92], fov: 45, near: 0.1, far: 1000 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      className="w-full h-full block"
    >
      <SpaceEnvironment />
      <Sun />
      <AsteroidBelt />

      {PLANETS.map((planet) => (
        <Planet key={planet.id} planet={planet} />
      ))}

      <CameraController />

      {/* Постобработка: свечение Bloom, лёгкая хроматическая аберрация, виньетка и сглаживание SMAA */}
      <EffectComposer multisampling={4}>
        <Bloom
          intensity={1.15}
          luminanceThreshold={0.85}
          luminanceSmoothing={0.4}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.22} darkness={0.55} />
        <ChromaticAberration
          offset={new THREE.Vector2(0.0004, 0.0004)}
          radialModulation
          modulationOffset={0.55}
        />
        <SMAA />
      </EffectComposer>
    </Canvas>
  )
}
