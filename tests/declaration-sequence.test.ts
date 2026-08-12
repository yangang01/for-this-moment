import { describe, expect, it } from 'vitest'
import { declarationFrameAt } from '../src/experience/declarationSequence'

describe('declaration typing sequence', () => {
  it('types, hesitates, deletes, and finally resolves to the approved sentence', () => {
    expect(declarationFrameAt(0)).toBe('')
    expect(declarationFrameAt(900)).toBe('我好像有点')
    expect(declarationFrameAt(1700)).toBe('我好像')
    expect(declarationFrameAt(3200)).toBe('我喜欢你')
  })
})
