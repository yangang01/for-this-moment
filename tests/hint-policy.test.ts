import { describe, expect, it } from 'vitest'
import { hintLevelAt } from '../src/experience/hintPolicy'

describe('interaction hint policy', () => {
  it.each([[0, 0], [1999, 0], [2000, 1], [5000, 2], [10000, 3]])(
    'maps %i ms to level %i',
    (elapsed, level) => expect(hintLevelAt(elapsed)).toBe(level),
  )
})
