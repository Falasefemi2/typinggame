export type Mood = 'idle' | 'happy' | 'oops' | 'fire'
export function Mascot({ mood, combo }: { mood: Mood; combo: number }) {
  const face = mood==='happy' ? '😺' : mood==='oops' ? '😿' : mood==='fire' ? '😸' : '🐱'
  const bubble = mood==='happy' ? 'Nice!' : mood==='oops' ? 'You got this!' : mood==='fire' ? `${combo} streak! 🔥` : 'Let\'s go!'
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`text-5xl transition-transform duration-200 ${mood==='happy' ? 'scale-110 rotate-2' : mood==='oops' ? 'scale-95 -rotate-2' : mood==='fire' ? 'scale-125 animate-bounce' : ''}`}>{face}</div>
      <div className={`text-xs font-black px-3 py-1 rounded-full border-2 border-slate-900 shadow ${mood==='oops' ? 'bg-red-100' : mood==='fire' ? 'bg-orange-200' : 'bg-white'}`}>{bubble}</div>
    </div>
  )
}
