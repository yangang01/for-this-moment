import { describe, expect, it } from 'vitest'
import {
  beginStory,
  completeReplies,
  completeOrbit,
  createExperience,
  recordReply,
  repairStar,
  sendDeclaration,
  unlockEasterEgg,
} from '../src/experience/experienceMachine'
import { replyCount } from '../src/content/storyContent'
import {
  createCompanionOrbitPoints,
  createDeclarationPoints,
  createDeviationPoints,
  createDormantPoints,
  createHeartPoints,
  createMessageOrbitPoints,
  createResponseCorePoints,
  createRosePoints,
  createStarFlowerPoints,
} from '../src/particles/pointGenerators'

describe('private universe experience machine', () => {
  it('advances through all six chapters', () => {
    let state = beginStory(createExperience())
    for (let index = 0; index < replyCount; index += 1) state = recordReply(state)
    expect(state).toMatchObject({ act: 'replies', replyIndex: 7 })
    state = completeReplies(state)
    state = completeOrbit(state)
    for (let index = 0; index < 5; index += 1) state = repairStar(state)
    state = sendDeclaration(state)
    state = unlockEasterEgg(state)
    expect(state).toMatchObject({
      act: 'finale',
      replyIndex: 7,
      repairedStars: 5,
      orbitHeld: true,
      declarationSent: true,
      easterEggVisible: true,
    })
  })

  it('ignores duplicate or out-of-chapter events', () => {
    const opening = createExperience()
    expect(recordReply(opening)).toBe(opening)
    const replies = beginStory(opening)
    expect(beginStory(replies)).toBe(replies)
    expect(repairStar(replies)).toBe(replies)
  })

  it('requires orbit completion before deviation and ignores repeated completion', () => {
    let state = beginStory(createExperience())
    for (let index = 0; index < replyCount - 1; index += 1) state = recordReply(state)
    expect(completeReplies(state)).toBe(state)
    state = recordReply(state)
    expect(state).toMatchObject({ act: 'replies', replyIndex: 7 })
    state = completeReplies(state)
    expect(state.act).toBe('orbit')
    expect(repairStar(state)).toBe(state)
    const confession = completeOrbit(state)
    expect(confession).toMatchObject({ act: 'confession', orbitHeld: true, repairedStars: 0 })
    expect(completeOrbit(confession)).toBe(confession)
  })
})

describe('particle point generators', () => {
  it('creates finite heart and rose point arrays', () => {
    const heart = createHeartPoints(100, () => 0.5)
    const rose = createRosePoints(120, () => 0.5)
    expect(heart).toHaveLength(300)
    expect(rose).toHaveLength(360)
    expect([...heart, ...rose].every(Number.isFinite)).toBe(true)
  })

  it('creates a finite array for every cinematic scene', () => {
    const generators = [
      createDormantPoints,
      createMessageOrbitPoints,
      createCompanionOrbitPoints,
      createDeviationPoints,
      createDeclarationPoints,
      createStarFlowerPoints,
      createResponseCorePoints,
    ]
    for (const generate of generators) {
      const points = generate(96, () => 0.5)
      expect(points).toHaveLength(288)
      expect([...points].every(Number.isFinite)).toBe(true)
    }
  })
})
