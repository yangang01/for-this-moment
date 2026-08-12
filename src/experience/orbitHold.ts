export const ORBIT_HOLD_DURATION = 1400

export const holdProgressAt = (elapsedMs: number) =>
  Math.max(0, Math.min(1, elapsedMs / ORBIT_HOLD_DURATION))
