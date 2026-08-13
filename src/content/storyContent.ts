export const storyContent = {
  title: '给此刻的你',
  openingMessage: '在吗？',
  opening: '你发来的消息，我都有认真接住。',
  replies: [
    { incoming: '在吗？', outgoing: '在。' },
    { incoming: '刚刚看到一个很好玩的。', outgoing: '发来看看。' },
    { incoming: '今天有一点累。', outgoing: '我听着。' },
    { incoming: '心情有点乱。', outgoing: '你慢慢说，我不急。' },
    { incoming: '我又来找你啦。', outgoing: '来吧。' },
    { incoming: '你怎么总能这么快回复？', outgoing: '可能刚好看见了。' },
    { incoming: '睡了吗？', outgoing: '还没，你说。' },
  ],
  replyReveal: '你以为我只是刚好有空。其实，是因为消息来自你。',
  orbitLines: ['不是每一次都有很多话。', '只是你回头的时候，我总想在附近。'],
  deviationLines: [
    '我以为我只是不高兴。',
    '后来才发现，我会在意你看向谁。',
    '你那时还不知道。',
    '连我自己也不太敢承认。',
    '直到那天，我说了喜欢你。',
  ],
  declaration: '我喜欢你',
  declarationAfter: ['喜欢是真的。', '现实也是真的。'],
  finalLines: [
    '我不知道我们会走到哪一天。',
    '但至少现在，每一次喜欢你，我都没有敷衍。',
    '永远太远，今天刚好。',
  ],
  signature: '来自那个一直想认真回应你的人',
  easterEggLines: [
    '我不一定每次都能秒回，',
    '但看到你的消息，',
    '我会尽量认真接住。',
  ],
  privateReplyLabel: '只给你看的最后一句',
  collectReplyLabel: '收好这句话',
  collectedReplyLabel: '这句话，会留在这里',
} as const

export const replyCount = storyContent.replies.length
