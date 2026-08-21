import { lessons, generatePractice } from '../lessons/data'
import { rankForXp } from '../engine/typingEngine'
import { formatTime } from '../engine/typingEngine'
import type { Store } from '../storage/store'

const DURATIONS = [30_000, 60_000, 120_000] as const

export function LessonMap({ store, onSelect, onPractice, onSettingsChange }:{
  store: Store; onSelect:(id:string)=>void; onPractice:(text:string)=>void; onSettingsChange:(fn:(s:Store)=>void)=>void
}) {
  const { title, nextAt } = rankForXp(store.xp)
  const progressPct = Math.min(100, Math.round((store.xp/nextAt)*100))
  const tiers = [...new Set(lessons.map(l=>l.tier))]

  const isUnlocked = (id:string)=>{
    const l = lessons.find(x=>x.id===id)!
    if (!l.unlockAfter) return true
    const p = store.progress[l.unlockAfter]
    return !!p && p.completed
  }

  return (
    <div className="max-w-3xl mx-auto p-2.5 sm:p-4 flex flex-col gap-4 sm:gap-6">
      {/* Rank + Settings - chunky neo-brutalist card */}
      <div className="bg-slate-900 text-white rounded-2xl p-3 sm:p-4 shadow-[4px_4px_0_0_#38bdf8] sm:shadow-[6px_6px_0_0_#38bdf8] border-2 border-slate-900">
        <div className="flex items-start justify-between gap-3 sm:gap-4 flex-wrap">
          <div className="flex-1 min-w-[140px]">
            <div className="text-[10px] sm:text-[11px] font-black tracking-[0.18em] text-sky-300">RANK</div>
            <div className="text-lg sm:text-xl font-black leading-none mt-0.5">{title}</div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-400 mt-1">{store.xp} XP → {nextAt} XP</div>
            <div className="h-2 sm:h-2.5 bg-slate-700 rounded-full mt-1.5 sm:mt-2 w-full max-w-[220px] overflow-hidden border border-slate-600"><div className="h-full bg-sky-400 rounded-full transition-all" style={{width:`${progressPct}%`}}/></div>
          </div>
          <div className="text-4xl sm:text-5xl hidden sm:block">🎮</div>
          <div className="flex flex-col gap-2">
            <button onClick={()=>onPractice(generatePractice(store.settings.difficulty))} className="px-3 sm:px-4 py-2 rounded-full bg-amber-400 text-slate-900 font-black text-xs sm:text-sm border-2 border-white shadow active:scale-95 transition-transform no-select">FREE PRACTICE</button>
          </div>
        </div>

        {/* Timer settings */}
        <div className="mt-3 sm:mt-4 bg-white text-slate-900 rounded-xl p-2.5 sm:p-3 border-2 border-slate-900 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-black">
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-violet-500 text-white grid place-items-center text-xs sm:text-sm">⏱</span>
              TIMER
            </div>
            <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-100 p-0.5 rounded-full border-2 border-slate-900 w-fit">
              {(['countup','countdown'] as const).map(m=>(
                <button key={m} onClick={()=>onSettingsChange(s=>{ s.settings.timerMode=m })}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-black transition active:scale-95 no-select ${store.settings.timerMode===m ? 'bg-slate-900 text-white shadow' : 'text-slate-600'}`}>
                  {m==='countup' ? 'FREE' : 'TIMED'}
                </button>
              ))}
            </div>
          </div>
          {store.settings.timerMode==='countdown' && (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-[10px] sm:text-[11px] font-black tracking-widest text-slate-500">TIME</span>
              {DURATIONS.map(d=>(
                <button key={d} onClick={()=>onSettingsChange(s=>{ s.settings.timerDurationMs=d })}
                  className={`px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-black border-2 transition active:scale-95 no-select ${store.settings.timerDurationMs===d ? 'bg-amber-400 border-slate-900 text-slate-900' : 'bg-white border-slate-300 text-slate-600'}`}>
                  {d/1000}s
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {tiers.map(tier=>(
        <div key={tier}>
          <h3 className="font-black text-slate-800 tracking-widest text-[11px] sm:text-xs mb-2">{tier.toUpperCase()}</h3>
          <div className="grid sm:grid-cols-2 gap-2 sm:gap-3">
            {lessons.filter(l=>l.tier===tier).map(l=>{
              const unlocked = isUnlocked(l.id)
              const prog = store.progress[l.id]
              const stars = prog?.stars ?? 0
              return (
                <button key={l.id} disabled={!unlocked} onClick={()=>onSelect(l.id)}
                  className={`text-left rounded-xl sm:rounded-2xl border-2 p-3 sm:p-4 flex flex-col gap-1 sm:gap-1.5 transition active:scale-[0.98] no-select
                    ${!unlocked ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed active:scale-100' : prog?.completed ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-slate-900 shadow'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-[11px] font-black tracking-widest text-slate-500">{l.tier}</span>
                    <span className="text-sm sm:text-base">{!unlocked ? '🔒' : prog?.completed ? '✅' : '▶️'}</span>
                  </div>
                  <div className="font-black text-slate-900 leading-tight text-sm sm:text-base">{l.title}</div>
                  <div className="mono text-[11px] sm:text-xs text-slate-500 truncate">{l.text.slice(0,40)}…</div>
                  {prog && (
                    <div className="flex flex-wrap gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-bold items-center">
                      <span className="bg-slate-900 text-white px-1.5 sm:px-2 py-0.5 rounded-full">{prog.bestWpm} WPM</span>
                      <span className="px-0.5 sm:px-1">{prog.bestAcc}%</span>
                      {prog.bestTimeMs!=null && <span className="bg-sky-100 text-sky-700 px-1.5 sm:px-2 py-0.5 rounded-full border border-sky-300">⏱ {formatTime(prog.bestTimeMs)}</span>}
                      {prog.bestCountdownScore!=null && <span className="bg-amber-100 text-amber-800 px-1.5 sm:px-2 py-0.5 rounded-full border border-amber-300">⚡ {prog.bestCountdownScore}</span>}
                      <span className="ml-auto text-xs sm:text-sm">{'⭐'.repeat(stars)}</span>
                    </div>
                  )}
                  {l.noBackspace && <span className="text-[9px] sm:text-[10px] font-black bg-amber-200 px-1.5 sm:px-2 py-0.5 rounded-full w-fit">NO BACKSPACE</span>}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      <div className="bg-white rounded-2xl border-2 border-slate-900 p-3 sm:p-4 shadow">
        <h4 className="font-black tracking-tight text-sm sm:text-base">BADGES</h4>
        <div className="flex gap-1.5 sm:gap-2 flex-wrap mt-2">
          {['Keyboard Rookie','Speed Cadet','Key Sprinter','Typing Ninja','Keyboard Master','Legend of Keys'].map((r,i)=>{
            const need=[0,500,1500,3500,7000,12000][i]
            const got=store.xp>=need
            return <span key={r} className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border-2 font-black text-[10px] sm:text-xs ${got?'bg-amber-300 border-slate-900':'bg-slate-100 border-slate-300 opacity-50'}`}>{got?'🏅':''} {r}</span>
          })}
        </div>
      </div>
    </div>
  )
}
