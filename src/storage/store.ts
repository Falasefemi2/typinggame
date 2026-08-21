const KEY = 'keyquest/v3'

export type LessonProgress = {
  bestWpm: number; bestAcc: number; completed: boolean; stars: number
  bestTimeMs?: number // count-up: lowest elapsed for completion
  bestCountdownScore?: number // countdown: highest score (correct chars) under time
  bestCountdownWpm?: number
}
export type TimerMode = 'countup' | 'countdown'
export type Store = {
  version: 3
  xp: number
  progress: Record<string, LessonProgress>
  settings: { sound: boolean; difficulty: 'easy'|'normal'; timerMode: TimerMode; timerDurationMs: number }
}

const defaults: Store = { version: 3, xp: 0, progress: {}, settings: { sound: true, difficulty: 'normal', timerMode: 'countup', timerDurationMs: 60000 } }

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      // migrate from v2 if exists
      const v2 = localStorage.getItem('keyquest/v2')
      if (v2) {
        try {
          const p = JSON.parse(v2) as Partial<Store>
          return { ...defaults, ...p, progress: (p.progress ?? {}) as Record<string,LessonProgress>, settings: { ...defaults.settings, ...(p.settings as object ?? {}) } } as Store
        } catch {}
      }
      return { ...defaults }
    }
    const parsed = JSON.parse(raw) as Partial<Store>
    return { ...defaults, ...parsed, progress: parsed.progress ?? {}, settings: { ...defaults.settings, ...(parsed.settings as object ?? {}) } } as Store
  } catch { return { ...defaults } }
}
export function saveStore(s: Store) { localStorage.setItem(KEY, JSON.stringify(s)) }

export function starsFor(acc: number, wpm: number): number {
  if (acc < 90) return 0
  if (acc >= 97 && wpm >= 35) return 3
  if (acc >= 93 && wpm >= 25) return 2
  return 1
}
