import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { PlanetData } from '../data/planets'
import { planetWorldPositions, useSolarStore } from '../store/useSolarStore'
import { getMoonTexture, getPlanetTextures } from '../utils/proceduralTextures'
import { atmosphereFragmentShader, atmosphereVertexShader } from '../shaders/atmosphereShader'
import { OrbitLine } from './OrbitLine'

interface PlanetProps {
  planet: PlanetData
}

export function Planet({ planet }: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null)
  const surfaceRef = useRef<THREE.Mesh>(null)
  const cloudsRef = useRef<THREE.Mesh>(null)
  const moonPivotRef = useRef<THREE.Group>(null)
  const angleRef = useRef(planet.initialAngle)

  const isPaused = useSolarStore((s) => s.isPaused)
  const timeScale = useSolarStore((s) => s.timeScale)
  const selectPlanet = useSolarStore((s) => s.selectPlanet)
  const setHoveredPlanet = useSolarStore((s) => s.setHoveredPlanet)

  const textures = useMemo(() => getPlanetTextures(planet.id), [planet.id])
  const moonTexture = useMemo(() => (planet.hasMoon ? getMoonTexture() : null), [planet.hasMoon])

  // Радиальная UV-развёртка для колец Сатурна
  const ringGeometry = useMemo(() => {
    if (!planet.hasRings) return null
    const innerR = planet.radius * 1.32
    const outerR = planet.radius * 2.38
    const geo = new THREE.RingGeometry(innerR, outerR, 128)
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    const v3 = new THREE.Vector3()

    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i)
      const r = v3.length()
      const u = (r - innerR) / (outerR - innerR)
      uv.setXY(i, u, 0.5)
    }
    uv.needsUpdate = true
    return geo
  }, [planet.hasRings, planet.radius])

  const atmosphereUniforms = useMemo(() => {
    if (!planet.atmosphereColor) return null
    return {
      uColor: { value: new THREE.Color(planet.atmosphereColor) },
      uIntensity: { value: planet.atmosphereIntensity ?? 0.6 },
      uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
    }
  }, [planet.atmosphereColor, planet.atmosphereIntensity])

  useFrame((_, delta) => {
    const dt = isPaused ? 0 : delta * timeScale

    // Орбитальное движение вокруг Солнца
    angleRef.current += dt * planet.orbitSpeed
    const x = Math.cos(angleRef.current) * planet.orbitRadius
    const z = Math.sin(angleRef.current) * planet.orbitRadius

    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z)
      planetWorldPositions[planet.id].set(x, 0, z)
    }

    // Вращение планеты вокруг собственной оси
    if (surfaceRef.current) {
      surfaceRef.current.rotation.y += dt * planet.rotationSpeed
    }

    // Облачный слой вращается чуть быстрее поверхности
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += dt * planet.rotationSpeed * 1.18
    }

    // Обращение Луны вокруг Земли
    if (moonPivotRef.current) {
      moonPivotRef.current.rotation.y += dt * 0.9
    }
  })

  return (
    <>
      <OrbitLine planetId={planet.id} radius={planet.orbitRadius} color={planet.color} />

      <group
        ref={groupRef}
        position={[
          Math.cos(planet.initialAngle) * planet.orbitRadius,
          0,
          Math.sin(planet.initialAngle) * planet.orbitRadius,
        ]}
      >
        {/* Группа с наклоном оси вращения */}
        <group rotation={[0, 0, planet.axialTilt]}>
          {/* Основная сфера планеты */}
          <mesh
            ref={surfaceRef}
            castShadow
            receiveShadow
            onClick={(e) => {
              e.stopPropagation()
              selectPlanet(planet.id)
            }}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHoveredPlanet(planet.id)
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              setHoveredPlanet(null)
              document.body.style.cursor = 'auto'
            }}
          >
            <sphereGeometry args={[planet.radius, 64, 64]} />
            <meshStandardMaterial
              map={textures?.map}
              bumpMap={textures?.bumpMap}
              bumpScale={0.045}
              roughness={planet.id === 'earth' ? 0.62 : 0.84}
              metalness={0.05}
            />
          </mesh>

          {/* Облачный слой Земли */}
          {planet.hasClouds && textures?.cloudsMap && (
            <mesh ref={cloudsRef} scale={1.016}>
              <sphereGeometry args={[planet.radius, 48, 48]} />
              <meshStandardMaterial
                map={textures.cloudsMap}
                transparent
                opacity={0.85}
                depthWrite={false}
                roughness={0.9}
              />
            </mesh>
          )}

          {/* Атмосферная оболочка (Fresnel-шейдер) */}
          {atmosphereUniforms && (
            <mesh scale={1.045}>
              <sphereGeometry args={[planet.radius, 48, 48]} />
              <shaderMaterial
                vertexShader={atmosphereVertexShader}
                fragmentShader={atmosphereFragmentShader}
                uniforms={atmosphereUniforms}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )}

          {/* Кольца Сатурна */}
          {planet.hasRings && ringGeometry && textures?.ringMap && (
            <mesh
              geometry={ringGeometry}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
              castShadow
            >
              <meshStandardMaterial
                map={textures.ringMap}
                transparent
                side={THREE.DoubleSide}
                roughness={0.75}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {/* Луна вокруг Земли */}
        {planet.hasMoon && moonTexture && (
          <group ref={moonPivotRef} rotation={[0.09, 0.5, 0]}>
            <mesh position={[planet.radius * 2.5, 0, 0]} castShadow receiveShadow>
              <sphereGeometry args={[planet.radius * 0.27, 32, 32]} />
              <meshStandardMaterial map={moonTexture} roughness={0.92} metalness={0.02} />
            </mesh>
          </group>
        )}
      </group>
    </>
  )
}
