export class CinematicTimeline {
  private readonly timers = new Set<ReturnType<typeof setTimeout>>()

  schedule(delay: number, cue: () => void) {
    const timer = globalThis.setTimeout(() => {
      this.timers.delete(timer)
      cue()
    }, delay)
    this.timers.add(timer)
    return timer
  }

  cancel() {
    for (const timer of this.timers) clearTimeout(timer)
    this.timers.clear()
  }
}
