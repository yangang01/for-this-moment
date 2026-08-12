export type Act = 'opening' | 'replies' | 'orbit' | 'confession' | 'declaration' | 'finale'

export type ExperienceState = {
  act: Act
  replyIndex: number
  orbitHeld: boolean
  repairedStars: number
  declarationSent: boolean
  easterEggVisible: boolean
}

export type ParticleMode =
  | 'dormant'
  | 'messageOrbit'
  | 'companionOrbit'
  | 'deviation'
  | 'declaration'
  | 'starFlower'
  | 'responseCore'
