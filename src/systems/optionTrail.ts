import { OPTION_CONFIG } from '@/constants/playfield'

export interface TrailSample {
  x: number
  y: number
}

/**
 * Fixed-capacity ring buffer of ship positions for Gradius-style Options.
 * Options sit at delayed samples along the path the ship already flew.
 */
export class OptionTrail {
  private readonly capacity: number
  private readonly samples: TrailSample[]
  private head = 0
  private filled = 0
  private accum = 0
  private readonly sampleInterval: number

  constructor() {
    this.capacity = Math.ceil(
      OPTION_CONFIG.trailSeconds * OPTION_CONFIG.sampleRate,
    )
    this.samples = Array.from({ length: this.capacity }, () => ({ x: 0, y: 0 }))
    this.sampleInterval = 1 / OPTION_CONFIG.sampleRate
  }

  reset(x: number, y: number): void {
    this.head = 0
    this.filled = this.capacity
    this.accum = 0
    for (let i = 0; i < this.capacity; i++) {
      this.samples[i].x = x
      this.samples[i].y = y
    }
  }

  push(x: number, y: number, delta: number): void {
    this.accum += delta
    while (this.accum >= this.sampleInterval) {
      this.accum -= this.sampleInterval
      this.samples[this.head].x = x
      this.samples[this.head].y = y
      this.head = (this.head + 1) % this.capacity
      this.filled = Math.min(this.capacity, this.filled + 1)
    }
  }

  /**
   * Sample delayed position for option index `optionIndex` (0 = closest).
   */
  getDelayed(optionIndex: number, fallbackX: number, fallbackY: number): TrailSample {
    if (this.filled === 0) {
      return { x: fallbackX, y: fallbackY }
    }

    const lag = (optionIndex + 1) * OPTION_CONFIG.spacingSamples
    const idx =
      (this.head - 1 - Math.min(lag, this.filled - 1) + this.capacity * 4) %
      this.capacity

    return this.samples[idx]
  }
}
