import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GameEngine } from '@/engine/GameEngine'
import { parseSong } from '@/engine/SongParser'

// 60 BPM: un beat por segundo; notas en 0 ms y 3000 ms
const song = parseSong({
  id: 'test',
  title: 'Test',
  bpm: 60,
  measures: [
    {
      number: 1,
      notes: [
        { beat: 1, subdivision: 0, instrument: 'kick', midi: 36 },
        { beat: 4, subdivision: 0, instrument: 'snare', midi: 38 },
      ],
    },
  ],
})

describe('GameEngine — pausa', () => {
  let engine: GameEngine

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['performance', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
    engine = new GameEngine()
    engine.load(song)
    engine.start()
  })

  afterEach(() => {
    engine.stop()
    vi.useRealTimers()
  })

  it('congela el reloj y continúa desde el mismo punto', () => {
    vi.advanceTimersByTime(1000)
    engine.pause()
    vi.advanceTimersByTime(5000)
    expect(engine.currentGameTimeMs()).toBeCloseTo(1000)

    engine.resume()
    expect(engine.currentGameTimeMs()).toBeCloseTo(1000)
    vi.advanceTimersByTime(500)
    expect(engine.currentGameTimeMs()).toBeCloseTo(1500)
  })

  it('no acumula desfase con varias pausas ni marca misses por el tiempo pausado', () => {
    const misses = vi.fn()
    engine.onMiss(misses)

    for (let i = 0; i < 2; i++) {
      vi.advanceTimersByTime(1000)
      engine.pause()
      vi.advanceTimersByTime(4000)
      engine.resume()
    }
    vi.advanceTimersByTime(100)

    expect(engine.currentGameTimeMs()).toBeCloseTo(2100)
    expect(misses).toHaveBeenCalledTimes(1) // solo la nota de 0 ms
  })

  it('empieza desde cero al reiniciar tras una pausa', () => {
    vi.advanceTimersByTime(1000)
    engine.pause()
    engine.stop()
    engine.start()
    expect(engine.currentGameTimeMs()).toBeCloseTo(0)
  })
})
