import { useSolarStore } from '../store/useSolarStore'

export function LoadingScreen() {
  const loadingProgress = useSolarStore((s) => s.loadingProgress)
  const isReady = useSolarStore((s) => s.isReady)

  if (isReady) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#020308] text-slate-100 px-6">
      {/* Орбитальный индикатор загрузки */}
      <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-sky-500/20" />
        <div className="absolute inset-0 rounded-full border-t-2 border-sky-400 animate-spin" />
        <div
          className="absolute inset-3 rounded-full border-b-2 border-amber-400/80 animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '1.6s' }}
        />
        <div className="w-4 h-4 rounded-full bg-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.9)]" />
      </div>

      <h1 className="font-display text-xl sm:text-2xl tracking-[0.22em] uppercase text-white mb-2 text-center">
        Солнечная система
      </h1>
      <p className="text-xs sm:text-sm text-slate-400 tracking-wider mb-6 text-center">
        Инициализация 3D-сцены и планетарных поверхностей...
      </p>

      {/* Полоса прогресса */}
      <div className="w-64 sm:w-80 h-1.5 bg-slate-800/80 rounded-full overflow-hidden border border-white/5">
        <div
          className="h-full bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-300 transition-all duration-200 ease-out"
          style={{ width: `${loadingProgress}%` }}
        />
      </div>
      <span className="mt-3 font-display text-xs tracking-widest text-sky-400">
        {loadingProgress}%
      </span>
    </div>
  )
}
