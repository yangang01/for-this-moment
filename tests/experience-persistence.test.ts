import { describe, expect, it } from 'vitest'
import { createExperience } from '../src/experience/experienceMachine'
import { restoreExperience } from '../src/experience/experiencePersistence'

describe('experience persistence', () => {
  it('rejects invalid or obsolete stored state', () => {
    expect(restoreExperience('{bad json')).toEqual(createExperience())
    expect(restoreExperience(JSON.stringify({ act: 'unknown' }))).toEqual(createExperience())
  })

  it('restores a valid six-chapter state', () => {
    const state = { ...createExperience(), act: 'confession' as const, replyIndex: 4, orbitHeld: true }
    expect(restoreExperience(JSON.stringify(state))).toEqual(state)
  })

  it('accepts the expanded reply range and rejects values beyond it', () => {
    const valid = { ...createExperience(), act: 'replies' as const, replyIndex: 7 }
    const invalid = { ...valid, replyIndex: 8 }
    expect(restoreExperience(JSON.stringify(valid))).toEqual(valid)
    expect(restoreExperience(JSON.stringify(invalid))).toEqual(createExperience())
  })
})
