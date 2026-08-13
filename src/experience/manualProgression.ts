export const continuationReadyAt = (elapsedMs: number, minimumMs: number) =>
  elapsedMs >= Math.max(0, minimumMs)
