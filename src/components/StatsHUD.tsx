export function StatsHUD({ wpm, acc, streak, xp }: { wpm:number; acc:number; streak:number; xp:number }) {
  return (
    <div className="flex gap-2 sm:gap-3 flex-wrap">
      <Stat label="WPM" value={String(wpm)} color="bg-sky-500" />
      <Stat label="ACC" value={`${acc}%`} color={acc>=90 ? 'bg-emerald-500' : acc>=70 ? 'bg-yellow-500':'bg-red-500'} />
      <Stat label="COMBO" value={`×${streak}`} color={streak>=10 ? 'bg-orange-500 animate-pulse' : streak>=5 ? 'bg-violet-500' : 'bg-slate-400'} />
      <Stat label="XP" value={String(xp)} color="bg-amber-500" />
    </div>
  )
}
function Stat({label,value,color}:{label:string;value:string;color:string}) {
  return <div className={`${color} text-white rounded-xl px-3 py-1.5 min-w-[66px] text-center shadow`}>
    <div className="text-[10px] font-black tracking-widest opacity-90">{label}</div>
    <div className="text-lg font-black leading-none">{value}</div>
  </div>
}
