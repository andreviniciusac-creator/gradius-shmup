import type { StageSegment } from '@/types/boss'

/**
 * Decouples stage FSM from Zustand.
 * Systems call this bridge; the store (or tests) bind real implementations at boot.
 */

export interface StageMetaPayload {
  stage: number
  stageName: string
  stageCodename: string
  segment: StageSegment
  bossName: string | null
  bossHp: number
  bossMaxHp: number
}

export interface StageBridge {
  setBanner: (text: string, sub: string, visible: boolean) => void
  setStageMeta: (meta: StageMetaPayload) => void
  setBossHp: (hp: number, maxHp: number) => void
  addScore: (amount: number) => void
  capsulesCollected: () => void
  setPhaseVictory: () => void
  /** Fired when a new wave segment starts (incl. stage advance). */
  onWaveStart: () => void
}

const noop: StageBridge = {
  setBanner: () => undefined,
  setStageMeta: () => undefined,
  setBossHp: () => undefined,
  addScore: () => undefined,
  capsulesCollected: () => undefined,
  setPhaseVictory: () => undefined,
  onWaveStart: () => undefined,
}

let bridge: StageBridge = { ...noop }

export function bindStageBridge(partial: Partial<StageBridge>): void {
  bridge = { ...bridge, ...partial }
}

export function resetStageBridge(): void {
  bridge = { ...noop }
}

/** Stable API used by stageSystem (never imports Zustand). */
export const stageBridge: StageBridge = {
  setBanner: (text, sub, visible) => bridge.setBanner(text, sub, visible),
  setStageMeta: (meta) => bridge.setStageMeta(meta),
  setBossHp: (hp, maxHp) => bridge.setBossHp(hp, maxHp),
  addScore: (amount) => bridge.addScore(amount),
  capsulesCollected: () => bridge.capsulesCollected(),
  setPhaseVictory: () => bridge.setPhaseVictory(),
  onWaveStart: () => bridge.onWaveStart(),
}
