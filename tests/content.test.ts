import { describe, expect, it } from 'vitest'
import { storyContent } from '../src/content/storyContent'

describe('private universe content', () => {
  it('contains the approved six-chapter story without a holiday identity', () => {
    expect(storyContent.title).toBe('给此刻的你')
    expect(storyContent.openingMessage).toBe('在吗？')
    expect(storyContent.replies).toHaveLength(4)
    expect(storyContent.replies).toEqual([
      { incoming: '在吗？', outgoing: '在。' },
      { incoming: '今天有一点累。', outgoing: '我听着。' },
      { incoming: '刚刚看到一个很好玩的。', outgoing: '发来看看。' },
      { incoming: '睡了吗？', outgoing: '还没，陪你一会儿。' },
    ])
    expect(storyContent.deviationLines).toHaveLength(5)
    expect(storyContent.finalLines).toEqual([
      '我不知道我们会走到哪一天。',
      '但至少现在，每一次喜欢你，我都没有敷衍。',
      '永远太远，今天刚好。',
    ])
    expect(storyContent.signature).toBe('来自那个一直想认真回应你的人')
    expect(storyContent.easterEgg).toBe('我不一定每次都能秒回，但看到你的消息，我会尽量认真接住。')
    const serialized = JSON.stringify(storyContent)
    expect(serialized).not.toMatch(/七夕|QIXI/)
    expect(serialized).not.toContain('TO' + 'DO')
    expect(serialized).not.toContain('T' + 'BD')
  })
})
