export type QualityTier = 'high' | 'medium' | 'low'

const PARTICLE_COUNTS: Record<QualityTier, number> = {
  high: 16_000,
  medium: 8_000,
  low: 4_000,
}

export function splitParticleBudget(total: number): [number, number, number] {
  const foreground = Math.floor(total * 0.2)
  const middle = Math.floor(total * 0.3)
  return [foreground, middle, total - foreground - middle]
}

export class PerformanceGovernor {
  private slowFrames = 0

  constructor(public tier: QualityTier = 'high') {}

  get particleCount() { return PARTICLE_COUNTS[this.tier] }
  get postProcessing() { return this.tier === 'high' }

  recordFrame(frameMs: number) {
    this.slowFrames = frameMs > 28 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 2)
    if (this.slowFrames < 120 || this.tier === 'low') return false
    this.slowFrames = 0
    this.tier = this.tier === 'high' ? 'medium' : 'low'
    return true
  }
}
