export type HintLevel = 0 | 1 | 2 | 3

export const hintLevelAt = (elapsedMs: number): HintLevel =>
  elapsedMs >= 10_000 ? 3 : elapsedMs >= 5_000 ? 2 : elapsedMs >= 2_000 ? 1 : 0
