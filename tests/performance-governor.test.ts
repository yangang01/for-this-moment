import { describe, expect, it } from 'vitest'
import { PerformanceGovernor, splitParticleBudget } from '../src/experience/PerformanceGovernor'

describe('performance governor', () => {
  it('degrades quality after sustained slow frames without removing content', () => {
    const governor = new PerformanceGovernor('high')
    for (let frame = 0; frame < 120; frame += 1) governor.recordFrame(35)
    expect(governor.tier).toBe('medium')
    expect(governor.particleCount).toBe(8000)
    for (let frame = 0; frame < 120; frame += 1) governor.recordFrame(42)
    expect(governor.tier).toBe('low')
    expect(governor.particleCount).toBe(4000)
  })

  it('distributes one total particle budget across three depth layers', () => {
    const layers = splitParticleBudget(16_000)
    expect(layers).toEqual([3200, 4800, 8000])
    expect(layers.reduce((sum, count) => sum + count, 0)).toBe(16_000)
  })
})
