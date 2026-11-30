import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SUN_DATA } from '../data/planets'
import { useSolarStore } from '../store/useSolarStore'
import {
  coronaFragmentShader,
  coronaVertexShader,
  sunFragmentShader,
  sunVertexShader,
} from '../shaders/sunShader'

export function Sun() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const selectPlanet = useSolarStore((s) => s.selectPlanet)
  const setHoveredPlanet = useSolarStore((s) => s.setHoveredPlanet)

  const sunUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  )

  const coronaUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#ff8c24') },
    }),
    []
  )

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta
    }
  })

  return (
    <group>
      {/* Основной точечный источник света от Солнца (без затухания для освещения дальних планет) */}
      <pointLight
        position={[0, 0, 0]}
        intensity={2.8}
        decay={0}
        color="#fff6e8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={160}
      />

      {/* Фотосфера Солнца с процедурным шейдером плазмы */}
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          selectPlanet(SUN_DATA.id)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHoveredPlanet(SUN_DATA.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHoveredPlanet(null)
          document.body.style.cursor = 'auto'
        }}
      >
        <sphereGeometry args={[SUN_DATA.radius, 64, 64]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={sunVertexShader}
          fragmentShader={sunFragmentShader}
          uniforms={sunUniforms}
          toneMapped={false}
        />
      </mesh>

      {/* Внешняя корона (аддитивное свечение Френеля) */}
      <mesh scale={1.26}>
        <sphereGeometry args={[SUN_DATA.radius, 48, 48]} />
        <shaderMaterial
          vertexShader={coronaVertexShader}
          fragmentShader={coronaFragmentShader}
          uniforms={coronaUniforms}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
