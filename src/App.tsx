import { useState, useCallback, useMemo } from 'react'
import { lessons, generatePractice } from './lessons/data'
import { LessonMap } from './components/LessonMap'
import { TypingScreen } from './components/TypingScreen'
import { ResultsScreen } from './components/ResultsScreen'
import { loadStore, saveStore, starsFor } from './storage/store'
import type { Store } from './storage/store'
import { useSounds } from './audio/useSounds'
import { calcScore } from './engine/typingEngine'
import type { TypingSession } from './engine/typingEngine'

type View = { kind:'map' } | { kind:'typing'; id:string; text:string; allowBackspace:boolean; timer: {mode:'countup'|'countdown'; durationMs:number} } | { kind:'results'; wpm:number; acc:number; xpEarned:number; stars:number; lessonId:string|null; text:string; allowBackspace:boolean; elapsedMs:number; timedOut:boolean; timer: {mode:'countup'|'countdown'; durationMs:number} }

export default function App(){
  const [store, setStore] = useState<Store>(()=>loadStore())
  const [view, setView] = useState<View>({kind:'map'})
  const sounds = useSounds(store.settings.sound)
  const persist = useCallback((fn:(s:Store)=>void)=>{
    setStore(prev=>{
      const next = structuredClone(prev) as Store
      fn(next); saveStore(next); return next
    })
  }, [])

  const timerForLesson = useCallback((_lessonId: string | null)=>{
    // global default, per-lesson override could be added later — for now global controls all
    return { mode: store.settings.timerMode, durationMs: store.settings.timerDurationMs } as const
  }, [store.settings.timerMode, store.settings.timerDurationMs])

  const handleSelect = (id:string)=>{
    const l = lessons.find(x=>x.id===id)!
    const timer = timerForLesson(l.id)
    setView({kind:'typing', id:l.id, text:l.text, allowBackspace: !l.noBackspace, timer})
  }
  const handlePractice = (text:string)=>{
    const timer = timerForLesson(null)
    setView({kind:'typing', id:'practice', text, allowBackspace:true, timer})
  }
  const handleComplete = useCallback((s:TypingSession, timedOut: boolean)=>{
    const wpm = s.wpm()
    const acc = s.accuracy()
    const stars = starsFor(acc,wpm)
    const xpEarned = calcScore(wpm, acc, s.bestStreak)
    const elapsedMs = s.elapsed()
    const lessonId = (view as {id?:string}).id ?? null
    const isPractice = lessonId==='practice'
    const timer = (view as {timer?:{mode:'countup'|'countdown';durationMs:number}}).timer ?? { mode:'countup' as const, durationMs: 60000 }
    if (!isPractice && lessonId) {
      persist(st=>{
        const prev = st.progress[lessonId]
        const bestWpm = Math.max(prev?.bestWpm ?? 0, wpm)
        const bestAcc = Math.max(prev?.bestAcc ?? 0, acc)
        const completed = acc >= 90 || timedOut // timed-out counts as attempt, but completion still requires accuracy? keep lenient: show results but don't gate unlock on timeout? We'll still require 90 acc to mark completed
        const actuallyCompleted = acc >= 90
        const keepCompleted = prev?.completed || actuallyCompleted
        const bestStars = Math.max(prev?.stars ?? 0, stars)
        // per-mode bests
        let bestTimeMs = prev?.bestTimeMs
        let bestCountdownScore = prev?.bestCountdownScore
        let bestCountdownWpm = prev?.bestCountdownWpm
        if (timer.mode==='countup' && actuallyCompleted) {
          bestTimeMs = prev?.bestTimeMs ? Math.min(prev.bestTimeMs, elapsedMs) : elapsedMs
        }
        if (timer.mode==='countdown') {
          const score = s.correctChars
          if (!prev?.bestCountdownScore || score > prev.bestCountdownScore) { bestCountdownScore = score; bestCountdownWpm = wpm }
        }
        st.progress[lessonId] = { bestWpm, bestAcc, completed: !!keepCompleted, stars: bestStars, bestTimeMs, bestCountdownScore, bestCountdownWpm }
        st.xp += xpEarned
        // avoid unused var warning
        void completed
      })
    } else {
      persist(st=>{ st.xp += xpEarned })
    }
    const text = s.target
    const allowBackspace = s.allowBackspace
    setView({kind:'results', wpm, acc, xpEarned, stars, lessonId: isPractice?null:lessonId, text, allowBackspace, elapsedMs, timedOut, timer})
  }, [view, persist])

  const currentLessonIdx = useMemo(()=> lessons.findIndex(l=>l.id===(view as {lessonId?:string}).lessonId), [view])

  return (
    <div className="min-h-screen bg-[#f8f7ff]">
      <header className="sticky top-0 z-10 bg-white border-b-2 border-slate-900">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between">
          <div className="font-black text-base sm:text-lg tracking-tight">⌨️ KEY QUEST</div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] sm:text-xs font-black bg-amber-300 border-2 border-slate-900 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full no-select">{store.xp} XP</span>
            <button onClick={()=>persist(s=>{s.settings.sound=!s.settings.sound})} className="text-xs font-black px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full border-2 border-slate-900 bg-white active:scale-95 transition-transform no-select">{store.settings.sound?'🔊':'🔇'}</button>
          </div>
        </div>
      </header>

      {view.kind==='map' && <LessonMap store={store} onSelect={handleSelect} onPractice={handlePractice} onSettingsChange={persist} />}

      {view.kind==='typing' && (
        <TypingScreen key={view.id+view.text+view.timer.mode+view.timer.durationMs} text={view.text} allowBackspace={view.allowBackspace} xp={store.xp} timer={view.timer} onComplete={handleComplete} onExit={()=>setView({kind:'map'})} sounds={sounds} />
      )}

      {view.kind==='results' && (
        <ResultsScreen wpm={view.wpm} acc={view.acc} xpEarned={view.xpEarned} stars={view.stars} elapsedMs={view.elapsedMs} timedOut={view.timedOut} timer={view.timer}
          onRetry={()=>setView({kind:'typing', id: view.lessonId ?? 'practice', text: view.text, allowBackspace: view.allowBackspace, timer: view.timer})}
          onMap={()=>setView({kind:'map'})}
          onNext={()=>{
            const next = lessons[currentLessonIdx+1]
            const t = next ? timerForLesson(next.id) : timerForLesson(null)
            if (next) setView({kind:'typing', id:next.id, text:next.text, allowBackspace: !next.noBackspace, timer: t})
            else setView({kind:'map'})
          }} />
      )}

      {view.kind==='results' && !view.lessonId && (
        <div className="text-center pb-4">
          <button onClick={()=>handlePractice(generatePractice(store.settings.difficulty))} className="text-xs font-black underline">New practice text →</button>
        </div>
      )}
    </div>
  )
}
