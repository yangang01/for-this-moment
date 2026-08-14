export interface PrivateReplyState {
  revealed: boolean
  collected: boolean
}

export const createPrivateReplyState = (revealed: boolean): PrivateReplyState => ({
  revealed,
  collected: false,
})

export const revealPrivateReply = (state: PrivateReplyState): PrivateReplyState =>
  state.revealed ? state : { revealed: true, collected: false }

export const collectPrivateReply = (state: PrivateReplyState): PrivateReplyState =>
  !state.revealed || state.collected ? state : { ...state, collected: true }

export const reopenPrivateReply = (state: PrivateReplyState): PrivateReplyState =>
  !state.revealed || !state.collected ? state : { ...state, collected: false }
