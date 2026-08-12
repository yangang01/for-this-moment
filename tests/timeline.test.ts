import { describe, expect, it, vi } from 'vitest'
import { CinematicTimeline } from '../src/experience/CinematicTimeline'

describe('cinematic timeline', () => {
  it('cancels pending cues when a chapter exits', () => {
    vi.useFakeTimers()
    const calls: string[] = []
    const timeline = new CinematicTimeline()
    timeline.schedule(500, () => calls.push('late'))
    timeline.cancel()
    vi.advanceTimersByTime(600)
    expect(calls).toEqual([])
    vi.useRealTimers()
  })
})
