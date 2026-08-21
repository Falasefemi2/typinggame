export type Lesson = { id: string; title: string; text: string; tier: string; unlockAfter?: string; noBackspace?: boolean }

export const lessons: Lesson[] = [
  // ── Home Row ──────────────────────────────────────────────
  { id: 'homerow-1', title: 'Home Row: F & J', text: 'ff jj fj jf jff fjj fjfj jf jf fj fj', tier: 'Home Row' },
  { id: 'homerow-2', title: 'Home Row: D & K', text: 'dd kk dk kd dkk fdd jkk dk dk fd jk kj df', tier: 'Home Row', unlockAfter: 'homerow-1' },
  { id: 'homerow-3', title: 'Home Row: All Keys', text: 'asdf jkl; fdsa ;lkj as df jk l; sad fad jal lad ask', tier: 'Home Row', unlockAfter: 'homerow-2' },
  { id: 'homerow-4', title: 'Home Row Words', text: 'as sad lad fad fall ask all salad flask falls', tier: 'Home Row', unlockAfter: 'homerow-3', noBackspace: true },

  // ── Top Row ───────────────────────────────────────────────
  { id: 'toprow-1', title: 'Top Row: QWERTY', text: 'qwe rty qwer tyui qwerty trew qwe rty wqer', tier: 'Top Row', unlockAfter: 'homerow-4' },
  { id: 'toprow-2', title: 'Top Row Mix', text: 'we quit yet pretty write quite every typewriter', tier: 'Top Row', unlockAfter: 'toprow-1' },

  // ── Bottom Row ────────────────────────────────────────────
  { id: 'bottom-1', title: 'Bottom Row: ZXCV', text: 'zx cv zxcv bnm zx cvbn mzx cvb zxc vbn', tier: 'Bottom Row', unlockAfter: 'toprow-2' },
  { id: 'bottom-2', title: 'Mix All Rows', text: 'my lazy fox jumps over quick brown dogs and cats', tier: 'Bottom Row', unlockAfter: 'bottom-1' },

  // ── Numbers (expanded) ────────────────────────────────────
  { id: 'numbers-1', title: 'Numbers 1–5', text: '12 34 15 23 41 123 234 1523 12345 54321', tier: 'Numbers', unlockAfter: 'bottom-2' },
  { id: 'numbers-2', title: 'Numbers 6–0', text: '67 89 06 98 70 678 890 7890 9876 543210', tier: 'Numbers', unlockAfter: 'numbers-1' },
  { id: 'numbers-3', title: 'Number Combos', text: '2024 1984 3.14 42 100 2048 1024 65536 0.5 99', tier: 'Numbers', unlockAfter: 'numbers-2', noBackspace: true },

  // ── Symbols (new) ─────────────────────────────────────────
  { id: 'symbols-1', title: 'Punctuation', text: 'hello! how are you? i am fine, thanks. yes. no, not really.', tier: 'Symbols', unlockAfter: 'numbers-3' },
  { id: 'symbols-2', title: 'Quotes & Brackets', text: 'she said "hello" and he replied \'ok\' then we left [happy] (excited) {ready}.', tier: 'Symbols', unlockAfter: 'symbols-1' },
  { id: 'symbols-3', title: 'Special Characters', text: 'email@site.com 50% off $9.99 #trending @user *bold* &amp; <tag>', tier: 'Symbols', unlockAfter: 'symbols-2' },

  // ── Sentences ─────────────────────────────────────────────
  { id: 'sentences-1', title: 'Sentences I', text: 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.', tier: 'Sentences', unlockAfter: 'symbols-3' },
  { id: 'sentences-2', title: 'Sentences II', text: 'Practice makes perfect when you keep your fingers on the home row and type with rhythm.', tier: 'Sentences', unlockAfter: 'sentences-1' },

  // ── Paragraphs ────────────────────────────────────────────
  { id: 'paragraph-1', title: 'Paragraph Rush', text: 'Typing fast is not about speed at first. It is about accuracy. Keep your eyes on the text, fingers on home row, and let muscle memory do the rest.', tier: 'Paragraphs', unlockAfter: 'sentences-2' },
  { id: 'paragraph-2', title: 'Final Boss', text: 'Legendary typists do not look down. Their hands dance, their minds flow, and words appear as fast as thought itself!', tier: 'Paragraphs', unlockAfter: 'paragraph-1' },

  // ── Speed Challenge (new) ─────────────────────────────────
  { id: 'speed-1', title: 'Quick Sprint', text: 'run jump kick spin dash leap fly slide dodge roll flip', tier: 'Speed Challenge', unlockAfter: 'paragraph-2' },
  { id: 'speed-2', title: 'Power Surge', text: 'the sun sets behind the mountain peaks casting golden light across the valley below as birds fly home', tier: 'Speed Challenge', unlockAfter: 'speed-1', noBackspace: true },
  { id: 'speed-3', title: 'Lightning Round', text: 'every single keystroke matters when you are racing against the clock so stay focused and keep your rhythm', tier: 'Speed Challenge', unlockAfter: 'speed-2' },

  // ── Real World (new) ──────────────────────────────────────
  { id: 'world-1', title: 'Email Draft', text: 'Hi team, just wanted to follow up on the project timeline. Let me know if you need any help. Best regards.', tier: 'Real World', unlockAfter: 'speed-3' },
  { id: 'world-2', title: 'Code Snippet', text: 'function greet(name) { return "Hello, " + name + "!"; } const msg = greet("World"); console.log(msg);', tier: 'Real World', unlockAfter: 'world-1' },
  { id: 'world-3', title: 'Story Time', text: 'Once upon a time in a land far away, there lived a brave knight who sought adventure beyond the castle walls.', tier: 'Real World', unlockAfter: 'world-2', noBackspace: true },
]

const WORDS_EASY = 'the and for you are with have this will can about not but what all from cat dog fox sun run jump play game fun fast code key'.split(' ')
const WORDS_HARD = 'quick brown jumps lazy galaxy vortex jigsaw puzzle rhythm xylograph brilliant dazzling exquisite keyboard momentum adventure'.split(' ')

export function generatePractice(difficulty: 'easy'|'normal' = 'normal', count = 22): string {
  const pool = difficulty === 'easy' ? WORDS_EASY : [...WORDS_EASY, ...WORDS_HARD]
  const out: string[] = []
  for (let i = 0; i < count; i++) out.push(pool[Math.floor(Math.random()*pool.length)])
  return out.join(' ')
}
