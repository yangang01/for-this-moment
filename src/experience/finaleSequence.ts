export type FinaleStage = 'collapse' | 'flower' | 'core' | 'copy'

const stageMinimumMs: Record<FinaleStage, number> = {
  collapse: 900,
  flower: 1300,
  core: 1500,
  copy: 0,
}

export const finaleStageReadyAt = (stage: FinaleStage, elapsedMs: number) =>
  elapsedMs >= stageMinimumMs[stage]

export const nextFinaleStage = (stage: FinaleStage): FinaleStage =>
  stage === 'collapse' ? 'flower' : stage === 'flower' ? 'core' : 'copy'

export const responseCoreHoldProgress = (elapsedMs: number, durationMs = 1500) =>
  Math.max(0, Math.min(1, elapsedMs / Math.max(1, durationMs)))

export type ResponseCoreState = 'idle' | 'charging' | 'released'

export const responseCoreState = (progress: number): ResponseCoreState =>
  progress >= 1 ? 'released' : progress > 0 ? 'charging' : 'idle'
