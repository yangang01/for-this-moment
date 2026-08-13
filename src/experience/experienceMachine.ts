import type { ExperienceState } from './types'
import { replyCount } from '../content/storyContent'

export const createExperience = (): ExperienceState => ({
  act: 'opening',
  replyIndex: 0,
  orbitHeld: false,
  repairedStars: 0,
  declarationSent: false,
  easterEggVisible: false,
})

export const beginStory = (state: ExperienceState): ExperienceState =>
  state.act === 'opening' ? { ...state, act: 'replies' } : state

export const advance = beginStory

export const recordReply = (state: ExperienceState): ExperienceState => {
  if (state.act !== 'replies') return state
  const replyIndex = Math.min(replyCount, state.replyIndex + 1)
  return { ...state, replyIndex }
}

export const completeReplies = (state: ExperienceState): ExperienceState =>
  state.act === 'replies' && state.replyIndex === replyCount
    ? { ...state, act: 'orbit' }
    : state

export const completeOrbit = (state: ExperienceState): ExperienceState =>
  state.act === 'orbit' ? { ...state, orbitHeld: true, act: 'confession' } : state

export const repairStar = (state: ExperienceState): ExperienceState => {
  if (state.act !== 'confession') return state
  const repairedStars = Math.min(5, state.repairedStars + 1)
  return { ...state, repairedStars, act: repairedStars === 5 ? 'declaration' : state.act }
}

export const sendDeclaration = (state: ExperienceState): ExperienceState =>
  state.act === 'declaration' ? { ...state, declarationSent: true, act: 'finale' } : state

export const unlockEasterEgg = (state: ExperienceState): ExperienceState =>
  state.act === 'finale' ? { ...state, easterEggVisible: true } : state

export const closeEasterEgg = (state: ExperienceState): ExperienceState => ({ ...state, easterEggVisible: false })
