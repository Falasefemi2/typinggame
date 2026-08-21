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
    <div className="max-w-3xl mx-auto p-4 flex flex-col gap-6">
      {/* Rank + Settings - chunky neo-brutalist card */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-[6px_6px_0_0_#38bdf8] border-2 border-slate-900">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-[180px]">
            <div className="text-[11px] font-black tracking-[0.18em] text-sky-300">RANK</div>
            <div className="text-xl font-black leading-none mt-0.5">{title}</div>
            <div className="text-xs font-bold text-slate-400 mt-1">{store.xp} XP → {nextAt} XP</div>
            <div className="h-2.5 bg-slate-700 rounded-full mt-2 w-full max-w-[220px] overflow-hidden border border-slate-600"><div className="h-full bg-sky-400 rounded-full transition-all" style={{width:`${progressPct}%`}}/></div>
          </div>
          <div className="text-5xl hidden sm:block">🎮</div>
          <div className="flex flex-col gap-2">
            <button onClick={()=>onPractice(generatePractice(store.settings.difficulty))} className="px-4 py-2 rounded-full bg-amber-400 text-slate-900 font-black text-sm border-2 border-white shadow hover:translate-y-[-1px] transition">FREE PRACTICE</button>
          </div>
        </div>

        {/* Timer settings - distinctive toggle, not a plain form */}
        <div className="mt-4 bg-white text-slate-900 rounded-xl p-3 border-2 border-slate-900 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-black">
            <span className="w-7 h-7 rounded-full bg-violet-500 text-white grid place-items-center">⏱</span>
            TIMER MODE
          </div>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full border-2 border-slate-900 w-fit">
            {(['countup','countdown'] as const).map(m=>(
              <button key={m} onClick={()=>onSettingsChange(s=>{ s.settings.timerMode=m })}
                className={`px-3 py-1.5 rounded-full text-xs font-black transition ${store.settings.timerMode===m ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}>
                {m==='countup' ? 'COUNT-UP' : 'TIMED CHALLENGE'}
              </button>
            ))}
          </div>
          {store.settings.timerMode==='countdown' && (
            <div className="flex items-center gap-1.5 ml-0 sm:ml-auto">
              <span className="text-[11px] font-black tracking-widest text-slate-500">DURATION</span>
              {DURATIONS.map(d=>(
                <button key={d} onClick={()=>onSettingsChange(s=>{ s.settings.timerDurationMs=d })}
                  className={`px-2.5 py-1 rounded-full text-xs font-black border-2 transition ${store.settings.timerDurationMs===d ? 'bg-amber-400 border-slate-900 text-slate-900' : 'bg-white border-slate-300 text-slate-600 hover:border-slate-900'}`}>
                  {d/1000}s
                </button>
              ))}
            </div>
          )}
          {store.settings.timerMode==='countup' && (
            <span className="text-xs font-bold text-slate-500 sm:ml-auto">Starts on first keystroke · Best time saved</span>
          )}
        </div>
        <p className="text-[11px] font-bold text-slate-400 mt-2">Tip: Count-up is chill — countdown is a fun sprint. Timer always starts when you type the first key.</p>
      </div>

      {tiers.map(tier=>(
        <div key={tier}>
          <h3 className="font-black text-slate-800 tracking-widest text-xs mb-2">{tier.toUpperCase()}</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {lessons.filter(l=>l.tier===tier).map(l=>{
              const unlocked = isUnlocked(l.id)
              const prog = store.progress[l.id]
              const stars = prog?.stars ?? 0
              return (
                <button key={l.id} disabled={!unlocked} onClick={()=>onSelect(l.id)}
                  className={`text-left rounded-2xl border-2 p-4 flex flex-col gap-1.5 transition shadow
                    ${!unlocked ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed' : prog?.completed ? 'bg-emerald-50 border-emerald-300 hover:scale-[1.02]' : 'bg-white border-slate-900 hover:scale-[1.02] hover:shadow-lg'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black tracking-widest text-slate-500">{l.tier}</span>
                    <span>{!unlocked ? '🔒' : prog?.completed ? '✅' : '▶️'}</span>
                  </div>
                  <div className="font-black text-slate-900 leading-tight">{l.title}</div>
                  <div className="mono text-xs text-slate-500 truncate">{l.text.slice(0,48)}…</div>
                  {prog && (
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-bold items-center">
                      <span className="bg-slate-900 text-white px-2 py-0.5 rounded-full">{prog.bestWpm} WPM</span>
                      <span className="px-1">{prog.bestAcc}%</span>
                      {prog.bestTimeMs!=null && <span className="bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full border border-sky-300">⏱ {formatTime(prog.bestTimeMs)}</span>}
                      {prog.bestCountdownScore!=null && <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-300">⚡ {prog.bestCountdownScore} chars</span>}
                      <span className="ml-auto">{'⭐'.repeat(stars)}</span>
                    </div>
                  )}
                  {l.noBackspace && <span className="text-[10px] font-black bg-amber-200 px-2 py-0.5 rounded-full w-fit">NO BACKSPACE</span>}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      <div className="bg-white rounded-2xl border-2 border-slate-900 p-4 shadow">
        <h4 className="font-black tracking-tight">BADGES</h4>
        <div className="flex gap-2 flex-wrap mt-2">
          {['Keyboard Rookie','Speed Cadet','Key Sprinter','Typing Ninja','Keyboard Master','Legend of Keys'].map((r,i)=>{
            const need=[0,500,1500,3500,7000,12000][i]
            const got=store.xp>=need
            return <span key={r} className={`px-3 py-1 rounded-full border-2 font-black text-xs ${got?'bg-amber-300 border-slate-900':'bg-slate-100 border-slate-300 opacity-50'}`}>{got?'🏅':''} {r}</span>
          })}
        </div>
      </div>
    </div>
  )
}
