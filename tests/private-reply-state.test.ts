import { describe, expect, it } from 'vitest'
import {
  collectPrivateReply,
  createPrivateReplyState,
  revealPrivateReply,
  reopenPrivateReply,
} from '../src/experience/privateReplyState'

describe('private reply state', () => {
  it('reveals once, can be collected, and can be reopened', () => {
    const initial = createPrivateReplyState(false)
    const revealed = revealPrivateReply(initial)

    expect(revealed).toEqual({ revealed: true, collected: false })
    expect(revealPrivateReply(revealed)).toBe(revealed)
    expect(collectPrivateReply(revealed)).toEqual({ revealed: true, collected: true })
    expect(reopenPrivateReply(collectPrivateReply(revealed))).toEqual({ revealed: true, collected: false })
  })
})
