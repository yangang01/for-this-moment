import { describe, expect, it } from 'vitest'
import { getRepairGuidance } from '../src/experience/repairGuidance'

describe('repair guidance', () => {
  it('gives a clear action and progress before completion', () => {
    expect(getRepairGuidance(0)).toEqual({ progress: '0 / 5', instruction: '拖动白色星星，对准金色光圈', complete: false, revealedLineCount: 0 })
    expect(getRepairGuidance(2)).toEqual({ progress: '2 / 5', instruction: '很好，再送回 3 颗星星', complete: false, revealedLineCount: 2 })
    expect(getRepairGuidance(3)).toMatchObject({ progress: '3 / 5', revealedLineCount: 3 })
  })

  it('announces the story transition after all stars return', () => {
    expect(getRepairGuidance(5)).toEqual({ progress: '5 / 5', instruction: '星轨恢复了', complete: true, revealedLineCount: 5 })
  })
})
