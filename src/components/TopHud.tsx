import { Pause, Play, RotateCcw } from 'lucide-react'
import { useSolarStore } from '../store/useSolarStore'

const SPEED_OPTIONS = [0.5, 1, 2, 5]

export function TopHud() {
  const selectedPlanetId = useSolarStore((s) => s.selectedPlanetId)
  const isPaused = useSolarStore((s) => s.isPaused)
  const timeScale = useSolarStore((s) => s.timeScale)
  const goOverview = useSolarStore((s) => s.goOverview)
  const togglePause = useSolarStore((s) => s.togglePause)
  const setTimeScale = useSolarStore((s) => s.setTimeScale)

  return (
    <>
      {/* Верхняя панель управления */}
      <header className="fixed z-20 top-3 left-3 right-3 sm:top-5 sm:left-5 sm:right-5 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-slate-950/60 backdrop-blur-xl border border-white/10 pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]" />
          <span className="font-display text-xs sm:text-sm tracking-[0.18em] uppercase text-white">
            Solar System <span className="text-sky-400 hidden sm:inline">// 3D</span>
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          {selectedPlanetId && (
            <button
              type="button"
              onClick={goOverview}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 backdrop-blur-xl border border-sky-400/30 text-xs font-medium text-sky-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Назад в обзор</span>
              <span className="sm:hidden">Обзор</span>
            </button>
          )}

          {/* Пауза и скорость времени */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/60 backdrop-blur-xl border border-white/10">
            <button
              type="button"
              onClick={togglePause}
              aria-label={isPaused ? 'Продолжить' : 'Пауза'}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-sky-400" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            <div className="hidden sm:flex items-center gap-0.5 pr-1">
              {SPEED_OPTIONS.map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setTimeScale(speed)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    timeScale === speed && !isPaused
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Подсказка по управлению в режиме обзора */}
      {!selectedPlanetId && (
        <div className="fixed z-10 bottom-4 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-3 px-4 py-2 rounded-full bg-slate-950/50 backdrop-blur-md border border-white/10 text-[11px] text-slate-300/80 pointer-events-none whitespace-nowrap">
          <span>Клик по планете — приближение</span>
          <span className="text-slate-600">•</span>
          <span>Мышь — вращение и зум</span>
          <span className="text-slate-600">•</span>
          <span>Esc — обзор</span>
        </div>
      )}
    </>
  )
}
