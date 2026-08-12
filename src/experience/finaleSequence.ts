export type FinaleStage = 'collapse' | 'flower' | 'core' | 'copy'

export const finaleStageAt = (elapsedMs: number): FinaleStage =>
  elapsedMs >= 6100 ? 'copy' : elapsedMs >= 3300 ? 'core' : elapsedMs >= 900 ? 'flower' : 'collapse'

export const responseCoreHoldProgress = (elapsedMs: number, durationMs = 1500) =>
  Math.max(0, Math.min(1, elapsedMs / Math.max(1, durationMs)))

export type ResponseCoreState = 'idle' | 'charging' | 'released'

export const responseCoreState = (progress: number): ResponseCoreState =>
  progress >= 1 ? 'released' : progress > 0 ? 'charging' : 'idle'
