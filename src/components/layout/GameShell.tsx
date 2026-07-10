import { GameCanvas } from '@/components/canvas/GameCanvas'
import { PowerUpBar } from '@/components/ui/PowerUpBar'
import { StageHud } from '@/components/ui/StageHud'
import { useGameInput } from '@/hooks/useGameInput'
import { useGameStore } from '@/store/useGameStore'

/**
 * Full-viewport game shell:
 * - Layer 0: R3F WebGL canvas
 * - Layer 1: Stage/Boss HUD + power bar
 */
export function GameShell() {
  useGameInput()

  const score = useGameStore((s) => s.score)
  const lives = useGameStore((s) => s.lives)
  const phase = useGameStore((s) => s.phase)
  const levels = useGameStore((s) => s.powerUpLevels)

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#02040a] text-slate-100 select-none">
      <GameCanvas />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="rounded-lg border border-cyan-400/20 bg-slate-950/50 px-3 py-2 backdrop-blur-md">
          <p className="font-mono text-[0.55rem] tracking-[0.35em] text-cyan-400/70">
            SCORE
          </p>
          <p className="font-mono text-lg tabular-nums tracking-wider text-cyan-100 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]">
            {score.toString().padStart(8, '0')}
          </p>
        </div>

        <div className="rounded-lg border border-cyan-400/20 bg-slate-950/50 px-3 py-2 text-right backdrop-blur-md">
          <p className="font-mono text-[0.55rem] tracking-[0.35em] text-cyan-400/70">
            LIVES · {phase.toUpperCase()}
          </p>
          <p className="font-mono text-lg tabular-nums tracking-widest text-rose-300/90">
            {'◆'.repeat(Math.max(0, lives)) || '—'}
          </p>
        </div>
      </header>

      <StageHud />

      {phase === 'paused' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
          <div className="rounded-xl border border-cyan-400/30 bg-slate-950/80 px-10 py-6 text-center shadow-[0_0_40px_rgba(34,211,238,0.2)]">
            <p className="font-mono text-xs tracking-[0.45em] text-cyan-300/80">
              SYSTEM
            </p>
            <p className="mt-2 font-mono text-3xl tracking-[0.2em] text-cyan-100">
              PAUSED
            </p>
            <p className="mt-3 font-mono text-[0.65rem] text-slate-400">
              P / ESC — resume
            </p>
          </div>
        </div>
      )}

      {phase === 'gameover' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-[3px]">
          <div className="rounded-xl border border-rose-400/35 bg-slate-950/85 px-12 py-8 text-center shadow-[0_0_50px_rgba(244,63,94,0.25)]">
            <p className="font-mono text-xs tracking-[0.45em] text-rose-300/80">
              SIGNAL LOST
            </p>
            <p className="mt-2 font-mono text-3xl tracking-[0.18em] text-rose-100">
              GAME OVER
            </p>
            <p className="mt-4 font-mono text-sm tabular-nums tracking-wider text-cyan-200/90">
              SCORE {score.toString().padStart(8, '0')}
            </p>
            <p className="mt-4 font-mono text-[0.65rem] text-slate-400">
              R — reinitialize run
            </p>
          </div>
        </div>
      )}

      {phase === 'victory' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/55 backdrop-blur-[3px]">
          <div className="rounded-xl border border-cyan-300/40 bg-slate-950/85 px-12 py-8 text-center shadow-[0_0_60px_rgba(34,211,238,0.28)]">
            <p className="font-mono text-xs tracking-[0.45em] text-cyan-300/85">
              ORBITAL CLEAR
            </p>
            <p className="mt-2 font-mono text-3xl tracking-[0.18em] text-cyan-50">
              VICTORY
            </p>
            <p className="mt-4 font-mono text-sm tabular-nums tracking-wider text-amber-200/90">
              FINAL SCORE {score.toString().padStart(8, '0')}
            </p>
            <p className="mt-4 font-mono text-[0.65rem] text-slate-400">
              R — new mission
            </p>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-[0.6rem] leading-relaxed text-slate-400 backdrop-blur-sm lg:block">
        <p className="mb-1 tracking-[0.25em] text-cyan-400/80">INPUT</p>
        <p>
          <span className="text-cyan-200">WASD</span> — move
        </p>
        <p>
          <span className="text-cyan-200">Z</span> / Space — fire
        </p>
        <p>
          <span className="text-cyan-200">Enter</span> — power
        </p>
        <p>
          <span className="text-rose-300">●</span> red pill — power
        </p>
        <p>
          <span className="text-cyan-200">C</span> — force capsule
        </p>
        <p>
          <span className="text-cyan-200">F9</span> — skip wave
        </p>
        <p className="mt-2 text-slate-500">
          SPD {levels.speed} · OPT {levels.option} · SHD {levels.shield}
        </p>
      </div>

      <PowerUpBar />
    </div>
  )
}

export default GameShell
