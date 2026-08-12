import { describe, expect, it } from 'vitest'
import { replyLayout, replyPhase } from '../src/experience/replyLayout'

describe('reply galaxy layout', () => {
  it('provides seven unique, bounded message positions', () => {
    expect(replyLayout).toHaveLength(7)
    expect(new Set(replyLayout.map(({ x, y }) => `${x}:${y}`)).size).toBe(7)
    expect(replyLayout.every(({ x, y, scale }) => x >= 12 && x <= 88 && y >= 15 && y <= 84 && scale >= 0.82 && scale <= 1)).toBe(true)
  })

  it.each([[0, 'dusk'], [2, 'dusk'], [3, 'near'], [4, 'near'], [5, 'night'], [7, 'night']] as const)(
    'maps reply index %i to %s',
    (index, phase) => expect(replyPhase(index)).toBe(phase),
  )
})
