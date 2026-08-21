export function StatsHUD({ wpm, acc, streak, xp }: { wpm:number; acc:number; streak:number; xp:number }) {
  return (
    <div className="flex gap-1 sm:gap-2">
      <Stat label="WPM" value={String(wpm)} color="bg-sky-500" />
      <Stat label="ACC" value={`${acc}%`} color={acc>=90 ? 'bg-emerald-500' : acc>=70 ? 'bg-yellow-500':'bg-red-500'} />
      <Stat label="COMBO" value={`×${streak}`} color={streak>=10 ? 'bg-orange-500 animate-pulse' : streak>=5 ? 'bg-violet-500' : 'bg-slate-400'} />
    </div>
  )
}
function Stat({label,value,color}:{label:string;value:string;color:string}) {
  return <div className={`${color} text-white rounded-lg sm:rounded-xl px-1.5 sm:px-3 py-1 sm:py-1.5 min-w-[44px] sm:min-w-[56px] text-center shadow`}>
    <div className="text-[8px] sm:text-[10px] font-black tracking-widest opacity-90">{label}</div>
    <div className="text-sm sm:text-lg font-black leading-none">{value}</div>
  </div>
}
