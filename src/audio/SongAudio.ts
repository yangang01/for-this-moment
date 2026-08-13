export interface AudioElementLike {
  src: string
  currentTime: number
  volume: number
  muted: boolean
  paused: boolean
  loop: boolean
  preload: string
  play(): Promise<void>
  pause(): void
}

type AudioFactory = () => AudioElementLike

export class SongAudio {
  private audio?: AudioElementLike
  private fadeTimer?: ReturnType<typeof setInterval>
  private started = false
  private muted = false
  targetVolume = 0

  constructor(
    private readonly source: string,
    private readonly createAudio: AudioFactory = () => new Audio() as unknown as AudioElementLike,
  ) {}

  private ensureAudio() {
    if (this.audio) return this.audio
    const audio = this.createAudio()
    audio.src = this.source
    audio.preload = 'auto'
    audio.loop = false
    audio.volume = 0
    audio.muted = this.muted
    this.audio = audio
    return audio
  }

  async startBackground() {
    const audio = this.ensureAudio()
    if (!this.started) {
      audio.currentTime = 0
      audio.loop = true
      this.started = true
      await audio.play().catch(() => undefined)
    }
    this.fadeTo(0.1, 1400)
  }

  async enterConfession() {
    const audio = this.ensureAudio()
    if (!this.started) {
      audio.currentTime = 38
      this.started = true
      await audio.play().catch(() => undefined)
    }
    this.fadeTo(0.14, 1400)
  }

  enterDeclaration() { this.fadeTo(0.22, 1100) }
  enterFinale() { this.fadeTo(0.31, 1500) }
  duckForMessage() { this.fadeTo(0.11, 420) }
  restoreFinale() { if (this.started) this.fadeTo(0.26, 700) }

  private fadeTo(volume: number, durationMs: number) {
    this.targetVolume = Math.max(0, Math.min(1, volume))
    if (!this.audio) return
    if (this.fadeTimer) clearInterval(this.fadeTimer)
    const startVolume = this.audio.volume
    const startedAt = performance.now()
    this.fadeTimer = setInterval(() => {
      if (!this.audio) return
      const progress = Math.min(1, (performance.now() - startedAt) / Math.max(1, durationMs))
      this.audio.volume = startVolume + (this.targetVolume - startVolume) * progress
      if (progress >= 1 && this.fadeTimer) {
        clearInterval(this.fadeTimer)
        this.fadeTimer = undefined
      }
    }, 40)
  }

  setMuted(value: boolean) {
    this.muted = value
    if (this.audio) this.audio.muted = value
  }

  pause() { if (this.started) this.audio?.pause() }

  async resume() {
    if (!this.started || !this.audio?.paused) return
    await this.audio.play().catch(() => undefined)
  }

  restart() {
    if (this.fadeTimer) clearInterval(this.fadeTimer)
    this.fadeTimer = undefined
    this.targetVolume = 0
    if (this.audio) {
      this.audio.pause()
      this.audio.currentTime = 0
      this.audio.volume = 0
    }
    this.started = false
  }

  dispose() {
    this.restart()
    this.audio = undefined
  }
}
