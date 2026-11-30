import { create } from 'zustand'
import * as THREE from 'three'
import { PLANETS } from '../data/planets'

// Мутабельный реестр мировых координат планет для 60fps-трекинга без лишних ререндеров React
export const planetWorldPositions: Record<string, THREE.Vector3> = {
  sun: new THREE.Vector3(0, 0, 0),
}
for (const p of PLANETS) {
  planetWorldPositions[p.id] = new THREE.Vector3(
    Math.cos(p.initialAngle) * p.orbitRadius,
    0,
    Math.sin(p.initialAngle) * p.orbitRadius
  )
}

interface SolarStoreState {
  /** Идентификатор выбранной планеты или null в режиме обзора */
  selectedPlanetId: string | null
  /** Идентификатор планеты под курсором */
  hoveredPlanetId: string | null
  /** Пауза орбитального движения */
  isPaused: boolean
  /** Множитель скорости времени */
  timeScale: number
  /** Прогресс генерации и загрузки ассетов (0–100) */
  loadingProgress: number
  /** Флаг готовности сцены */
  isReady: boolean
  /** Счётчик запросов возврата в обзор (чтобы сбрасывать камеру даже если уже в обзоре) */
  overviewTrigger: number

  selectPlanet: (id: string) => void
  goOverview: () => void
  nextPlanet: () => void
  prevPlanet: () => void
  setHoveredPlanet: (id: string | null) => void
  togglePause: () => void
  setTimeScale: (scale: number) => void
  setLoadingProgress: (progress: number) => void
  setReady: (ready: boolean) => void
}

export const useSolarStore = create<SolarStoreState>((set, get) => ({
  selectedPlanetId: null,
  hoveredPlanetId: null,
  isPaused: false,
  timeScale: 1,
  loadingProgress: 0,
  isReady: false,
  overviewTrigger: 0,

  selectPlanet: (id) => set({ selectedPlanetId: id }),

  goOverview: () =>
    set((state) => ({
      selectedPlanetId: null,
      overviewTrigger: state.overviewTrigger + 1,
    })),

  nextPlanet: () => {
    const { selectedPlanetId } = get()
    if (!selectedPlanetId) {
      set({ selectedPlanetId: PLANETS[0].id })
      return
    }
    const idx = PLANETS.findIndex((p) => p.id === selectedPlanetId)
    const nextIdx = (idx + 1) % PLANETS.length
    set({ selectedPlanetId: PLANETS[nextIdx].id })
  },

  prevPlanet: () => {
    const { selectedPlanetId } = get()
    if (!selectedPlanetId) {
      set({ selectedPlanetId: PLANETS[PLANETS.length - 1].id })
      return
    }
    const idx = PLANETS.findIndex((p) => p.id === selectedPlanetId)
    const prevIdx = (idx - 1 + PLANETS.length) % PLANETS.length
    set({ selectedPlanetId: PLANETS[prevIdx].id })
  },

  setHoveredPlanet: (id) => set({ hoveredPlanetId: id }),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
  setTimeScale: (scale) => set({ timeScale: scale }),
  setLoadingProgress: (progress) => set({ loadingProgress: progress }),
  setReady: (ready) => set({ isReady: ready }),
}))
