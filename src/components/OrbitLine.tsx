import { useMemo } from 'react'
import { Line } from '@react-three/drei'
import { useSolarStore } from '../store/useSolarStore'

interface OrbitLineProps {
  planetId: string
  radius: number
  color: string
}

export function OrbitLine({ planetId, radius, color }: OrbitLineProps) {
  const selectedPlanetId = useSolarStore((s) => s.selectedPlanetId)
  const hoveredPlanetId = useSolarStore((s) => s.hoveredPlanetId)

  const isActive = selectedPlanetId === planetId || hoveredPlanetId === planetId

  const points = useMemo(() => {
    const segments = 160
    const pts: [number, number, number][] = []
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      pts.push([Math.cos(theta) * radius, 0, Math.sin(theta) * radius])
    }
    return pts
  }, [radius])

  return (
    <Line
      points={points}
      color={isActive ? color : '#475569'}
      lineWidth={isActive ? 1.5 : 0.75}
      transparent
      opacity={isActive ? 0.65 : 0.22}
    />
  )
}
