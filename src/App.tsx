import { useEffect } from 'react'
import { useSolarStore } from './store/useSolarStore'
import { preloadAllTextures } from './utils/proceduralTextures'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { SolarSystemScene } from './scenes/SolarSystemScene'
import { LoadingScreen } from './components/LoadingScreen'
import { TopHud } from './components/TopHud'
import { PlanetNav } from './components/PlanetNav'
import { PlanetInfoPanel } from './components/PlanetInfoPanel'

export function App() {
  const setLoadingProgress = useSolarStore((s) => s.setLoadingProgress)
  const setReady = useSolarStore((s) => s.setReady)
  const isReady = useSolarStore((s) => s.isReady)

  useKeyboardShortcuts()

  useEffect(() => {
    let mounted = true
    preloadAllTextures((progress) => {
      if (mounted) {
        setLoadingProgress(progress)
      }
    }).then(() => {
      if (mounted) {
        // Небольшая задержка для плавного завершения анимации прогресса
        setTimeout(() => {
          if (mounted) setReady(true)
        }, 250)
      }
    })
    return () => {
      mounted = false
    }
  }, [setLoadingProgress, setReady])

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#020308]">
      <SolarSystemScene />
      {isReady && (
        <>
          <TopHud />
          <PlanetNav />
          <PlanetInfoPanel />
        </>
      )}
      <LoadingScreen />
    </main>
  )
}

export default App
