import { describe, expect, it } from 'vitest'
import { continuationReadyAt } from '../src/experience/manualProgression'

describe('manual chapter progression', () => {
  it('only exposes continuation after the current reveal has settled', () => {
    expect(continuationReadyAt(699, 700)).toBe(false)
    expect(continuationReadyAt(700, 700)).toBe(true)
    expect(continuationReadyAt(30_000, 700)).toBe(true)
  })
})
