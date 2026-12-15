export type DayPart = 'morning' | 'day' | 'evening' | 'night' | 'late'

export const PART_LABEL: Record<DayPart, string> = {
  morning: '朝',
  day: '昼',
  evening: '夕方',
  night: '夜',
  late: '深夜',
}

export interface Jst {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  weekday: string
  key: string
  part: DayPart
}

export interface NowInfo {
  key: string
  stamp: string
  part: DayPart
  month: string
  year: number
}

export function dayPart(hour: number): DayPart {
  if (hour >= 5 && hour < 10) return 'morning'
  if (hour >= 10 && hour < 16) return 'day'
  if (hour >= 16 && hour < 19) return 'evening'
  if (hour >= 19 && hour < 23) return 'night'
  return 'late'
}

export function jstNow(date = new Date()): Jst {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  let hour = Number(get('hour'))
  if (!Number.isFinite(hour) || hour === 24) hour = 0
  const year = Number(get('year'))
  const month = Number(get('month'))
  const day = Number(get('day'))
  const minute = Number(get('minute')) || 0
  const weekday = get('weekday').replace(/\./g, '').slice(0, 3).toUpperCase()
  const key = `${year}-${pad(month)}-${pad(day)}`
  return { year, month, day, hour, minute, weekday, key, part: dayPart(hour) }
}

export function toNowInfo(jst = jstNow()): NowInfo {
  return {
    key: jst.key,
    stamp: `${jst.key}T${pad(jst.hour)}:${pad(jst.minute)}`,
    part: jst.part,
    month: jst.key.slice(0, 7),
    year: jst.year,
  }
}

export function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function shiftDate(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

export function yen(value: number): string {
  return new Intl.NumberFormat('ja-JP').format(Math.round(value))
}

export function shortWhen(at: string): string {
  const [date, time] = at.split('T')
  if (!date || !time) return at
  const [, month, day] = date.split('-')
  return `${Number(month)}/${Number(day)} ${time}`
}

export function clockText(jst: Jst): string {
  return `${pad(jst.hour)}:${pad(jst.minute)}`
}
