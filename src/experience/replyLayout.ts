export const replyLayout = [
  { x: 75, y: 24, scale: 1 },
  { x: 28, y: 29, scale: 0.9 },
  { x: 82, y: 48, scale: 0.88 },
  { x: 18, y: 53, scale: 0.94 },
  { x: 70, y: 70, scale: 0.86 },
  { x: 35, y: 78, scale: 0.9 },
  { x: 50, y: 18, scale: 0.84 },
] as const

export type ReplyPhase = 'dusk' | 'near' | 'night'

export const replyPhase = (index: number): ReplyPhase =>
  index < 3 ? 'dusk' : index < 5 ? 'near' : 'night'
