import { useEffect, useState } from 'react'
import { formatTime } from '../engine/typingEngine'
export function ResultsScreen({ wpm, acc, xpEarned, stars, elapsedMs, timedOut, timer, onNext, onRetry, onMap }:{
  wpm:number; acc:number; xpEarned:number; stars:number; elapsedMs:number; timedOut:boolean; timer:{mode:'countup'|'countdown'; durationMs:number}; onNext:()=>void; onRetry:()=>void; onMap:()=>void
}) {
  const [show, setShow] = useState(false)
  useEffect(()=>{ const t=setTimeout(()=>setShow(true), 100); return ()=>clearTimeout(t)},[])
  const actuallyPassed = acc >= 90
  return (
    <div className="max-w-lg mx-auto p-3 sm:p-6 text-center">
      <div className={`bg-white rounded-2xl sm:rounded-[24px] border-4 ${timedOut ? 'border-amber-400' : actuallyPassed?'border-emerald-400':'border-amber-400'} shadow-[4px_4px_0_0_#0f172a] sm:shadow-[8px_8px_0_0_#0f172a] p-4 sm:p-8 flex flex-col gap-3 sm:gap-4 ${show?'animate-bounceIn':''}`}>
        <div className="text-4xl sm:text-6xl">{timedOut ? '⏱' : actuallyPassed ? '🏆' : '💪'}</div>
        <h2 className="text-xl sm:text-3xl font-black">{timedOut ? (actuallyPassed ? 'TIME! GREAT RUN!' : 'TIME!') : actuallyPassed ? 'LEVEL CLEAR!' : 'KEEP GOING!'}</h2>
        <p className="text-slate-500 font-bold text-xs sm:text-sm px-2">
          {timedOut ? `Time's up — you typed at ${wpm} WPM. ${actuallyPassed ? 'Next level unlocked!' : 'Need 90% accuracy to unlock next.'}` : actuallyPassed ? 'You smashed it — next level unlocked!' : 'Need 90% accuracy to unlock next. Try again!'}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
          <StatBox label="WPM" value={String(wpm)} delay={0} show={show} />
          <StatBox label="ACC" value={`${acc}%`} delay={100} show={show} />
          <StatBox label={timer.mode==='countdown' ? 'SCORE' : 'TIME'} value={timer.mode==='countdown' ? formatTime(elapsedMs) : formatTime(elapsedMs)} delay={180} show={show} />
          <StatBox label="XP" value={`+${xpEarned}`} delay={260} show={show} />
        </div>
        {timedOut && <div className="text-[10px] sm:text-xs font-black tracking-widest text-amber-600 bg-amber-100 border-2 border-amber-300 rounded-full px-2 sm:px-3 py-1 w-fit mx-auto">⏱ TIMED CHALLENGE — {timer.durationMs/1000}s</div>}

        <div className="flex justify-center gap-1 text-2xl sm:text-3xl">
          {[1,2,3].map(i=><span key={i} className={i<=stars?'':'opacity-20'}>{i<=stars?'⭐':'☆'}</span>)}
        </div>

        <div className="flex gap-2 justify-center flex-wrap mt-2">
          <button onClick={onRetry} className="flex-1 sm:flex-none px-4 sm:px-5 py-3 sm:py-2.5 rounded-full bg-white border-2 border-slate-900 font-black shadow active:scale-95 transition-transform text-sm">RETRY</button>
          <button onClick={onMap} className="flex-1 sm:flex-none px-4 sm:px-5 py-3 sm:py-2.5 rounded-full bg-white border-2 border-slate-900 font-black shadow active:scale-95 transition-transform text-sm">MAP</button>
          {actuallyPassed && <button onClick={onNext} className="flex-1 sm:flex-none px-5 sm:px-6 py-3 sm:py-2.5 rounded-full bg-emerald-500 text-white border-2 border-slate-900 font-black shadow active:scale-95 transition-transform text-sm">NEXT →</button>}
        </div>
      </div>
    </div>
  )
}
function StatBox({label,value,show,delay}:{label:string;value:string;show:boolean;delay:number}) {
  return <div className={`bg-slate-900 text-white rounded-2xl py-3 transition-all duration-500 ${show?'translate-y-0 opacity-100':'translate-y-4 opacity-0'}`} style={{transitionDelay:`${delay}ms`}}>
    <div className="text-[10px] font-black tracking-widest opacity-70">{label}</div>
    <div className="text-xl font-black mono">{value}</div>
  </div>
}
