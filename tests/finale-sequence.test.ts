import { describe, expect, it } from 'vitest'
import { finaleStageAt, responseCoreHoldProgress, responseCoreState } from '../src/experience/finaleSequence'

describe('finale sequence', () => {
  it.each([[0, 'collapse'], [900, 'flower'], [3300, 'core'], [6100, 'copy']] as const)(
    'maps %i ms to %s',
    (elapsed, stage) => expect(finaleStageAt(elapsed)).toBe(stage),
  )

  it('clamps response-core hold progress to a complete 1.5 second gesture', () => {
    expect(responseCoreHoldProgress(750, 1500)).toBe(0.5)
    expect(responseCoreHoldProgress(1800, 1500)).toBe(1)
    expect(responseCoreHoldProgress(-30, 1500)).toBe(0)
  })

  it('describes the visual response-core state from hold progress', () => {
    expect(responseCoreState(0)).toBe('idle')
    expect(responseCoreState(0.5)).toBe('charging')
    expect(responseCoreState(1)).toBe('released')
  })
})
