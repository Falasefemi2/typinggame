import { useRef, useEffect, useState, useCallback } from 'react'
import { TypingSession, formatTime, type TimerConfig } from '../engine/typingEngine'
import { VirtualKeyboard } from './VirtualKeyboard'
import { Mascot, type Mood } from './Mascot'
import { StatsHUD } from './StatsHUD'

export function TypingScreen({ text, allowBackspace, timer, onComplete, onExit, sounds }:{
  text: string; allowBackspace: boolean; timer: TimerConfig
  onComplete: (s: TypingSession, timedOut: boolean)=>void; onExit: ()=>void;
  sounds: { key:()=>void; error:()=>void; combo:()=>void; done:()=>void; tick:()=>void; tickUrgent:()=>void }
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const hiddenInputRef = useRef<HTMLInputElement>(null)
  const spansRef = useRef<HTMLSpanElement[]>([])
  const caretRef = useRef<HTMLDivElement>(null)
  const sessionRef = useRef<TypingSession>(new TypingSession(text, allowBackspace, timer))
  const [live, setLive] = useState({ wpm:0, acc:100, streak:0, elapsed:0, remaining: timer.mode==='countdown'?timer.durationMs:0 })
  const [pressed, setPressed] = useState<string|null>(null)
  const [mood, setMood] = useState<Mood>('idle')
  const [inputFocused, setInputFocused] = useState(false)
  // countdown cue guards - reset per session
  const cue10Ref = useRef(false)
  const cue3Ref = useRef(false)
  const completedRef = useRef(false)

  useEffect(()=>{
    sessionRef.current = new TypingSession(text, allowBackspace, timer)
    spansRef.current.forEach(el=>{
      el.className='mono text-lg sm:text-xl leading-8 px-[1px] rounded text-slate-400'
    })
    cue10Ref.current=false; cue3Ref.current=false; completedRef.current=false
    setLive({wpm:0,acc:100,streak:0,elapsed:0,remaining: timer.mode==='countdown'?timer.durationMs:0})
    setMood('idle')
    requestAnimationFrame(()=>updateCaret(0))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, allowBackspace, timer.mode, timer.durationMs])

  // SINGLE rAF loop for all throttled HUD values including timer - ~250ms
  useEffect(()=>{
    let raf=0; let last=0
    const loop = (now:number)=>{
      if (now-last > 250) {
        const s=sessionRef.current
        const perfNow = performance.now()
        const elapsed = s.elapsed(perfNow)
        const remaining = s.remaining(perfNow)
        setLive({ wpm: s.wpm(perfNow), acc: s.accuracy(), streak: s.streak, elapsed, remaining })
        // countdown cues + expiry - routed through same loop, no second interval
        if (s.timer.mode==='countdown' && s.startTime!==null && !completedRef.current) {
          if (!cue10Ref.current && remaining <= 10000 && remaining > 3000) { cue10Ref.current=true; sounds.tick() }
          if (!cue3Ref.current && remaining <= 3000 && remaining > 0) { cue3Ref.current=true; sounds.tickUrgent() }
          if (s.isExpired(perfNow)) {
            completedRef.current=true
            sounds.done()
            onComplete(s, true)
            return // stop loop
          }
        }
        last=now
      }
      raf=requestAnimationFrame(loop)
    }
    raf=requestAnimationFrame(loop)
    return ()=>cancelAnimationFrame(raf)
  }, [onComplete, sounds])

  const updateCaret = useCallback((pos:number)=>{
    const el = spansRef.current[pos] ?? spansRef.current[spansRef.current.length-1]
    const c = caretRef.current
    const container = containerRef.current
    if (!el || !c || !container) return
    const crect = container.getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    const atEnd = pos >= spansRef.current.length
    const x = atEnd ? rect.right - crect.left : rect.left - crect.left
    const y = rect.top - crect.top
    c.style.transform = `translate(${x}px, ${y}px)`
    c.style.height = `${rect.height}px`
    c.style.opacity = '1'
  }, [])

  // Process a single character through the session (shared by desktop keyboard + mobile input)
  const processKey = useCallback((key: string)=>{
    if (completedRef.current) return
    const s = sessionRef.current
    const beforePos = s.pos
    const res = s.handleKey(key)
    if (res.action==='ignored') return

    setPressed(key); setTimeout(()=>setPressed(null), 120)

    if (res.action==='backspace') {
      const span = spansRef.current[s.pos]
      if (span) { span.className='mono text-lg sm:text-xl leading-8 px-[1px] rounded text-slate-400'; span.style.animation='' }
      updateCaret(s.pos)
      setMood('idle')
      return
    }
    const span = spansRef.current[beforePos]
    if (span) {
      if (res.correct) {
        span.className='mono text-lg sm:text-xl leading-8 px-[1px] rounded bg-emerald-100 text-emerald-700'
        sounds.key()
        if (s.streak>=5 && s.streak%5===0) { sounds.combo(); setMood('fire') } else { setMood(s.streak>=3 ? 'happy':'idle') }
      } else {
        span.className='mono text-lg sm:text-xl leading-8 px-[1px] rounded bg-red-100 text-red-600'
        span.style.animation='shake 0.25s ease'
        setTimeout(()=>{ span.style.animation='' }, 300)
        sounds.error()
        setMood('oops')
      }
    }
    if (s.pos < spansRef.current.length) {
      const next = spansRef.current[s.pos]
      if (next && s.correctness[s.pos]===null) next.classList.add('underline','decoration-2','decoration-sky-400','underline-offset-4')
    }
    updateCaret(s.pos)
    if (res.done) { completedRef.current=true; sounds.done(); setTimeout(()=>onComplete(s,false), 250) }
  }, [onComplete, sounds, updateCaret])

  // Desktop: keydown on the container div
  useEffect(()=>{
    const cont = containerRef.current
    if (!cont) return
    cont.focus()
    const onKey = (e: KeyboardEvent)=>{
      if (e.key==='Tab') e.preventDefault()
      processKey(e.key)
    }
    cont.addEventListener('keydown', onKey)
    return ()=>cont.removeEventListener('keydown', onKey)
  }, [processKey])

  // Mobile: handle input events from the hidden input
  // The hidden input receives each keystroke as a single character in its value.
  // We process the last character, then clear the input so it can receive the next one.
  const handleMobileInput = useCallback((_e: React.FormEvent<HTMLInputElement>)=>{
    const input = hiddenInputRef.current
    if (!input || completedRef.current) return
    const val = input.value
    if (val.length > 0) {
      // Process each character typed (handles multi-char paste etc.)
      for (const ch of val) {
        if (ch === 'Backspace') {
          processKey('Backspace')
        } else {
          processKey(ch)
        }
      }
      // Clear the input so it can receive the next keystroke
      input.value = ''
    }
  }, [processKey])

  // Mobile: detect when user presses backspace via keydown on hidden input
  const handleMobileKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>)=>{
    if (e.key === 'Backspace') {
      e.preventDefault()
      processKey('Backspace')
    }
  }, [processKey])

  // Focus the hidden input — called on tap and on mount
  const focusInput = useCallback(()=>{
    const input = hiddenInputRef.current
    if (input) {
      input.focus()
      setInputFocused(true)
    }
  }, [])

  // Auto-focus the hidden input on mount (desktop will also get focus via the container div)
  useEffect(()=>{
    // Small delay to ensure DOM is ready
    const timer = setTimeout(()=> focusInput(), 100)
    return ()=> clearTimeout(timer)
  }, [focusInput])

  const nextChar = sessionRef.current.target[sessionRef.current.pos] ?? ''
  const isCountdown = timer.mode==='countdown'
  const remaining = live.remaining
  // encouraging, not harsh: amber at 10s, soft red pulse at 3s
  const timerColor = !isCountdown ? 'text-slate-900'
    : remaining <= 3000 ? 'text-red-500'
    : remaining <= 10000 ? 'text-amber-500'
    : 'text-slate-900'

  const progressPct = isCountdown
    ? (timer.durationMs > 0 ? (remaining / timer.durationMs) * 100 : 0)
    : 0 // countup: no progress bar needed
  const progressColor = isCountdown
    ? remaining <= 3000 ? 'bg-red-500'
      : remaining <= 10000 ? 'bg-amber-400'
      : 'bg-sky-500'
    : ''

  const timerLabel = isCountdown ? formatTime(remaining) : formatTime(live.elapsed)

  return (
    <div className="max-w-3xl mx-auto p-2.5 sm:p-4 flex flex-col gap-2.5 sm:gap-4">
      <div className="flex items-center justify-between gap-2">
        <button onClick={onExit} className="text-xs sm:text-sm font-black px-2.5 sm:px-3 py-1.5 rounded-full bg-white border-2 border-slate-900 shadow active:scale-95 transition-transform no-select">← MAP</button>
        <StatsHUD wpm={live.wpm} acc={live.acc} streak={live.streak} />
      </div>

      {/* Prominent Timer Block */}
      <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0_0_#0f172a] p-3 sm:p-4">
        <div className="flex items-center justify-between mb-1.5 sm:mb-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-violet-500 text-white grid place-items-center text-sm sm:text-lg">⏱</span>
            <span className="text-[10px] sm:text-xs font-black tracking-widest text-slate-400">{isCountdown ? 'TIME LEFT' : 'ELAPSED'}</span>
          </div>
          <span className={`text-[10px] sm:text-[11px] font-black tracking-widest px-1.5 sm:px-2 py-0.5 rounded-full ${isCountdown ? (remaining <= 3000 ? 'bg-red-100 text-red-600' : remaining <= 10000 ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700') : 'bg-slate-100 text-slate-500'}`}>
            {isCountdown ? `${timer.durationMs/1000}s` : 'COUNT UP'}
          </span>
        </div>
        <div className="text-center">
          <div className={`text-4xl sm:text-5xl md:text-6xl font-black mono leading-none tracking-tight ${timerColor} transition-colors duration-300`} style={isCountdown && remaining <= 3000 ? { animation: 'pulse 1s ease-in-out infinite' } : undefined}>
            {timerLabel}
          </div>
        </div>
        {isCountdown && (
          <div className="mt-2 sm:mt-3 h-2.5 sm:h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className={`h-full ${progressColor} rounded-full transition-all duration-500 ease-linear`}
              style={{ width: `${Math.max(0, progressPct)}%` }}
            />
          </div>
        )}
        {!isCountdown && (
          <div className="mt-2 sm:mt-3 flex justify-center gap-3 sm:gap-4 text-[10px] sm:text-[11px] font-bold text-slate-400">
            <span>🏆 Best: {live.elapsed > 0 ? formatTime(live.elapsed) : '—'}</span>
            <span className="hidden sm:inline">· Timer starts on first keystroke</span>
          </div>
        )}
      </div>

      <div className="flex justify-center"><Mascot mood={mood} combo={live.streak} /></div>

      {/* Typing area — taps focus the hidden input to open mobile keyboard */}
      <div ref={containerRef} tabIndex={0}
        onClick={focusInput}
        className={`relative bg-white rounded-2xl border-2 shadow-[4px_4px_0_0_#0f172a] sm:shadow-[6px_6px_0_0_#0f172a] p-3 sm:p-5 md:p-6 outline-none focus:ring-4 focus:ring-sky-200 min-h-[100px] sm:min-h-[140px] ${inputFocused ? 'border-slate-900' : 'border-sky-400 border-dashed'}`}
        aria-label="Typing area">

        {/* Hidden input — captures mobile keyboard events */}
        <input
          ref={hiddenInputRef}
          type="text"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-text"
          style={{ caretColor: 'transparent' }}
          onInput={handleMobileInput}
          onKeyDown={handleMobileKeyDown}
          onFocus={()=>setInputFocused(true)}
          onBlur={()=>setInputFocused(false)}
        />

        <div ref={caretRef} className="absolute left-0 top-0 w-[3px] bg-sky-500 rounded-full transition-transform duration-75 pointer-events-none" style={{opacity:0}} />
        <div className="flex flex-wrap gap-y-0.5 sm:gap-y-1">
          {text.split('').map((ch,i)=>(
            <span key={i} ref={el=>{ if(el) spansRef.current[i]=el }}
              className={`mono text-base sm:text-lg md:text-xl leading-7 sm:leading-8 px-[1px] rounded ${i===0 ? 'underline decoration-2 decoration-sky-400 underline-offset-4 text-slate-900' : 'text-slate-400'}`}>
              {ch===' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>
        <p className="text-[10px] sm:text-[11px] font-bold tracking-widest text-slate-400 mt-2 sm:mt-3">
          <span className="hidden sm:inline">FOCUS HERE & TYPE — </span>{allowBackspace ? 'Backspace OK' : 'No backspace'} · {isCountdown ? `${timer.durationMs/1000}s` : 'Count-up'}
        </p>

        {/* Mobile tap-to-start overlay */}
        {!inputFocused && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-2xl z-20 sm:hidden pointer-events-none">
            <div className="text-center px-4">
              <div className="text-3xl mb-2">👆</div>
              <div className="text-sm font-black text-slate-700">Tap here to start typing</div>
              <div className="text-[11px] font-bold text-slate-400 mt-1">Your keyboard will appear</div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border-2 border-slate-900 p-2 sm:p-3 shadow flex justify-center mobile-overflow-x">
        <VirtualKeyboard nextChar={nextChar} pressedKey={pressed} />
      </div>
    </div>
  )
}
