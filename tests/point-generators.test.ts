import { describe, expect, it } from 'vitest'
import { createResponseCorePoints } from '../src/particles/pointGenerators'

describe('response core point generator', () => {
  it('mixes a dense inner core with wider orbital points', () => {
    const points = createResponseCorePoints(120, () => 0.5)
    const radii = Array.from({ length: 120 }, (_, index) =>
      Math.hypot(points[index * 3], points[index * 3 + 1]))

    expect(points).toHaveLength(360)
    expect(Math.min(...radii)).toBeLessThan(0.8)
    expect(Math.max(...radii)).toBeGreaterThan(3)
  })
})
