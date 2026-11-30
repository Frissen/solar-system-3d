import { ChevronLeft, ChevronRight, Globe2, Orbit, Thermometer, Clock, Compass } from 'lucide-react'
import { PLANETS, SUN_DATA } from '../data/planets'
import { useSolarStore } from '../store/useSolarStore'

export function PlanetInfoPanel() {
  const selectedPlanetId = useSolarStore((s) => s.selectedPlanetId)
  const goOverview = useSolarStore((s) => s.goOverview)
  const nextPlanet = useSolarStore((s) => s.nextPlanet)
  const prevPlanet = useSolarStore((s) => s.prevPlanet)

  if (!selectedPlanetId) return null

  const body =
    selectedPlanetId === SUN_DATA.id
      ? SUN_DATA
      : PLANETS.find((p) => p.id === selectedPlanetId)

  if (!body) return null

  return (
    <aside className="fixed z-20 bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[360px] pointer-events-auto">
      <div className="rounded-2xl bg-slate-950/70 backdrop-blur-xl border border-white/10 p-4 sm:p-5 shadow-2xl text-slate-100">
        {/* Заголовок планеты */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: body.color,
                  boxShadow: `0 0 12px ${body.color}`,
                }}
              />
              <span className="text-[11px] uppercase tracking-widest text-sky-400/90 font-medium">
                {body.type}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-wider text-white">
              {body.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={goOverview}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            Обзор
          </button>
        </div>

        {/* Описание */}
        <p className="text-xs sm:text-[13px] leading-relaxed text-slate-300/90 mb-4">
          {body.info.description}
        </p>

        {/* Характеристики */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="rounded-xl bg-white/[0.04] border border-white/5 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 mb-0.5">
              <Globe2 className="w-3 h-3 text-sky-400" />
              Диаметр
            </div>
            <div className="text-xs font-medium text-white">{body.info.diameter}</div>
          </div>

          <div className="rounded-xl bg-white/[0.04] border border-white/5 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 mb-0.5">
              <Compass className="w-3 h-3 text-amber-400" />
              От Солнца
            </div>
            <div className="text-xs font-medium text-white">{body.info.distanceFromSun}</div>
          </div>

          <div className="rounded-xl bg-white/[0.04] border border-white/5 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 mb-0.5">
              <Orbit className="w-3 h-3 text-cyan-400" />
              Год (орбита)
            </div>
            <div className="text-xs font-medium text-white">{body.info.orbitalPeriod}</div>
          </div>

          <div className="rounded-xl bg-white/[0.04] border border-white/5 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 mb-0.5">
              <Clock className="w-3 h-3 text-indigo-400" />
              Сутки
            </div>
            <div className="text-xs font-medium text-white">{body.info.dayLength}</div>
          </div>

          <div className="col-span-2 rounded-xl bg-white/[0.04] border border-white/5 p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
              <Thermometer className="w-3 h-3 text-rose-400" />
              Температура
            </div>
            <div className="text-xs font-medium text-white">{body.info.temperature}</div>
          </div>
        </div>

        {/* Кнопки переключения планет */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevPlanet}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Предыдущая
          </button>
          <button
            type="button"
            onClick={nextPlanet}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-xs font-medium text-sky-100 transition-colors cursor-pointer"
          >
            Следующая
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
