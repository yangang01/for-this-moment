import { describe, expect, it } from 'vitest'
import { finaleStageReadyAt, nextFinaleStage, responseCoreHoldProgress, responseCoreState } from '../src/experience/finaleSequence'

describe('finale sequence', () => {
  it.each([
    ['collapse', 'flower'],
    ['flower', 'core'],
    ['core', 'copy'],
    ['copy', 'copy'],
  ] as const)('advances %s to %s only when requested', (stage, next) => {
    expect(nextFinaleStage(stage)).toBe(next)
  })

  it('marks each finale animation ready without advancing its stage', () => {
    expect(finaleStageReadyAt('collapse', 899)).toBe(false)
    expect(finaleStageReadyAt('collapse', 900)).toBe(true)
    expect(finaleStageReadyAt('flower', 1300)).toBe(true)
    expect(finaleStageReadyAt('core', 1500)).toBe(true)
  })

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
