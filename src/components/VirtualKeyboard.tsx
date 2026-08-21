const ROWS: string[][] = [
  ['`','1','2','3','4','5','6','7','8','9','0','-','='],
  ['q','w','e','r','t','y','u','i','o','p','[',']'],
  ['a','s','d','f','g','h','j','k','l',';',"'" ],
  ['z','x','c','v','b','n','m',',','.','/'],
]
const FINGER: Record<string,string> = {
  q:'pinky',a:'pinky',z:'pinky', '1':'pinky','`':'pinky',
  w:'ring',s:'ring',x:'ring','2':'ring',
  e:'middle',d:'middle',c:'middle','3':'middle',
  r:'indexL',f:'indexL',v:'indexL','4':'indexL',t:'indexL',g:'indexL',b:'indexL','5':'indexL',
  y:'indexR',h:'indexR',n:'indexR','6':'indexR',u:'indexR',j:'indexR',m:'indexR','7':'indexR',
  i:'middle',k:'middle',',':'middle','8':'middle',
  o:'ring',l:'ring','.':'ring','9':'ring',
  p:'pinky',';':'pinky','/':'pinky','0':'pinky','-':'pinky','=':'pinky',"'":'pinky','[':'pinky',']':'pinky',
}
const FINGER_COLOR: Record<string,string> = {
  pinky:'bg-pink-400', ring:'bg-orange-400', middle:'bg-emerald-400', indexL:'bg-sky-400', indexR:'bg-violet-400'
}

export function VirtualKeyboard({ nextChar, pressedKey }: { nextChar: string; pressedKey: string | null }) {
  const next = nextChar.toLowerCase()
  return (
    <div className="flex flex-col items-center gap-1 sm:gap-1.5 select-none">
      {ROWS.map((row,i)=>(
        <div key={i} className="flex gap-[3px] sm:gap-1">
          {row.map(k=>{
            const isNext = k === next || (next===' ' && k===' ' ) // space handled separately
            const finger = FINGER[k] ?? 'indexL'
            const pressed = pressedKey?.toLowerCase() === k
            return (
              <div key={k}
                className={`mono w-[26px] h-[34px] sm:w-9 sm:h-10 md:w-10 md:h-11 rounded-md sm:rounded-lg flex items-center justify-center text-[11px] sm:text-sm font-bold border-b-[3px] sm:border-b-2 transition-all duration-75
                  ${pressed ? 'bg-yellow-300 scale-90 border-yellow-600 -translate-y-0' : isNext ? `${FINGER_COLOR[finger]} text-white border-black/20 scale-105 shadow-lg` : 'bg-white border-slate-300 text-slate-700 shadow-sm'}
                  ${isNext && !pressed ? 'animate-pulse' : ''}`}>
                {k}
              </div>
            )
          })}
          {i===3 && (
            <div className={`mono w-[100px] sm:w-[120px] md:w-[140px] h-[34px] sm:h-10 md:h-11 rounded-md sm:rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-bold border-b-[3px] sm:border-b-2 transition-all
              ${next===' ' ? 'bg-yellow-300 border-yellow-600 scale-105' : pressedKey===' ' ? 'bg-yellow-300 scale-90' : 'bg-white border-slate-300 text-slate-500'}`}>SPACE</div>
          )}
        </div>
      ))}
      <div className="hidden sm:flex gap-2 mt-1 text-[10px] font-bold tracking-widest">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-pink-400"/>PINKY</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-orange-400"/>RING</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-400"/>MID</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-sky-400"/>L-INDEX</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-violet-400"/>R-INDEX</span>
      </div>
    </div>
  )
}
