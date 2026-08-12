const declarationFrames = [
  { at: 0, text: '' },
  { at: 450, text: '我' },
  { at: 900, text: '我好像有点' },
  { at: 1300, text: '我好像有点在意' },
  { at: 1700, text: '我好像' },
  { at: 2250, text: '我' },
  { at: 2700, text: '我喜欢' },
  { at: 3200, text: '我喜欢你' },
] as const

export function declarationFrameAt(elapsedMs: number) {
  let text: string = declarationFrames[0].text
  for (const frame of declarationFrames) {
    if (elapsedMs < frame.at) break
    text = frame.text
  }
  return text
}
