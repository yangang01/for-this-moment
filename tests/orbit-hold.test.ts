import { describe, expect, it } from 'vitest'
import { holdProgressAt } from '../src/experience/orbitHold'

describe('orbit hold progress', () => {
  it('clamps a 1.4 second hold to a stable zero-to-one range', () => {
    expect(holdProgressAt(-10)).toBe(0)
    expect(holdProgressAt(700)).toBe(0.5)
    expect(holdProgressAt(1400)).toBe(1)
    expect(holdProgressAt(2200)).toBe(1)
  })
})
