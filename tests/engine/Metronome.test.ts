import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Metronome } from '@/engine/Metronome'

const clicks: { time: number; frequency: number }[] = []

class FakeAudioContext {
  currentTime = 0
  destination = {}
  close = vi.fn()
  createOscillator() {
    const frequency = { value: 0 }
    return {
      frequency,
      connect: vi.fn(),
      start: (time: number) => clicks.push({ time, frequency: frequency.value }),
      stop: vi.fn(),
    }
  }
  createGain() {
    return {
      connect: vi.fn(),
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    }
  }
}

describe('Metronome — alineación con la canción', () => {
  let metronome: Metronome

  beforeEach(() => {
    clicks.length = 0
    vi.useFakeTimers()
    vi.stubGlobal('AudioContext', FakeAudioContext)
    metronome = new Metronome()
  })

  afterEach(() => {
    metronome.stop()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('al reanudar, el siguiente click cae en el siguiente beat', async () => {
    // 60 BPM en 1950 ms: faltan 50 ms para el beat 3 del compás (sin acento)
    await metronome.start(60, 0.7, 1950)
    vi.advanceTimersByTime(25)
    expect(clicks).toHaveLength(1)
    expect(clicks[0].time).toBeCloseTo(0.05)
    expect(clicks[0].frequency).toBe(440)
  })

  it('conserva el acento en el primer beat del compás', async () => {
    await metronome.start(60, 0.7, 3950)
    vi.advanceTimersByTime(25)
    expect(clicks[0].frequency).toBe(880)
  })
})
