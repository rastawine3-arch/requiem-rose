import type { ReactNode } from 'react'
import type { DayPart } from '../lib/time'

type Props = { size?: number }

function Svg({ size = 18, children }: Props & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export function IconBell(props: Props) {
  return <Svg {...props}><path d="M6 9a6 6 0 1 1 12 0c0 7 2 7 2 7H4s2 0 2-7" /><path d="M10 19a2 2 0 0 0 4 0" /></Svg>
}
export function IconSearch(props: Props) {
  return <Svg {...props}><circle cx="11" cy="11" r="6" /><path d="M20 20l-3.5-3.5" /></Svg>
}
export function IconGear(props: Props) {
  return <Svg {...props}><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></Svg>
}
export function IconHome(props: Props) {
  return <Svg {...props}><path d="M4 11l8-7 8 7" /><path d="M6 10v9h12v-9" /></Svg>
}
export function IconWallet(props: Props) {
  return <Svg {...props}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18" /><circle cx="16" cy="15" r="1" /></Svg>
}
export function IconNews(props: Props) {
  return <Svg {...props}><path d="M5 5h11a3 3 0 0 1 3 3v11H8a3 3 0 0 1-3-3z" /><path d="M8 9h8M8 13h8M8 17h5" /></Svg>
}
export function IconCalendar(props: Props) {
  return <Svg {...props}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></Svg>
}
export function IconBook(props: Props) {
  return <Svg {...props}><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3z" /><path d="M5 4v16" /></Svg>
}
export function IconCodex(props: Props) {
  return <Svg {...props}><path d="M4 5h7v14H4zM13 5h7v14h-7z" /><path d="M12 5v14" /></Svg>
}
export function IconMap(props: Props) {
  return <Svg {...props}><path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2z" /><path d="M9 4v14M15 6v14" /></Svg>
}
export function IconHeart(props: Props) {
  return (
    <svg width={props.size ?? 14} height={props.size ?? 14} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z" />
    </svg>
  )
}
export function IconGem(props: Props) {
  return <Svg {...props}><path d="M3 9l4-5h10l4 5-9 11z" /><path d="M3 9h18M8 4l4 16M16 4l-4 16" /></Svg>
}
export function IconTicket(props: Props) {
  return <Svg {...props}><path d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2 2 0 0 1 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z" /></Svg>
}
export function IconPlay(props: Props) {
  return (
    <svg width={props.size ?? 18} height={props.size ?? 18} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 8.5v7l6-3.5z" fill="currentColor" />
    </svg>
  )
}
export function IconWarn(props: Props) {
  return <Svg {...props}><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17h.01" /></Svg>
}
export function IconSun(props: Props) {
  return <Svg {...props}><circle cx="12" cy="12" r="3.5" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></Svg>
}
export function IconMoon(props: Props) {
  return <Svg {...props}><path d="M16 3a8 8 0 1 0 5 14 7 7 0 1 1-5-14z" /></Svg>
}

export function PartIcon({ part }: { part: DayPart }) {
  if (part === 'late' || part === 'night') return <IconMoon size={14} />
  if (part === 'evening') return <IconSun size={14} />
  return <IconSun size={14} />
}

export function NavIcon({ id }: { id: string }) {
  if (id === 'home') return <IconHome />
  if (id === 'wallet') return <IconWallet />
  if (id === 'news') return <IconNews />
  if (id === 'schedule') return <IconCalendar />
  if (id === 'diary') return <IconBook />
  if (id === 'codex') return <IconCodex />
  return <IconMap />
}
