import { PLANETS, SUN_DATA } from '../data/planets'
import { useSolarStore } from '../store/useSolarStore'

// Боковая мини-навигация (слева на десктопе, компактная лента сверху на мобильных)
export function PlanetNav() {
  const selectedPlanetId = useSolarStore((s) => s.selectedPlanetId)
  const selectPlanet = useSolarStore((s) => s.selectPlanet)
  const setHoveredPlanet = useSolarStore((s) => s.setHoveredPlanet)

  const bodies = [
    { id: SUN_DATA.id, name: SUN_DATA.name, color: SUN_DATA.color },
    ...PLANETS.map((p) => ({ id: p.id, name: p.name, color: p.color })),
  ]

  return (
    <nav
      aria-label="Навигация по планетам"
      className="fixed z-20 left-3 right-3 top-16 sm:right-auto sm:left-5 sm:top-1/2 sm:-translate-y-1/2 flex sm:flex-col gap-1.5 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 pointer-events-auto"
    >
      <div className="flex sm:flex-col gap-1 p-1.5 rounded-2xl bg-slate-950/60 backdrop-blur-xl border border-white/10 shadow-2xl">
        {bodies.map((body) => {
          const isSelected = selectedPlanetId === body.id
          return (
            <button
              key={body.id}
              type="button"
              onClick={() => selectPlanet(body.id)}
              onMouseEnter={() => setHoveredPlanet(body.id)}
              onMouseLeave={() => setHoveredPlanet(null)}
              className={`group flex items-center gap-2.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-sky-500/20 text-white border border-sky-400/40 shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                  : 'text-slate-300/80 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform duration-200 group-hover:scale-125"
                style={{
                  backgroundColor: body.color,
                  boxShadow: isSelected ? `0 0 10px ${body.color}` : 'none',
                }}
              />
              <span className="tracking-wide">{body.name}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
