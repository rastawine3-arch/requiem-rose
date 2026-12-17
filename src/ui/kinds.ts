export type TabId = 'home' | 'wallet' | 'news' | 'schedule' | 'diary' | 'codex' | 'map' | 'cards'
export type OverlayId = 'settings' | 'search' | 'notices' | 'gacha' | 'live' | 'gift' | 'event'

export const NAV: { id: TabId, ja: string, en: string }[] = [
  { id: 'home', ja: 'ホーム', en: 'HOME' },
  { id: 'wallet', ja: '家計簿', en: 'WALLET' },
  { id: 'news', ja: 'ニュース', en: 'NEWS' },
  { id: 'schedule', ja: '予定', en: 'PLAN' },
  { id: 'diary', ja: '日記', en: 'DIARY' },
  { id: 'codex', ja: '図鑑', en: 'UNIT' },
  { id: 'map', ja: 'マップ', en: 'MAP' },
]
