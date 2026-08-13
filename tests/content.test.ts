import { describe, expect, it } from 'vitest'
import { replyCount, storyContent } from '../src/content/storyContent'

describe('private universe content', () => {
  it('contains the approved six-chapter story without a holiday identity', () => {
    expect(storyContent.title).toBe('给此刻的你')
    expect(storyContent.openingMessage).toBe('在吗？')
    expect(storyContent.replies).toEqual([
      { incoming: '在吗？', outgoing: '在。' },
      { incoming: '刚刚看到一个很好玩的。', outgoing: '发来看看。' },
      { incoming: '今天有一点累。', outgoing: '我听着。' },
      { incoming: '心情有点乱。', outgoing: '你慢慢说，我不急。' },
      { incoming: '我又来找你啦。', outgoing: '来吧。' },
      { incoming: '你怎么总能这么快回复？', outgoing: '可能刚好看见了。' },
      { incoming: '睡了吗？', outgoing: '还没，你说。' },
    ])
    expect(replyCount).toBe(7)
    expect(storyContent.deviationLines).toHaveLength(5)
    expect(storyContent.finalLines).toEqual([
      '我不知道我们会走到哪一天。',
      '但至少现在，每一次喜欢你，我都没有敷衍。',
      '永远太远，今天刚好。',
    ])
    expect(storyContent.signature).toBe('来自那个一直想认真回应你的人')
    expect(storyContent.easterEggLines).toEqual([
      '我不一定每次都能秒回，',
      '但看到你的消息，',
      '我会尽量认真接住。',
    ])
    expect(storyContent.privateReplyLabel).toBe('只给你看的最后一句')
    expect(storyContent.collectReplyLabel).toBe('收好这句话')
    expect(storyContent.collectedReplyLabel).toBe('这句话，会留在这里')
    const serialized = JSON.stringify(storyContent)
    expect(serialized).not.toMatch(/七夕|QIXI/)
    expect(serialized).not.toContain('TO' + 'DO')
    expect(serialized).not.toContain('T' + 'BD')
  })
})
