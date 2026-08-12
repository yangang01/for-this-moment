import { createExperience } from './experienceMachine'
import { replyCount } from '../content/storyContent'
import type { Act, ExperienceState } from './types'

const acts: Act[] = ['opening', 'replies', 'orbit', 'confession', 'declaration', 'finale']

export function restoreExperience(raw: string | null): ExperienceState {
  if (!raw) return createExperience()
  try {
    const value = JSON.parse(raw) as Partial<ExperienceState>
    if (!value.act || !acts.includes(value.act)) return createExperience()
    if (!Number.isInteger(value.replyIndex) || value.replyIndex! < 0 || value.replyIndex! > replyCount) return createExperience()
    if (!Number.isInteger(value.repairedStars) || value.repairedStars! < 0 || value.repairedStars! > 5) return createExperience()
    if (typeof value.orbitHeld !== 'boolean' || typeof value.declarationSent !== 'boolean' || typeof value.easterEggVisible !== 'boolean') return createExperience()
    return value as ExperienceState
  } catch {
    return createExperience()
  }
}
