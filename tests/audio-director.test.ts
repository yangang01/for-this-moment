import { describe, expect, it, vi } from 'vitest'
import { AmbientAudio, type AudioContextLike } from '../src/audio/AmbientAudio'

function createAudioHarness() {
  const gain = {
    gain: {
      value: 0,
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn().mockReturnThis(),
    disconnect: vi.fn(),
  }
  const oscillator = {
    type: 'sine',
    frequency: { value: 0, setValueAtTime: vi.fn() },
    connect: vi.fn(() => gain),
    start: vi.fn(),
    stop: vi.fn(),
    addEventListener: vi.fn(),
    disconnect: vi.fn(),
  }
  const filter = {
    type: 'lowpass',
    frequency: { value: 0 },
    Q: { value: 0 },
    connect: vi.fn().mockReturnThis(),
    disconnect: vi.fn(),
  }
  const context = {
    state: 'running',
    currentTime: 0,
    destination: {},
    createGain: vi.fn(() => gain),
    createOscillator: vi.fn(() => oscillator),
    createBiquadFilter: vi.fn(() => filter),
    resume: vi.fn(),
    suspend: vi.fn(),
    close: vi.fn(),
  } as unknown as AudioContextLike
  const factory = vi.fn(() => context)
  return { gain, oscillator, filter, context, factory }
}

describe('ambient audio', () => {
  it('does not create a context before the first user gesture', async () => {
    const { factory } = createAudioHarness()
    const audio = new AmbientAudio(factory)
    audio.setMuted(false)
    expect(factory).not.toHaveBeenCalled()
    await audio.start()
    expect(factory).toHaveBeenCalledOnce()
  })

  it('starts a filtered three-voice cinematic bed', async () => {
    const { context, factory } = createAudioHarness()
    const audio = new AmbientAudio(factory)

    await audio.start()

    expect(context.createBiquadFilter).toHaveBeenCalledOnce()
    expect(context.createOscillator).toHaveBeenCalledTimes(3)
  })

  it('builds reply notes and response-core intensity without another context', async () => {
    const { oscillator, factory } = createAudioHarness()
    const audio = new AmbientAudio(factory)
    await audio.start()

    audio.instantReply()
    audio.setCoreIntensity(0.55)
    audio.setCoreIntensity(1)

    const scheduled = oscillator.frequency.setValueAtTime.mock.calls.map(([frequency]) => frequency)
    expect(scheduled).toContain(659.25)
    expect(scheduled.some((frequency) => frequency >= 440)).toBe(true)
    expect(factory).toHaveBeenCalledOnce()
  })

  it('plays seven distinct reply notes and a closing chord', async () => {
    const { oscillator, factory } = createAudioHarness()
    const audio = new AmbientAudio(factory)
    await audio.start()
    for (let index = 0; index < 7; index += 1) audio.instantReply()
    audio.completeReplySequence()
    const frequencies = oscillator.frequency.setValueAtTime.mock.calls.map(([frequency]) => frequency)
    expect(new Set(frequencies.filter((frequency) => frequency >= 600)).size).toBeGreaterThanOrEqual(7)
    expect(frequencies).toEqual(expect.arrayContaining([523.25, 659.25, 783.99]))
    expect(factory).toHaveBeenCalledOnce()
  })

  it('lowers the procedural score beneath a vocal soundtrack', async () => {
    const { gain, factory } = createAudioHarness()
    const audio = new AmbientAudio(factory)
    await audio.start()

    audio.setBackingLevel(0.4)

    expect(gain.gain.value).toBeCloseTo(0.044)
  })
})
