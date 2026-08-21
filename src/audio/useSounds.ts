import { useRef, useCallback } from 'react'

export function useSounds(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null)
  const getCtx = useCallback(() => {
    if (ctxRef.current) return ctxRef.current
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctxRef.current = new Ctx()
    return ctxRef.current
  }, [])

  const playTone = useCallback((freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.12, slideTo?: number) => {
    if (!enabled) return
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') ctx.resume()
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, ctx.currentTime + dur)
      g.gain.setValueAtTime(gain, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
      osc.connect(g).connect(ctx.destination)
      osc.start(); osc.stop(ctx.currentTime + dur)
    } catch {}
  }, [enabled, getCtx])

  return {
    key: useCallback(() => playTone(800, 0.07, 'sine', 0.07), [playTone]),
    error: useCallback(() => playTone(180, 0.18, 'square', 0.10), [playTone]),
    combo: useCallback(() => playTone(523, 0.25, 'sine', 0.14, 880), [playTone]),
    levelUp: useCallback(() => { playTone(400,0.15,'sine',0.14); setTimeout(()=>playTone(600,0.15,'sine',0.14),120); setTimeout(()=>playTone(800,0.3,'sine',0.13),240) }, [playTone]),
    done: useCallback(() => { playTone(523,0.18,'sine',0.13); setTimeout(()=>playTone(659,0.18,'sine',0.13),140); setTimeout(()=>playTone(784,0.35,'sine',0.13),280) }, [playTone]),
    tick: useCallback(() => playTone(880, 0.12, 'sine', 0.08), [playTone]),
    tickUrgent: useCallback(() => { playTone(880,0.09,'sine',0.10); setTimeout(()=>playTone(1046,0.14,'sine',0.09),90) }, [playTone]),
  }
}
