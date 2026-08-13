import { describe, expect, it, vi } from 'vitest'
import { SongAudio, type AudioElementLike } from '../src/audio/SongAudio'

function harness() {
  const audio = {
    src: '',
    currentTime: 0,
    volume: 0,
    muted: false,
    paused: true,
    loop: false,
    preload: '',
    play: vi.fn(async function (this: AudioElementLike) { this.paused = false }),
    pause: vi.fn(function (this: AudioElementLike) { this.paused = true }),
  } as AudioElementLike
  return { audio, createAudio: vi.fn(() => audio) }
}

describe('song audio', () => {
  it('does not create or play audio until the story requests it', () => {
    const { createAudio } = harness()
    new SongAudio('./audio/special-person.mp3', createAudio)
    expect(createAudio).not.toHaveBeenCalled()
  })

  it('starts the full song quietly and loops after the first interaction', async () => {
    const { audio, createAudio } = harness()
    const song = new SongAudio('./audio/special-person.mp3', createAudio)

    await song.startBackground()

    expect(audio.src).toBe('./audio/special-person.mp3')
    expect(audio.currentTime).toBe(0)
    expect(audio.loop).toBe(true)
    expect(audio.play).toHaveBeenCalledOnce()
    expect(song.targetVolume).toBe(0.1)
  })

  it('starts from the selected excerpt and follows cinematic stage volumes', async () => {
    const { audio, createAudio } = harness()
    const song = new SongAudio('./audio/special-person.mp3', createAudio)

    await song.enterConfession()
    expect(audio.src).toBe('./audio/special-person.mp3')
    expect(audio.currentTime).toBe(38)
    expect(audio.play).toHaveBeenCalledOnce()
    expect(song.targetVolume).toBe(0.14)

    song.enterDeclaration()
    expect(song.targetVolume).toBe(0.22)
    song.enterFinale()
    expect(song.targetVolume).toBe(0.31)
    song.duckForMessage()
    expect(song.targetVolume).toBe(0.11)
  })

  it('shares mute, visibility, resume and restart behavior', async () => {
    const { audio, createAudio } = harness()
    const song = new SongAudio('./audio/special-person.mp3', createAudio)
    await song.enterConfession()

    song.setMuted(true)
    expect(audio.muted).toBe(true)
    song.pause()
    expect(audio.pause).toHaveBeenCalledOnce()
    await song.resume()
    expect(audio.play).toHaveBeenCalledTimes(2)
    song.restart()
    expect(audio.currentTime).toBe(0)
    expect(audio.pause).toHaveBeenCalledTimes(2)
  })
})
