import { useEffect, useRef, type ComponentRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { PLANETS, SUN_DATA } from '../data/planets'
import { planetWorldPositions, useSolarStore } from '../store/useSolarStore'

const OVERVIEW_POS = new THREE.Vector3(0, 42, 92)
const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 0)
const FLY_DURATION = 2.0 // Длительность кинематографичного перелёта (~2 сек)

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function CameraController() {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const { camera } = useThree()

  const selectedPlanetId = useSolarStore((s) => s.selectedPlanetId)
  const overviewTrigger = useSolarStore((s) => s.overviewTrigger)

  // Состояние анимации перелёта
  const isAnimatingRef = useRef(false)
  const progressRef = useRef(0)
  const startCamPosRef = useRef(new THREE.Vector3())
  const startTargetRef = useRef(new THREE.Vector3())
  const desiredOffsetRef = useRef(new THREE.Vector3())
  const prevTargetPosRef = useRef(new THREE.Vector3())

  const selectedBody =
    selectedPlanetId === SUN_DATA.id
      ? SUN_DATA
      : PLANETS.find((p) => p.id === selectedPlanetId) ?? null

  // Запуск кинематографичной интерполяции при смене выбранного объекта или возврате в обзор
  useEffect(() => {
    if (!controlsRef.current) return

    startCamPosRef.current.copy(camera.position)
    startTargetRef.current.copy(controlsRef.current.target)
    progressRef.current = 0
    isAnimatingRef.current = true

    if (selectedBody) {
      const targetPos = planetWorldPositions[selectedBody.id] ?? OVERVIEW_TARGET
      prevTargetPosRef.current.copy(targetPos)

      // Вычисляем кинематографичный ракурс сбоку-сверху, частично освещённый Солнцем
      const distMultiplier =
        selectedBody.id === 'saturn' ? 4.4 : selectedBody.id === 'sun' ? 3.5 : 3.4
      const dist = selectedBody.radius * distMultiplier

      const toSun = new THREE.Vector3(0, 0, 0).sub(targetPos)
      if (toSun.lengthSq() < 0.001) {
        toSun.set(0.5, 0.2, 1)
      }
      toSun.normalize()

      // Смещаем угол обзора на ~42° от направления на Солнце для объёмной светотени
      const side = new THREE.Vector3(-toSun.z, 0, toSun.x).normalize()
      desiredOffsetRef.current
        .copy(toSun)
        .multiplyScalar(0.68)
        .addScaledVector(side, 0.65)
        .add(new THREE.Vector3(0, 0.34, 0))
        .normalize()
        .multiplyScalar(dist)
    } else {
      prevTargetPosRef.current.copy(OVERVIEW_TARGET)
    }
  }, [selectedPlanetId, overviewTrigger, camera, selectedBody])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls) return

    if (selectedBody) {
      const livePos = planetWorldPositions[selectedBody.id] ?? OVERVIEW_TARGET

      if (isAnimatingRef.current) {
        progressRef.current = Math.min(1, progressRef.current + delta / FLY_DURATION)
        const eased = easeInOutCubic(progressRef.current)

        const goalCamPos = livePos.clone().add(desiredOffsetRef.current)
        camera.position.lerpVectors(startCamPosRef.current, goalCamPos, eased)
        controls.target.lerpVectors(startTargetRef.current, livePos, eased)

        if (progressRef.current >= 1) {
          isAnimatingRef.current = false
        }
      } else {
        // Плавно сопровождаем движущуюся планету, сохраняя свободное вращение OrbitControls
        const frameDelta = livePos.clone().sub(prevTargetPosRef.current)
        camera.position.add(frameDelta)
        controls.target.add(frameDelta)
      }

      prevTargetPosRef.current.copy(livePos)
    } else if (isAnimatingRef.current) {
      progressRef.current = Math.min(1, progressRef.current + delta / 1.8)
      const eased = easeInOutCubic(progressRef.current)

      camera.position.lerpVectors(startCamPosRef.current, OVERVIEW_POS, eased)
      controls.target.lerpVectors(startTargetRef.current, OVERVIEW_TARGET, eased)

      if (progressRef.current >= 1) {
        isAnimatingRef.current = false
      }
    }

    controls.update()
  })

  // Ограничения зума, чтобы камера не проваливалась внутрь планет
  const minDistance = selectedBody ? selectedBody.radius * 1.75 : 10
  const maxDistance = selectedBody ? Math.max(25, selectedBody.radius * 16) : 220

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.65}
      zoomSpeed={0.9}
      enablePan={!selectedBody}
      minDistance={minDistance}
      maxDistance={maxDistance}
      onStart={() => {
        // Если пользователь начал вращать камеру вручную во время перелёта — отдаём контроль сразу
        if (isAnimatingRef.current && !selectedBody) {
          isAnimatingRef.current = false
        }
      }}
    />
  )
}
