export interface AudioContextLike {
  readonly state: AudioContextState
  readonly currentTime: number
  readonly destination: AudioDestinationNode
  createGain(): GainNode
  createOscillator(): OscillatorNode
  createBiquadFilter(): BiquadFilterNode
  resume(): Promise<void>
  suspend(): Promise<void>
  close(): Promise<void>
}

export class AmbientAudio {
  private context?: AudioContextLike
  private master?: GainNode
  private filter?: BiquadFilterNode
  private muted = false
  private backingLevel = 1
  private replyNote = 0
  private coreBucket = 0
  private readonly timers = new Set<ReturnType<typeof setTimeout>>()
  private readonly replyMotif = [659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66]

  constructor(
    private readonly createContext: () => AudioContextLike = () => new AudioContext(),
  ) {}

  async start() {
    if (this.context) {
      if (this.context.state === 'suspended') await this.context.resume()
      return
    }
    this.context = this.createContext()
    this.master = this.context.createGain()
    this.filter = this.context.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 1800
    this.filter.Q.value = 0.55
    this.master.gain.value = this.muted ? 0 : 0.11
    this.master.connect(this.filter)
    this.filter.connect(this.context.destination)
    this.startDrone(55, 0.018)
    this.startDrone(110, 0.022)
    this.startDrone(164.81, 0.014)
  }

  async pause() {
    if (this.context?.state === 'running') await this.context.suspend()
  }

  private startDrone(frequency: number, volume: number) {
    if (!this.context || !this.master) return
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    gain.gain.value = volume
    oscillator.connect(gain).connect(this.master)
    oscillator.start()
  }

  tone(frequency: number, duration = 0.18, volume = 0.12, delay = 0, type: OscillatorType = 'sine') {
    if (!this.context || !this.master || this.muted) return
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    const start = this.context.currentTime + delay
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain).connect(this.master)
    oscillator.addEventListener('ended', () => {
      oscillator.disconnect()
      gain.disconnect()
    }, { once: true })
    oscillator.start(start)
    oscillator.stop(start + duration + 0.03)
  }

  private delayed(delay: number, cue: () => void) {
    const timer = globalThis.setTimeout(() => {
      this.timers.delete(timer)
      cue()
    }, delay)
    this.timers.add(timer)
  }

  messageArrive() { this.tone(523.25, 0.3, 0.055, 0, 'triangle') }
  instantReply() {
    const note = this.replyMotif[this.replyNote % this.replyMotif.length]
    this.replyNote += 1
    this.tone(note, 0.52, 0.08, 0, 'triangle')
    this.tone(note * 2, 0.34, 0.025, 0.05)
  }
  completeReplySequence() {
    ;[523.25, 659.25, 783.99].forEach((note, index) =>
      this.tone(note, 0.9, 0.035, index * 0.05, index === 0 ? 'triangle' : 'sine'),
    )
  }
  orbitFreeze() { this.tone(246.9, 0.7, 0.055); this.tone(370, 0.65, 0.035, 0.08) }
  deviation() {
    this.tone(82, 0.28, 0.22)
    this.delayed(190, () => this.tone(72, 0.34, 0.18))
  }
  starLocked(index: number) {
    this.tone(660 + Math.max(0, Math.min(4, index)) * 110, 0.34, 0.09)
  }
  declarationSent() { this.tone(440, 0.48, 0.07); this.tone(880, 0.8, 0.08, 0.1) }
  flowerBloom() { [0, 90, 180, 300].forEach((delay, index) => this.delayed(delay, () => this.tone(523 + index * 131, 0.52, 0.065))) }
  responseCoreGather() {
    this.coreBucket = 0
    ;[329.63, 493.88, 659.25].forEach((note, index) => this.tone(note, 1.5, 0.038, index * 0.14, index === 0 ? 'triangle' : 'sine'))
  }

  setCoreIntensity(value: number) {
    const clamped = Math.max(0, Math.min(1, value))
    if (clamped === 0) {
      this.coreBucket = 0
      return
    }
    const bucket = Math.ceil(clamped * 4)
    if (bucket <= this.coreBucket) return
    const buildNotes = [329.63, 392, 440, 523.25]
    for (let index = this.coreBucket; index < bucket; index += 1) {
      this.tone(buildNotes[index], 0.7 + index * 0.14, 0.035 + index * 0.009, (index - this.coreBucket) * 0.05, 'triangle')
    }
    this.coreBucket = bucket
  }

  responseCoreRelease() {
    ;[523.25, 659.25, 783.99, 987.77].forEach((note, index) => this.tone(note, 1.7, 0.05, index * 0.07, index < 2 ? 'triangle' : 'sine'))
    this.tone(130.81, 1.9, 0.075)
  }

  message() { this.messageArrive() }
  reply() { this.instantReply() }
  heartbeat() { this.deviation() }
  sparkle() { this.tone(1174, 0.45, 0.1) }

  setMuted(value: boolean) {
    this.muted = value
    if (this.master) this.master.gain.value = value ? 0 : 0.11 * this.backingLevel
  }

  setBackingLevel(value: number) {
    this.backingLevel = Math.max(0, Math.min(1, value))
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.11 * this.backingLevel
  }

  dispose() {
    for (const timer of this.timers) clearTimeout(timer)
    this.timers.clear()
    void this.context?.close()
    this.context = undefined
    this.master = undefined
    this.filter = undefined
    this.replyNote = 0
    this.coreBucket = 0
    this.backingLevel = 1
  }
}
