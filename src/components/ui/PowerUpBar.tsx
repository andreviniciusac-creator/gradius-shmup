import { useMemo } from 'react'

import { POWER_UP_DEFINITIONS } from '@/constants/powerUps'
import { useGameStore } from '@/store/useGameStore'
import type { PowerUpDefinition, PowerUpIndex } from '@/types/powerUp'

interface SlotProps {
  definition: PowerUpDefinition
  isSelected: boolean
  level: number
}

function PowerUpSlot({ definition, isSelected, level }: SlotProps) {
  const isMaxed = level >= definition.maxLevel

  const dynamicStyle = useMemo(() => {
    if (!isSelected) {
      return {
        borderColor: 'rgba(148, 163, 184, 0.25)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      } as const
    }

    return {
      borderColor: definition.neon,
      color: definition.neon,
      boxShadow: [
        `0 0 8px ${definition.neonSoft}`,
        `0 0 22px ${definition.neonSoft}`,
        `0 0 42px ${definition.neonSoft}`,
        `inset 0 0 18px ${definition.neonSoft}`,
        `inset 0 1px 0 rgba(255,255,255,0.35)`,
      ].join(', '),
    } as const
  }, [definition.neon, definition.neonSoft, isSelected])

  return (
    <div
      role="listitem"
      aria-current={isSelected ? 'true' : undefined}
      aria-label={`${definition.label}${isSelected ? ', selected' : ''}${level > 0 ? `, level ${level}` : ''}`}
      className={[
        'group relative flex min-w-0 flex-1 flex-col items-center justify-center',
        'overflow-hidden rounded-md border px-1.5 py-2 sm:px-2 sm:py-2.5',
        'bg-slate-950/40 backdrop-blur-md',
        'transition-all duration-300 ease-out',
        isSelected
          ? 'z-10 scale-[1.06] animate-power-pulse'
          : 'scale-100 opacity-80 hover:opacity-95',
        isMaxed && !isSelected ? 'opacity-55' : '',
      ].join(' ')}
      style={dynamicStyle}
    >
      {/* Acrylic light refraction strip */}
      <span
        aria-hidden
        className={[
          'pointer-events-none absolute inset-x-0 top-0 h-px',
          'bg-gradient-to-r from-transparent via-white/50 to-transparent',
          'transition-opacity duration-300',
          isSelected ? 'opacity-100' : 'opacity-40',
        ].join(' ')}
      />

      {/* Scanning hologram sheen */}
      <span
        aria-hidden
        className={[
          'pointer-events-none absolute inset-0',
          'bg-gradient-to-b from-cyan-300/10 via-transparent to-transparent',
          'transition-opacity duration-300',
          isSelected ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />

      <span
        className={[
          'relative font-mono text-[0.55rem] font-bold tracking-[0.18em] sm:text-[0.65rem]',
          'transition-colors duration-300',
          isSelected ? '' : 'text-slate-300/90',
        ].join(' ')}
        style={isSelected ? { color: definition.neon, textShadow: `0 0 12px ${definition.neonSoft}` } : undefined}
      >
        {definition.shortLabel}
      </span>

      {/* Level pips — ready for ship systems to read the same store */}
      <div className="relative mt-1.5 flex gap-0.5" aria-hidden>
        {Array.from({ length: definition.maxLevel }, (_, i) => (
          <span
            key={i}
            className={[
              'h-1 w-1.5 rounded-[1px] transition-all duration-300',
              i < level
                ? 'bg-current shadow-[0_0_6px_currentColor]'
                : 'bg-slate-600/50',
            ].join(' ')}
            style={i < level ? { color: definition.neon } : undefined}
          />
        ))}
      </div>

      {/* Selection index badge (classic Gradius feel) */}
      <span
        className={[
          'absolute left-1 top-1 font-mono text-[0.5rem] tabular-nums',
          'transition-all duration-300',
          isSelected ? 'opacity-100' : 'opacity-30 text-slate-500',
        ].join(' ')}
        style={isSelected ? { color: definition.neon } : undefined}
      >
        {definition.index}
      </span>
    </div>
  )
}

/**
 * Holographic acrylic power bar overlaid on the 3D canvas (DOM / 2D layer).
 * Pure presentation — all selection logic lives in `useGameStore`.
 */
export function PowerUpBar() {
  const currentPowerUpIndex = useGameStore((s) => s.currentPowerUpIndex)
  const powerUpLevels = useGameStore((s) => s.powerUpLevels)

  const selectedId =
    currentPowerUpIndex === -1
      ? null
      : POWER_UP_DEFINITIONS[currentPowerUpIndex as PowerUpIndex].id

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-4 sm:px-6 sm:pb-6"
      data-hud="power-up-bar"
    >
      <div
        role="list"
        aria-label="Power-up selection bar"
        className={[
          'relative w-full max-w-3xl',
          'rounded-xl border border-cyan-400/25',
          'bg-gradient-to-b from-slate-900/75 via-slate-950/80 to-black/85',
          'px-2 py-2 shadow-[0_0_40px_rgba(34,211,238,0.12),inset_0_1px_0_rgba(255,255,255,0.08)]',
          'backdrop-blur-xl',
          'ring-1 ring-inset ring-white/5',
        ].join(' ')}
      >
        {/* Top acrylic edge highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent"
        />

        {/* Ambient hologram scanline */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl opacity-30"
        >
          <div className="hologram-scan absolute inset-x-0 h-8 bg-gradient-to-b from-cyan-400/15 to-transparent" />
        </div>

        <div className="relative mb-1.5 flex items-center justify-between px-1">
          <span className="font-mono text-[0.55rem] tracking-[0.35em] text-cyan-300/70 sm:text-[0.6rem]">
            POWER SELECT
          </span>
          <span className="font-mono text-[0.55rem] tracking-widest text-slate-400/80 sm:text-[0.6rem]">
            {selectedId ? (
              <span className="text-cyan-200/90 transition-colors duration-300">
                LOCK · {selectedId.toUpperCase()}
              </span>
            ) : (
              <span className="text-slate-500">STANDBY</span>
            )}
          </span>
        </div>

        <div className="relative flex gap-1.5 sm:gap-2">
          {POWER_UP_DEFINITIONS.map((definition) => (
            <PowerUpSlot
              key={definition.id}
              definition={definition}
              isSelected={currentPowerUpIndex === definition.index}
              level={powerUpLevels[definition.id]}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default PowerUpBar
