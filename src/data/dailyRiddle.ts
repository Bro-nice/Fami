export interface DailyRiddle {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  answers: string[];
}

const DAILY_RIDDLE_POOL: DailyRiddle[] = [
  {
    id: 'daily_echo',
    title: 'Whisper in the Pines',
    prompt: 'I speak without a mouth and hear without ears. I have no body, yet I wake up with the wind. What am I?',
    hint: 'Shout near the canyon trees outside the window.',
    answers: ['echo'],
  },
  {
    id: 'daily_clock',
    title: 'Ticking Friend',
    prompt: 'What has hands and a face, can’t hold anything, and still runs all day inside the cottage?',
    hint: 'Look above the woven rug!',
    answers: ['clock', 'watch'],
  },
  {
    id: 'daily_book',
    title: 'Quiet Forest Keeper',
    prompt: 'I have leaves like a tree, a spine like a creature, and carry stories without saying a word. What am I?',
    hint: 'Barnaby checks one on the Oak Bookshelf.',
    answers: ['book', 'almanac'],
  },
  {
    id: 'daily_candle',
    title: 'Warm Evening Glow',
    prompt: 'I am tall when I am young and short when I am old. I keep the studio warm at night. What am I?',
    hint: 'It glows brightly until it melts down.',
    answers: ['candle'],
  },
  {
    id: 'daily_shadow',
    title: 'Sunlit Companion',
    prompt: 'I follow you across the wooden floor all day, yet disappear the moment the lamps go out. What am I?',
    hint: 'Look right underneath your boots in the afternoon.',
    answers: ['shadow'],
  },
  {
    id: 'daily_map',
    title: 'Paper Woodland',
    prompt: 'I have cities without houses, forests without trees, and rivers without water. What am I?',
    hint: 'Kiki might sketch one on her easel.',
    answers: ['map'],
  },
  {
    id: 'daily_tea',
    title: 'Steaming Comfort',
    prompt: 'I start with a "T", end with a "T", and have T inside me. What am I?',
    hint: 'Amara pours it warm on the table.',
    answers: ['teapot', 'tea pot'],
  },
];

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyRiddle(date: Date = new Date()): DailyRiddle {
  const key = getTodayKey(date);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return DAILY_RIDDLE_POOL[hash % DAILY_RIDDLE_POOL.length];
}

export function checkDailyRiddleAnswer(riddle: DailyRiddle, input: string): boolean {
  const cleaned = input.trim().toLowerCase();
  if (!cleaned) return false;
  return riddle.answers.some((ans) => cleaned.includes(ans));
}

export function computeNextStreak(
  currentStreak: number,
  lastSolvedDate: string | null,
  todayKey: string = getTodayKey()
): number {
  if (lastSolvedDate === todayKey) return Math.max(1, currentStreak);
  if (!lastSolvedDate) return 1;

  const last = new Date(`${lastSolvedDate}T00:00:00`);
  const today = new Date(`${todayKey}T00:00:00`);
  const diffDays = Math.round((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays === 1 ? currentStreak + 1 : 1;
}
