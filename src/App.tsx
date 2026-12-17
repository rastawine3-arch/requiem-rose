import { useState } from 'react'
import { getCharacter } from './data/characters'
import { useGame } from './state'
import { CodexPage } from './ui/codex'
import { useJstClock } from './ui/hooks'
import { BottomNav, HomeScreen, ShellBackdrop } from './ui/home'
import type { OverlayId, TabId } from './ui/kinds'
import {
  EventSheet,
  GachaSheet,
  GiftSheet,
  LiveSheet,
  LoginModal,
  NoticeSheet,
  OshiSelect,
  SearchSheet,
  SettingsSheet,
} from './ui/overlays'
import { CardsPage } from './ui/cards'
import { DiaryPage, MapPage, NewsPage, SchedulePage, WalletPage } from './ui/pages'
import { WidgetView } from './ui/widget'

function isWidget(): boolean {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return path === `${base}/widget`
}

export function App() {
  if (isWidget()) return <WidgetView />
  return <Game />
}

function Game() {
  const api = useGame()
  const clock = useJstClock(1000)
  const [tab, setTab] = useState<TabId>('home')
  const [overlay, setOverlay] = useState<OverlayId | null>(null)
  const [pickOpen, setPickOpen] = useState(false)
  const [loginSnooze, setLoginSnooze] = useState(false)
  const character = getCharacter(api.state.oshiId)
  const showLogin = Boolean(character) && api.state.lastLoginDate !== clock.key && !loginSnooze && !overlay && !pickOpen

  if (!api.state.oshiId || pickOpen) {
    return <OshiSelect canClose={Boolean(api.state.oshiId)} onClose={() => setPickOpen(false)} />
  }

  const accent = character?.accent ?? '#c4374a'
  const accentSoft = character?.accentSoft ?? '#f0b4be'

  return (
    <div
      className={`shell ${api.state.settings.reduceMotion ? 'reduce' : ''}`}
      style={{ ['--accent' as string]: accent, ['--accent-soft' as string]: accentSoft }}
    >
      <ShellBackdrop />
      <div className="frame">
        {tab === 'home' ? <HomeScreen onTab={setTab} onOverlay={setOverlay} /> : (
          <div className="page-scroll">
            {api.bubble ? (
              <p className="comment"><b>{api.bubble.name}</b><span>{api.bubble.text}</span></p>
            ) : null}
            {tab === 'wallet' ? <WalletPage /> : null}
            {tab === 'news' ? <NewsPage /> : null}
            {tab === 'schedule' ? <SchedulePage /> : null}
            {tab === 'diary' ? <DiaryPage /> : null}
            {tab === 'codex' ? <CodexPage onPick={() => setPickOpen(true)} /> : null}
            {tab === 'map' ? <MapPage /> : null}
            {tab === 'cards' ? <CardsPage onBack={() => setTab('home')} /> : null}
          </div>
        )}
        <BottomNav tab={tab} onTab={(next) => { setTab(next); setOverlay(null) }} />
      </div>
      {overlay === 'settings' ? <SettingsSheet onClose={() => setOverlay(null)} onPick={() => { setOverlay(null); setPickOpen(true) }} onCards={() => { setOverlay(null); setTab('cards') }} /> : null}
      {overlay === 'search' ? <SearchSheet onClose={() => setOverlay(null)} onJump={setTab} /> : null}
      {overlay === 'notices' ? <NoticeSheet onClose={() => setOverlay(null)} onJump={setTab} /> : null}
      {overlay === 'gacha' ? <GachaSheet onClose={() => setOverlay(null)} /> : null}
      {overlay === 'live' ? <LiveSheet onClose={() => setOverlay(null)} /> : null}
      {overlay === 'gift' ? <GiftSheet onClose={() => setOverlay(null)} /> : null}
      {overlay === 'event' ? <EventSheet onClose={() => setOverlay(null)} /> : null}
      {showLogin ? <LoginModal onLater={() => setLoginSnooze(true)} /> : null}
      {api.toast ? <div className="toast" role="status">{api.toast}</div> : null}
      {api.levelUp ? (
        <button className="levelup" onClick={api.dismissLevel}>
          <span className="kicker">LEVEL UP</span>
          <strong>{api.levelUp.name}</strong>
          <span>Lv.{api.levelUp.level}</span>
        </button>
      ) : null}
    </div>
  )
}
