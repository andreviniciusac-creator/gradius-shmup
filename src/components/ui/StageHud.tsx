import { useGameStore } from '@/store/useGameStore'

/**
 * Stage chip + boss HP. Banners sit near the top (not a full-screen center box).
 */
export function StageHud() {
  const stage = useGameStore((s) => s.stage)
  const stageName = useGameStore((s) => s.stageName)
  const stageCodename = useGameStore((s) => s.stageCodename)
  const segment = useGameStore((s) => s.segment)
  const bossName = useGameStore((s) => s.bossName)
  const bossHp = useGameStore((s) => s.bossHp)
  const bossMaxHp = useGameStore((s) => s.bossMaxHp)
  const bannerText = useGameStore((s) => s.bannerText)
  const bannerSub = useGameStore((s) => s.bannerSub)
  const bannerVisible = useGameStore((s) => s.bannerVisible)

  const bossActive =
    (segment === 'boss' ||
      segment === 'boss_intro' ||
      segment === 'boss_death') &&
    bossMaxHp > 0

  const hpRatio = bossMaxHp > 0 ? Math.max(0, bossHp / bossMaxHp) : 0

  const warningPulse =
    segment === 'warning' || segment === 'boss_intro'

  return (
    <>
      {/* Stage chip — top center */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2 sm:top-5">
        <div className="rounded-lg border border-cyan-400/25 bg-slate-950/55 px-4 py-1.5 text-center backdrop-blur-md">
          <p className="font-mono text-[0.55rem] tracking-[0.4em] text-cyan-400/75">
            {stageCodename}
          </p>
          <p className="font-mono text-xs tracking-[0.2em] text-cyan-100/95 sm:text-sm">
            {stageName}
          </p>
          <p className="mt-0.5 font-mono text-[0.5rem] tracking-widest text-slate-500">
            {stage}/4 · {segment.replace('_', ' ').toUpperCase()}
          </p>
        </div>
      </div>

      {/* Boss HP */}
      {bossActive && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center px-6 sm:top-[4.5rem]">
          <div className="w-full max-w-xl">
            <div className="mb-1 flex items-end justify-between px-0.5">
              <span className="font-mono text-[0.6rem] tracking-[0.25em] text-rose-300/90">
                {bossName ?? 'BOSS'}
              </span>
              <span className="font-mono text-[0.55rem] tabular-nums text-slate-400">
                {Math.ceil(bossHp)} / {bossMaxHp}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-sm border border-rose-400/30 bg-black/50 shadow-[0_0_20px_rgba(244,63,94,0.15)]">
              <div
                className="h-full rounded-sm bg-gradient-to-r from-rose-600 via-orange-400 to-amber-300 transition-[width] duration-150 ease-out"
                style={{
                  width: `${hpRatio * 100}%`,
                  boxShadow: '0 0 12px rgba(251, 146, 60, 0.65)',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Event banners — top third, not covering the ship */}
      {bannerVisible && (
        <div className="pointer-events-none absolute inset-x-0 top-[18%] z-[25] flex justify-center px-4">
          <div
            className={[
              'rounded-lg border px-8 py-3 text-center backdrop-blur-md',
              'bg-slate-950/75 shadow-[0_0_40px_rgba(34,211,238,0.15)]',
              warningPulse
                ? 'border-rose-400/50 animate-pulse'
                : 'border-cyan-400/30',
            ].join(' ')}
          >
            <p
              className={[
                'font-mono text-xl tracking-[0.22em] sm:text-2xl',
                warningPulse ? 'text-rose-200' : 'text-cyan-100',
              ].join(' ')}
            >
              {bannerText}
            </p>
            <p className="mt-1 font-mono text-[0.6rem] tracking-[0.3em] text-slate-400">
              {bannerSub}
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default StageHud
