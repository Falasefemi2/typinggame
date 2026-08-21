// Pure TS - no React imports - unit testable
export type Keystroke = { char: string; expected: string; correct: boolean; ts: number }

export function calcWPM(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0
  const minutes = elapsedMs / 60000
  return Math.round((correctChars / 5) / minutes)
}

export function calcAccuracy(correctChars: number, totalTyped: number): number {
  if (totalTyped === 0) return 100
  return Math.round((correctChars / totalTyped) * 100)
}

export function calcScore(wpm: number, accuracy: number, streakBest: number): number {
  return Math.round(wpm * 4 + accuracy * 2 + streakBest * 5)
}

export function rankForXp(xp: number): { title: string; nextAt: number } {
  const ranks: [number, string][] = [
    [0, 'Keyboard Rookie'],
    [500, 'Speed Cadet'],
    [1500, 'Key Sprinter'],
    [3500, 'Typing Ninja'],
    [7000, 'Keyboard Master'],
    [12000, 'Legend of Keys'],
  ]
  let idx = 0
  for (let i = 0; i < ranks.length; i++) if (xp >= ranks[i][0]) idx = i
  const title = ranks[idx][1]
  const nextAt = idx + 1 < ranks.length ? ranks[idx + 1][0] : ranks[idx][0]
  return { title, nextAt }
}

export function formatTime(ms: number): string {
  const totalS = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(totalS / 60)
  const s = totalS % 60
  return `${String(m).padStart(1,'0')}:${String(s).padStart(2,'0')}`
}

export type TimerMode = 'countup' | 'countdown'
export type TimerConfig = { mode: TimerMode; durationMs: number } // durationMs only used when mode===countdown

export class TypingSession {
  target: string
  pos = 0
  correctness: (boolean | null)[]
  keystrokes: Keystroke[] = []
  startTime: number | null = null
  correctChars = 0
  errors = 0
  streak = 0
  bestStreak = 0
  allowBackspace: boolean
  timer: TimerConfig

  constructor(target: string, allowBackspace = true, timer: TimerConfig = { mode: 'countup', durationMs: 60000 }) {
    this.target = target
    this.allowBackspace = allowBackspace
    this.timer = timer
    this.correctness = Array(target.length).fill(null)
  }

  handleKey(key: string, now = performance.now()): { action: 'typed' | 'backspace' | 'ignored'; correct?: boolean; done?: boolean } {
    if (key === 'Backspace') {
      if (!this.allowBackspace || this.pos === 0) return { action: 'ignored' }
      this.pos--
      const wasCorrect = this.correctness[this.pos]
      if (wasCorrect === true) this.correctChars--
      if (wasCorrect === false) this.errors--
      this.correctness[this.pos] = null
      return { action: 'backspace' }
    }
    if (key.length !== 1) return { action: 'ignored' }
    if (this.pos >= this.target.length) return { action: 'ignored' }

    if (this.startTime === null) this.startTime = now

    const expected = this.target[this.pos]
    const correct = key === expected
    this.correctness[this.pos] = correct
    this.keystrokes.push({ char: key, expected, correct, ts: now })
    if (correct) {
      this.correctChars++
      this.streak++
      this.bestStreak = Math.max(this.bestStreak, this.streak)
    } else {
      this.errors++
      this.streak = 0
    }
    this.pos++
    const done = this.pos >= this.target.length
    return { action: 'typed', correct, done }
  }

  elapsed(now = performance.now()): number {
    if (this.startTime === null) return 0
    return now - this.startTime
  }

  remaining(now = performance.now()): number {
    if (this.timer.mode !== 'countdown') return 0
    if (this.startTime === null) return this.timer.durationMs
    return Math.max(0, this.timer.durationMs - this.elapsed(now))
  }

  isExpired(now = performance.now()): boolean {
    return this.timer.mode === 'countdown' && this.startTime !== null && this.elapsed(now) >= this.timer.durationMs
  }

  wpm(now = performance.now()): number {
    return calcWPM(this.correctChars, this.elapsed(now))
  }
  accuracy(): number {
    const total = this.correctChars + this.errors
    return calcAccuracy(this.correctChars, total)
  }
}
