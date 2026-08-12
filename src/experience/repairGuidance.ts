export function getRepairGuidance(fixedCount: number) {
  const count = Math.max(0, Math.min(5, fixedCount))
  if (count === 5) return { progress: '5 / 5', instruction: '星轨恢复了', complete: true, revealedLineCount: 5 }
  if (count === 0) return { progress: '0 / 5', instruction: '拖动白色星星，对准金色光圈', complete: false, revealedLineCount: 0 }
  return { progress: `${count} / 5`, instruction: `很好，再送回 ${5 - count} 颗星星`, complete: false, revealedLineCount: count }
}
