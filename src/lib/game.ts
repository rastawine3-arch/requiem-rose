import {
  CARD_PULL_COST,
  freePullReady,
  grantCard,
  rollMemberCard,
} from '../data/cards'
import { getCharacter, type CharacterDef, type DialogueLine, type Tier } from '../data/characters'
import {
  GACHA_COST,
  gachaPool,
  gifts,
  news,
  rollWeighted,
  roomById,
  type Gift,
} from '../data/content'
import { fillLine, pickLine } from './dialogue'
import {
  type AppState,
  type DiaryEntry,
  type Expense,
  type MemberState,
  type Notice,
  type PlanItem,
  type Settings,
} from './storage'
import { shiftDate, type NowInfo } from './time'
import type { City } from '../data/content'

export const LEVEL_CAP = 30
export const MILESTONES = [20, 40, 60, 80, 100]

export function expToNext(level: number): number {
  return 70 + (level - 1) * 25
}

export function loginReward(streak: number): { gems: number, tickets: number, exp: number, affection: number } {
  return {
    gems: 8 + Math.min(streak, 8) * 2,
    tickets: streak % 3 === 0 ? 1 : 0,
    exp: 14,
    affection: 2,
  }
}

export interface ActionResult {
  state: AppState
  speakerId: string
  speech?: string
  lineId?: string
  toast?: string
  level?: number
  gacha?: { id: string, duplicate: boolean, kind: 'outfit' | 'bromide' }
  card?: { id: string, duplicate: boolean }
}

export interface SearchHit {
  tab: 'wallet' | 'news' | 'schedule' | 'diary' | 'codex'
  title: string
  sub: string
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function monthTotal(state: AppState, month: string): number {
  return state.expenses.filter((expense) => expense.date.startsWith(month)).reduce((sum, expense) => sum + expense.amount, 0)
}

export function nextEvent(state: AppState, stamp: string): PlanItem | undefined {
  return state.events
    .filter((event) => !event.done && event.at >= stamp)
    .sort((a, b) => a.at.localeCompare(b.at))[0]
}

export function unreadNews(state: AppState): number {
  return news.filter((item) => !state.readNews.includes(item.id)).length
}

export interface AlertItem {
  id: string
  title: string
  body: string
}

export function derivedAlerts(state: AppState, now: NowInfo): AlertItem[] {
  const alerts: AlertItem[] = []
  if (state.oshiId && state.lastLoginDate !== now.key) {
    alerts.push({ id: 'login-due', title: 'ログインボーナス', body: '今日のボーナスをまだ受け取っていません。' })
  }
  const current = Date.parse(`${now.stamp}:00+09:00`)
  for (const event of state.events) {
    if (event.done) continue
    const start = Date.parse(`${event.at}:00+09:00`)
    if (Number.isFinite(start) && start >= current && start - current <= 24 * 60 * 60 * 1000) {
      alerts.push({ id: `ev-${event.id}`, title: 'まもなく予定', body: `${event.title}（${event.at.slice(5).replace('T', ' ')}）` })
    }
  }
  const unread = unreadNews(state)
  if (unread > 0) alerts.push({ id: 'news', title: '新着ニュース', body: `${unread}件の未読があります。` })
  return alerts
}

export function searchAll(state: AppState, query: string): SearchHit[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const hits: SearchHit[] = []
  const has = (...parts: string[]) => parts.join(' ').toLowerCase().includes(needle)
  for (const expense of state.expenses) {
    if (has(expense.memo, expense.category, String(expense.amount))) {
      hits.push({ tab: 'wallet', title: expense.memo || expense.category, sub: `¥${expense.amount}` })
    }
  }
  for (const event of state.events) {
    if (has(event.title, event.place)) hits.push({ tab: 'schedule', title: event.title, sub: event.at.replace('T', ' ') })
  }
  for (const entry of state.diary) {
    if (has(entry.title, entry.body)) hits.push({ tab: 'diary', title: entry.title, sub: entry.date })
  }
  for (const item of news) {
    if (has(item.title, item.body)) hits.push({ tab: 'news', title: item.title, sub: 'ニュース' })
  }
  for (const entry of gachaPool()) {
    if (has(entry.name, entry.blurb)) hits.push({ tab: 'codex', title: entry.name, sub: entry.kind === 'outfit' ? '衣装' : 'ブロマイド' })
  }
  return hits.slice(0, 30)
}

function patch(state: AppState, id: string, member: MemberState): AppState {
  return { ...state, members: { ...state.members, [id]: member } }
}

function todayMember(state: AppState, id: string, today: string): MemberState {
  const member = state.members[id]
  if (member.daily.date === today) return member
  return { ...member, daily: { date: today, tapAff: 0, tapExp: 0, live: false, rooms: [] } }
}

function gain(member: MemberState, expAdd: number, affAdd: number) {
  let level = member.level
  let exp = member.exp + Math.max(0, expAdd)
  let guard = 0
  while (level < LEVEL_CAP && exp >= expToNext(level) && guard++ < 40) {
    exp -= expToNext(level)
    level += 1
  }
  if (level >= LEVEL_CAP) exp = Math.min(exp, expToNext(LEVEL_CAP))
  const affection = Math.min(100, member.affection + Math.max(0, affAdd))
  const milestones = MILESTONES.filter((mark) => member.affection < mark && affection >= mark && !member.milestones.includes(mark))
  return {
    levels: level - member.level,
    milestones,
    beforeAff: member.affection,
    member: { ...member, level, exp, affection, milestones: [...member.milestones, ...milestones] },
  }
}

function pushNotice(state: AppState, title: string, body: string): AppState {
  const notice: Notice = { id: uid('nt'), title, body, at: Date.now(), read: false }
  return { ...state, notices: [notice, ...state.notices].slice(0, 40) }
}

function noteProgress(state: AppState, character: CharacterDef, gained: { levels: number, milestones: number[], member: MemberState }): AppState {
  let next = state
  if (gained.levels > 0) next = pushNotice(next, 'レベルアップ', `${character.name}が Lv.${gained.member.level} になった。`)
  for (const mark of gained.milestones) next = pushNotice(next, '好感度', `${character.name}の好感度が ${mark} に届いた。`)
  return next
}

function speakOf(
  character: CharacterDef,
  now: NowInfo,
  member: MemberState,
  recent: string[],
  gained: { levels: number, milestones: number[] },
  categories: DialogueLine['category'][],
  vars: Record<string, string>,
  tag?: string,
): { text: string, id?: string } {
  const base = { part: now.part, affection: member.affection, level: member.level, recent }
  if (gained.levels > 0) {
    const line = pickLine(character, { ...base, categories: ['levelup'] })
    if (line) return { text: fillLine(line.text, vars), id: line.id }
  }
  if (gained.milestones.length) {
    const top = gained.milestones[gained.milestones.length - 1]
    const tier: Tier = top >= 75 ? 'high' : top >= 40 ? 'mid' : 'low'
    const line = pickLine(character, { ...base, categories: ['affection'], tier })
    if (line) return { text: fillLine(line.text, vars), id: line.id }
  }
  const line = pickLine(character, { ...base, categories, tag })
  if (!line) return { text: '' }
  return { text: fillLine(line.text, vars), id: line.id }
}

function finish(
  state: AppState,
  character: CharacterDef,
  gained: { levels: number, member: MemberState, beforeAff: number },
  spoken: { text: string, id?: string },
  expAdd: number,
  affAdd: number,
): ActionResult {
  const affDelta = gained.member.affection - gained.beforeAff
  const bits: string[] = []
  if (expAdd > 0) bits.push(`EXP +${expAdd}`)
  if (affDelta > 0) bits.push(`♥ +${affDelta}`)
  else if (affAdd > 0 && gained.member.affection >= 100) bits.push('♥ MAX')
  if (gained.levels > 0) bits.push(`Lv.${gained.member.level}`)
  const coins = expAdd > 0 ? Math.max(1, Math.ceil(expAdd / 4)) : 0
  const next = coins > 0
    ? { ...state, cardCoins: Math.min(9999, (state.cardCoins ?? 0) + coins) }
    : state
  return {
    state: next,
    speakerId: character.id,
    speech: spoken.text || undefined,
    lineId: spoken.id,
    toast: bits.length ? bits.join('  ') : undefined,
    level: gained.levels > 0 ? gained.member.level : undefined,
  }
}

function quiet(state: AppState, speakerId = ''): ActionResult {
  return { state, speakerId }
}

function requireOshi(state: AppState): { id: string, character: CharacterDef } | null {
  if (!state.oshiId) return null
  const character = getCharacter(state.oshiId)
  if (!character) return null
  return { id: state.oshiId, character }
}

export function selectOshi(state: AppState, id: string, now: NowInfo, recent: string[]): ActionResult {
  const character = getCharacter(id)
  if (!character || !state.members[id]) return quiet(state)
  const member = todayMember(state, id, now.key)
  const spoken = speakOf(character, now, member, recent, { levels: 0, milestones: [] }, ['time', 'tap'], {})
  return {
    state: { ...state, oshiId: id },
    speakerId: id,
    speech: spoken.text || undefined,
    lineId: spoken.id,
    toast: `${character.name}を推した`,
  }
}

export function tapCharacter(state: AppState, now: NowInfo, recent: string[]): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  let member = todayMember(state, who.id, now.key)
  const expAdd = Math.max(0, Math.min(3, 36 - member.daily.tapExp))
  const affAdd = member.daily.tapAff < 12 ? 1 : 0
  member = { ...member, daily: { ...member.daily, tapExp: member.daily.tapExp + expAdd, tapAff: member.daily.tapAff + affAdd } }
  const gained = gain(member, expAdd, affAdd)
  let next = noteProgress(patch(state, who.id, gained.member), who.character, gained)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['time', 'tap'], {})
  return finish(next, who.character, gained, spoken, expAdd, affAdd)
}

export function claimLogin(state: AppState, now: NowInfo, recent: string[]): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  if (state.lastLoginDate === now.key) return { ...quiet(state, who.id), toast: '今日のボーナスは受け取り済みです' }
  const streak = state.lastLoginDate === shiftDate(now.key, -1) ? state.loginStreak + 1 : 1
  const reward = loginReward(streak)
  const member = todayMember(state, who.id, now.key)
  const gained = gain(member, reward.exp, reward.affection)
  const drawn = rollMemberCard(state.oshiId)
  const daily = grantCard(state.cards ?? {}, drawn.id)
  let next: AppState = {
    ...patch(state, who.id, gained.member),
    gems: Math.min(9999, state.gems + reward.gems),
    tickets: Math.min(99, state.tickets + reward.tickets),
    loginStreak: streak,
    lastLoginDate: now.key,
    cards: daily.cards,
  }
  next = noteProgress(next, who.character, gained)
  next = pushNotice(next, 'ログインボーナス', `${streak}日目。ジェム +${reward.gems}${reward.tickets ? `、チケット +${reward.tickets}` : ''}、カード 1枚。`)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['login'], {})
  const result = finish(next, who.character, gained, spoken, reward.exp, reward.affection)
  const bonus = `ジェム +${reward.gems}${reward.tickets ? `  チケット +${reward.tickets}` : ''}  カード +1`
  result.toast = result.toast ? `${bonus}  ${result.toast}` : bonus
  result.card = { id: drawn.id, duplicate: daily.duplicate }
  return result
}

export function pullMemberCard(state: AppState, nowMs: number, mode: 'coin' | 'free'): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  if (mode === 'coin' && state.cardCoins < CARD_PULL_COST) return { ...quiet(state, who.id), toast: '封蝋が足りません' }
  if (mode === 'free' && !freePullReady(state.lastFreeCardAt, nowMs)) {
    return { ...quiet(state, who.id), toast: '無料の召喚は、まだ時間です' }
  }
  const drawn = rollMemberCard(state.oshiId)
  const granted = grantCard(state.cards ?? {}, drawn.id)
  const next: AppState = {
    ...state,
    cards: granted.cards,
    cardCoins: mode === 'coin' ? state.cardCoins - CARD_PULL_COST : state.cardCoins,
    lastFreeCardAt: mode === 'free' ? nowMs : state.lastFreeCardAt,
  }
  return {
    state: next,
    speakerId: who.id,
    toast: granted.duplicate ? `${drawn.name}は重複した` : `${drawn.name}を手に入れた`,
    card: { id: drawn.id, duplicate: granted.duplicate },
  }
}

export function addExpense(
  state: AppState,
  now: NowInfo,
  recent: string[],
  input: { amount: number, category: string, memo: string, date: string },
): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  const amount = Math.round(input.amount)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) return { ...quiet(state, who.id), toast: '金額を確認してください' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return { ...quiet(state, who.id), toast: '日付を確認してください' }
  const expense: Expense = {
    id: uid('ex'),
    amount,
    category: input.category || 'その他',
    memo: input.memo.trim().slice(0, 40),
    date: input.date,
  }
  const member = todayMember(state, who.id, now.key)
  const gained = gain(member, 4, 1)
  let next = noteProgress({ ...patch(state, who.id, gained.member), expenses: [expense, ...state.expenses].slice(0, 400) }, who.character, gained)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['wallet'], { amount: String(amount) }, amount >= 8000 ? 'large' : 'record')
  return finish(next, who.character, gained, spoken, 4, 1)
}

export function removeExpense(state: AppState, id: string): ActionResult {
  return quiet({ ...state, expenses: state.expenses.filter((expense) => expense.id !== id) }, state.oshiId ?? '')
}

export function addEvent(
  state: AppState,
  now: NowInfo,
  recent: string[],
  input: { title: string, at: string, place: string },
): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  const title = input.title.trim().slice(0, 40)
  if (!title) return { ...quiet(state, who.id), toast: '予定の名前を入れてください' }
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.at)) return { ...quiet(state, who.id), toast: '日時を確認してください' }
  const event: PlanItem = { id: uid('pl'), title, at: input.at, place: input.place.trim().slice(0, 40), done: false }
  const member = todayMember(state, who.id, now.key)
  const gained = gain(member, 4, 1)
  let next = noteProgress({ ...patch(state, who.id, gained.member), events: [...state.events, event] }, who.character, gained)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['schedule'], { event: title })
  return finish(next, who.character, gained, spoken, 4, 1)
}

export function toggleEvent(state: AppState, id: string): ActionResult {
  return quiet({
    ...state,
    events: state.events.map((event) => event.id === id ? { ...event, done: !event.done } : event),
  }, state.oshiId ?? '')
}

export function removeEvent(state: AppState, id: string): ActionResult {
  return quiet({ ...state, events: state.events.filter((event) => event.id !== id) }, state.oshiId ?? '')
}

export function addDiary(
  state: AppState,
  now: NowInfo,
  recent: string[],
  input: { title: string, body: string, mood: string, date: string },
): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  const body = input.body.trim().slice(0, 2000)
  const title = (input.title.trim() || body.slice(0, 18) || '無題').slice(0, 40)
  if (!body && !input.title.trim()) return { ...quiet(state, who.id), toast: '日記の本文を書いてください' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return { ...quiet(state, who.id), toast: '日付を確認してください' }
  const entry: DiaryEntry = { id: uid('di'), title, body, mood: input.mood || 'ふつう', date: input.date }
  const member = todayMember(state, who.id, now.key)
  const gained = gain(member, 6, 2)
  let next = noteProgress({ ...patch(state, who.id, gained.member), diary: [entry, ...state.diary].slice(0, 200) }, who.character, gained)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['diary'], {})
  return finish(next, who.character, gained, spoken, 6, 2)
}

export function removeDiary(state: AppState, id: string): ActionResult {
  return quiet({ ...state, diary: state.diary.filter((entry) => entry.id !== id) }, state.oshiId ?? '')
}

export function readNews(state: AppState, now: NowInfo, recent: string[], id: string): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  if (state.readNews.includes(id)) return quiet(state, who.id)
  const member = todayMember(state, who.id, now.key)
  const gained = gain(member, 3, 0)
  let next = noteProgress({ ...patch(state, who.id, gained.member), readNews: [...state.readNews, id] }, who.character, gained)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['news'], {})
  return finish(next, who.character, gained, spoken, 3, 0)
}

export function moveRoom(state: AppState, now: NowInfo, recent: string[], roomId: string): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  const roomName = roomById(roomId).name
  if (state.roomId === roomId) {
    const member = todayMember(state, who.id, now.key)
    const spoken = speakOf(who.character, now, member, recent, { levels: 0, milestones: [] }, ['map'], { room: roomName })
    return { state, speakerId: who.id, speech: spoken.text, lineId: spoken.id, toast: 'もうこの場所にいる' }
  }
  let member = todayMember(state, who.id, now.key)
  const first = !member.daily.rooms.includes(roomId)
  member = { ...member, daily: { ...member.daily, rooms: first ? [...member.daily.rooms, roomId] : member.daily.rooms } }
  const gained = gain(member, first ? 6 : 0, first ? 2 : 0)
  let next = noteProgress({ ...patch(state, who.id, gained.member), roomId }, who.character, gained)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['map'], { room: roomName })
  return finish(next, who.character, gained, spoken, first ? 6 : 0, first ? 2 : 0)
}

export function playLive(state: AppState, now: NowInfo, recent: string[], song: string): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  let member = todayMember(state, who.id, now.key)
  if (member.daily.live) {
    return { state: patch(state, who.id, member), speakerId: who.id, toast: '今日のライブは聴き終わった' }
  }
  member = { ...member, daily: { ...member.daily, live: true } }
  const gained = gain(member, 18, 4)
  let next = noteProgress(patch(state, who.id, gained.member), who.character, gained)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['live'], { song })
  return finish(next, who.character, gained, spoken, 18, 4)
}

export function giveGift(state: AppState, now: NowInfo, recent: string[], giftId: string): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  const gift: Gift | undefined = gifts.find((item) => item.id === giftId)
  if (!gift) return quiet(state, who.id)
  if (state.gems < gift.cost) return { ...quiet(state, who.id), toast: 'ジェムが足りません' }
  const member = todayMember(state, who.id, now.key)
  const gained = gain(member, gift.exp, gift.affection)
  let next = noteProgress({ ...patch(state, who.id, gained.member), gems: state.gems - gift.cost }, who.character, gained)
  next = pushNotice(next, '贈り物', `${who.character.name}に${gift.name}を渡した。`)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['gift'], { item: gift.name })
  const result = finish(next, who.character, gained, spoken, gift.exp, gift.affection)
  result.toast = `-${gift.cost}ジェム  ${result.toast ?? ''}`.trim()
  return result
}

export function rollGacha(state: AppState, now: NowInfo, recent: string[], pay: 'gems' | 'ticket'): ActionResult {
  const who = requireOshi(state)
  if (!who) return quiet(state)
  if (pay === 'gems' && state.gems < GACHA_COST) return { ...quiet(state, who.id), toast: 'ジェムが足りません' }
  if (pay === 'ticket' && state.tickets < 1) return { ...quiet(state, who.id), toast: 'チケットが足りません' }
  const entry = rollWeighted(gachaPool())
  let member = todayMember(state, who.id, now.key)
  let gems = state.gems - (pay === 'gems' ? GACHA_COST : 0)
  let tickets = state.tickets - (pay === 'ticket' ? 1 : 0)
  let bromides = state.bromides
  let duplicate = false
  if (entry.kind === 'outfit') {
    if (member.ownedOutfits.includes(entry.id)) {
      duplicate = true
      gems = Math.min(9999, gems + 6)
    } else {
      member = { ...member, ownedOutfits: [...member.ownedOutfits, entry.id], outfitId: entry.id }
    }
  } else if (bromides.includes(entry.id)) {
    duplicate = true
    gems = Math.min(9999, gems + 4)
  } else {
    bromides = [...bromides, entry.id]
  }
  const gained = gain(member, 5, 2)
  let next = noteProgress({ ...patch(state, who.id, gained.member), gems, tickets, bromides }, who.character, gained)
  next = pushNotice(next, duplicate ? 'ガチャ（変換）' : 'ガチャ', duplicate ? `${entry.name}は持っていたのでジェムに換えた。` : `${entry.name}を手に入れた。`)
  const spoken = speakOf(who.character, now, gained.member, recent, gained, ['gacha'], { item: entry.name }, entry.kind)
  const result = finish(next, who.character, gained, spoken, 5, 2)
  result.gacha = { id: entry.id, duplicate, kind: entry.kind }
  return result
}

export function equipOutfit(state: AppState, memberId: string, outfitId: string): ActionResult {
  const member = state.members[memberId]
  if (!member) return quiet(state)
  if (!member.ownedOutfits.includes(outfitId)) return { ...quiet(state, memberId), toast: 'まだ持っていない衣装です' }
  return { ...quiet(patch(state, memberId, { ...member, outfitId }), memberId), toast: '衣装を着替えた' }
}

export function patchSettings(state: AppState, settings: Partial<Settings>): ActionResult {
  const voiceVolume = settings.voiceVolume === undefined ? state.settings.voiceVolume : Math.min(1, Math.max(0, settings.voiceVolume))
  return quiet({
    ...state,
    settings: { ...state.settings, ...settings, voiceVolume },
  }, state.oshiId ?? '')
}

export function changeCity(state: AppState, city: City): ActionResult {
  return { ...quiet({ ...state, city }, state.oshiId ?? ''), toast: `${city.name}の天気に切り替えた` }
}

export function markNoticesRead(state: AppState): ActionResult {
  const seen = new Set(state.readNews)
  for (const item of news) seen.add(item.id)
  return {
    state: {
      ...state,
      readNews: [...seen],
      notices: state.notices.map((notice) => ({ ...notice, read: true })),
    },
    speakerId: state.oshiId ?? '',
    toast: '既読にしました',
  }
}
