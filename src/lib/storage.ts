import { getMemberCard } from '../data/cards'
import { characters, getCharacter } from '../data/characters'
import { CITIES, type City } from '../data/content'
import { jstNow, toNowInfo, type NowInfo } from './time'

export interface Daily {
  date: string
  tapAff: number
  tapExp: number
  live: boolean
  rooms: string[]
}

export interface MemberState {
  level: number
  exp: number
  affection: number
  outfitId: string
  ownedOutfits: string[]
  milestones: number[]
  daily: Daily
}

export interface Expense {
  id: string
  amount: number
  category: string
  memo: string
  date: string
}

export interface PlanItem {
  id: string
  title: string
  at: string
  place: string
  done: boolean
}

export interface DiaryEntry {
  id: string
  title: string
  body: string
  mood: string
  date: string
}

export interface Notice {
  id: string
  title: string
  body: string
  at: number
  read: boolean
}

export interface Settings {
  voiceEnabled: boolean
  voiceVolume: number
  reduceMotion: boolean
}

export interface AppState {
  version: 1
  oshiId: string | null
  members: Record<string, MemberState>
  gems: number
  tickets: number
  loginStreak: number
  lastLoginDate: string
  expenses: Expense[]
  events: PlanItem[]
  diary: DiaryEntry[]
  readNews: string[]
  bromides: string[]
  notices: Notice[]
  city: City
  roomId: string
  settings: Settings
  /** Card id → owned copies. Missing on older saves; hydrate fills {}. */
  cards: Record<string, number>
  /** Seal wax spent on the member-card gacha. */
  cardCoins: number
  /** Epoch ms of the last free card pull. 0 means never used. */
  lastFreeCardAt: number
}

export const STORAGE_KEY = 'requiem-rose-v1'

function blankDaily(today: string): Daily {
  return { date: today, tapAff: 0, tapExp: 0, live: false, rooms: [] }
}

export function blankMember(today: string): MemberState {
  return {
    level: 2,
    exp: 28,
    affection: 16,
    outfitId: 'standard',
    ownedOutfits: ['standard'],
    milestones: [],
    daily: blankDaily(today),
  }
}

export function createInitialState(now: NowInfo = toNowInfo(jstNow())): AppState {
  const members: Record<string, MemberState> = {}
  for (const character of characters) members[character.id] = blankMember(now.key)
  const tomorrow = shift(now.key, 1)
  return {
    version: 1,
    oshiId: null,
    members,
    gems: 60,
    tickets: 3,
    loginStreak: 0,
    lastLoginDate: '',
    expenses: [
      { id: 'seed-e1', amount: 860, category: '食費', memo: '夜食', date: now.key },
      { id: 'seed-e2', amount: 420, category: '交通', memo: '聖堂までのバス', date: now.key },
    ],
    events: [
      { id: 'seed-p1', title: '聖堂ライブ・リハーサル', at: `${tomorrow}T19:00`, place: '大聖堂ステージ', done: false },
    ],
    diary: [
      {
        id: 'seed-d1',
        title: '待ち受けの夜',
        body: '部屋の灯をつけた。誰の音を一番近くで聴きたいか、まだ胸が騒いでいる。',
        mood: '熱い',
        date: now.key,
      },
    ],
    readNews: [],
    bromides: [],
    notices: [],
    city: CITIES[0],
    roomId: 'cathedral',
    settings: { voiceEnabled: true, voiceVolume: 0.9, reduceMotion: false },
    cards: {},
    cardCoins: 30,
    lastFreeCardAt: 0,
  }
}

function shift(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

function num(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function hydrateMember(raw: unknown, today: string): MemberState {
  const base = blankMember(today)
  if (!raw || typeof raw !== 'object') return base
  const member = raw as Partial<MemberState>
  const owned = Array.isArray(member.ownedOutfits)
    ? member.ownedOutfits.filter((item): item is string => typeof item === 'string')
    : []
  if (!owned.includes('standard')) owned.unshift('standard')
  const dailyRaw = member.daily && typeof member.daily === 'object' ? member.daily : base.daily
  return {
    level: clamp(Math.round(num(member.level, base.level)), 1, 30),
    exp: Math.max(0, Math.round(num(member.exp, base.exp))),
    affection: clamp(Math.round(num(member.affection, base.affection)), 0, 100),
    outfitId: typeof member.outfitId === 'string' ? member.outfitId : 'standard',
    ownedOutfits: owned,
    milestones: Array.isArray(member.milestones)
      ? member.milestones.filter((item): item is number => typeof item === 'number')
      : [],
    daily: {
      date: typeof dailyRaw.date === 'string' ? dailyRaw.date : today,
      tapAff: Math.max(0, num(dailyRaw.tapAff, 0)),
      tapExp: Math.max(0, num(dailyRaw.tapExp, 0)),
      live: Boolean(dailyRaw.live),
      rooms: Array.isArray(dailyRaw.rooms) ? dailyRaw.rooms.filter((item): item is string => typeof item === 'string') : [],
    },
  }
}

function asCards(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const cards: Record<string, number> = {}
  for (const [id, count] of Object.entries(value as Record<string, unknown>)) {
    if (!getMemberCard(id) || typeof count !== 'number' || !Number.isFinite(count)) continue
    const owned = Math.floor(count)
    if (owned > 0) cards[id] = Math.min(99, owned)
  }
  return cards
}

function asCity(value: unknown): City {
  if (!value || typeof value !== 'object') return CITIES[0]
  const city = value as Partial<City>
  if (typeof city.name !== 'string' || typeof city.lat !== 'number' || typeof city.lon !== 'number') return CITIES[0]
  return { name: city.name, lat: city.lat, lon: city.lon }
}

export function hydrate(raw: unknown): AppState {
  const now = toNowInfo(jstNow())
  const base = createInitialState(now)
  if (!raw || typeof raw !== 'object') return base
  const saved = raw as Partial<AppState>
  const members: Record<string, MemberState> = {}
  const savedMembers = saved.members && typeof saved.members === 'object' ? saved.members : {}
  for (const character of characters) {
    members[character.id] = hydrateMember((savedMembers as Record<string, unknown>)[character.id], now.key)
  }
  const oshiId = typeof saved.oshiId === 'string' && getCharacter(saved.oshiId) ? saved.oshiId : null
  const settingsRaw = saved.settings && typeof saved.settings === 'object' ? saved.settings : base.settings
  return {
    version: 1,
    oshiId,
    members,
    gems: clamp(Math.round(num(saved.gems, base.gems)), 0, 9999),
    tickets: clamp(Math.round(num(saved.tickets, base.tickets)), 0, 99),
    loginStreak: Math.max(0, Math.round(num(saved.loginStreak, 0))),
    lastLoginDate: typeof saved.lastLoginDate === 'string' ? saved.lastLoginDate : '',
    expenses: Array.isArray(saved.expenses) ? saved.expenses as Expense[] : base.expenses,
    events: Array.isArray(saved.events) ? saved.events as PlanItem[] : base.events,
    diary: Array.isArray(saved.diary) ? saved.diary as DiaryEntry[] : base.diary,
    readNews: Array.isArray(saved.readNews) ? saved.readNews.filter((item): item is string => typeof item === 'string') : [],
    bromides: Array.isArray(saved.bromides) ? saved.bromides.filter((item): item is string => typeof item === 'string') : [],
    notices: Array.isArray(saved.notices) ? saved.notices as Notice[] : [],
    city: asCity(saved.city),
    roomId: typeof saved.roomId === 'string' ? saved.roomId : 'cathedral',
    settings: {
      voiceEnabled: settingsRaw.voiceEnabled !== false,
      voiceVolume: clamp(num(settingsRaw.voiceVolume, 0.9), 0, 1),
      reduceMotion: Boolean(settingsRaw.reduceMotion),
    },
    cards: asCards(saved.cards),
    cardCoins: typeof saved.cardCoins === 'number'
      ? clamp(Math.round(saved.cardCoins), 0, 9999)
      : 20,
    lastFreeCardAt: typeof saved.lastFreeCardAt === 'number' && saved.lastFreeCardAt > 0 ? saved.lastFreeCardAt : 0,
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    return hydrate(JSON.parse(raw))
  } catch {
    return createInitialState()
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* private mode or a full disk should not crash the room */
  }
}
