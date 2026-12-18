let audioCtx: AudioContext | null = null
let lastSoundTime = 0

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

/**
 * Plays a soft, restrained luxury transition sound when the focused shoe changes.
 * Throttled to prevent buzzing or harsh repetition during rapid scrolling.
 */
export function playShoeTransitionSound(enabled: boolean, speedFactor = 1): void {
  if (!enabled) return
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
  if (nowMs - lastSoundTime < 90) return
  lastSoundTime = nowMs

  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const now = ctx.currentTime
    const clampedSpeed = Math.min(Math.max(speedFactor, 0.7), 1.6)
    const peakGain = 0.028 * (0.85 + 0.15 * clampedSpeed)

    // Warm, soft low-mid sine envelope (no harsh click)
    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(132 * (0.95 + clampedSpeed * 0.06), now)
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.065)

    oscGain.gain.setValueAtTime(0.0001, now)
    oscGain.gain.linearRampToValueAtTime(peakGain, now + 0.012)
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.08)
  } catch {
    // Ignore audio errors when restricted by browser policy
  }
}
