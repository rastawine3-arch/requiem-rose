import { TIER_MIN, type CharacterDef, type DialogueLine, type Tier } from '../data/characters'
import type { DayPart } from './time'

export interface PickOpts {
  categories: DialogueLine['category'][]
  part: DayPart
  affection: number
  level: number
  recent: string[]
  tag?: string
  tier?: Tier
}

export function pickLine(character: CharacterDef, opts: PickOpts): DialogueLine | null {
  let pool = character.lines.filter((line) => {
    if (!opts.categories.includes(line.category)) return false
    if (line.category === 'time' && (!line.parts || !line.parts.includes(opts.part))) return false
    if (opts.affection < TIER_MIN[line.tier]) return false
    if (opts.level < (line.levelMin ?? 1)) return false
    return true
  })
  if (!pool.length) return null
  if (opts.tier) {
    const tiered = pool.filter((line) => line.tier === opts.tier)
    if (tiered.length) pool = tiered
  }
  if (opts.tag) {
    const tagged = pool.filter((line) => line.tag === opts.tag)
    if (tagged.length) pool = tagged
  }
  const fresh = pool.filter((line) => !opts.recent.includes(line.id))
  const choice = fresh.length ? fresh : pool
  return choice[Math.floor(Math.random() * choice.length)] ?? null
}

export function fillLine(text: string, vars: Record<string, string | number | undefined>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = vars[key]
    return value === undefined ? '' : String(value)
  })
}

export const VOICE_GROUPS: { id: string, label: string, categories: DialogueLine['category'][] }[] = [
  { id: 'time', label: '時間帯', categories: ['time'] },
  { id: 'login', label: 'ログイン', categories: ['login'] },
  { id: 'levelup', label: 'レベルアップ', categories: ['levelup'] },
  { id: 'affection', label: '好感度', categories: ['affection'] },
  { id: 'event', label: 'イベント', categories: ['wallet', 'schedule', 'diary', 'news', 'gacha', 'map', 'live', 'gift', 'tap'] },
]

export function lineLocked(line: DialogueLine, affection: number, level: number): string {
  if (affection < TIER_MIN[line.tier]) return `好感度${TIER_MIN[line.tier]}で解放`
  if (level < (line.levelMin ?? 1)) return `Lv.${line.levelMin}で解放`
  return ''
}
