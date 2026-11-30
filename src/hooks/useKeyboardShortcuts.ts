import { useEffect } from 'react'
import { useSolarStore } from '../store/useSolarStore'

// Горячие клавиши: Esc — обзор, стрелки — переключение планет, Пробел — пауза
export function useKeyboardShortcuts() {
  const goOverview = useSolarStore((s) => s.goOverview)
  const nextPlanet = useSolarStore((s) => s.nextPlanet)
  const prevPlanet = useSolarStore((s) => s.prevPlanet)
  const togglePause = useSolarStore((s) => s.togglePause)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }
      if (e.key === 'Escape') {
        goOverview()
      } else if (e.key === 'ArrowRight') {
        nextPlanet()
      } else if (e.key === 'ArrowLeft') {
        prevPlanet()
      } else if (e.code === 'Space') {
        e.preventDefault()
        togglePause()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goOverview, nextPlanet, prevPlanet, togglePause])
}
