import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSolarStore } from '../store/useSolarStore'

const ASTEROID_COUNT = 850

// Пояс астероидов между Марсом и Юпитером на базе InstancedMesh для 60fps
export function AsteroidBelt() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const isPaused = useSolarStore((s) => s.isPaused)
  const timeScale = useSolarStore((s) => s.timeScale)

  const transforms = useMemo(() => {
    const items: {
      position: THREE.Vector3
      rotation: THREE.Euler
      scale: THREE.Vector3
    }[] = []

    for (let i = 0; i < ASTEROID_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 33 + Math.random() * 4.2
      const y = (Math.random() - 0.5) * 1.4
      const s = 0.04 + Math.random() * 0.11

      items.push({
        position: new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
        rotation: new THREE.Euler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        ),
        scale: new THREE.Vector3(s, s * (0.7 + Math.random() * 0.6), s * (0.7 + Math.random() * 0.6)),
      })
    }
    return items
  }, [])

  useEffect(() => {
    if (!meshRef.current) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < ASTEROID_COUNT; i++) {
      const t = transforms[i]
      dummy.position.copy(t.position)
      dummy.rotation.copy(t.rotation)
      dummy.scale.copy(t.scale)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [transforms])

  useFrame((_, delta) => {
    if (meshRef.current && !isPaused) {
      meshRef.current.rotation.y += delta * 0.022 * timeScale
    }
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, ASTEROID_COUNT]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#78716c" roughness={0.92} metalness={0.08} />
    </instancedMesh>
  )
}
