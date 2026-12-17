import { getCharacter } from '../data/characters'
import { seasonEvent, songForDate } from '../data/content'
import { derivedAlerts, expToNext, monthTotal, nextEvent, unreadNews } from '../lib/game'
import { clockText, PART_LABEL, shortWhen, toNowInfo, yen } from '../lib/time'
import { weatherLine } from '../lib/weather'
import { useGame } from '../state'
import { Backdrop, Portrait } from './fx'
import { useJstClock, useWeatherState } from './hooks'
import { IconBell, IconGem, IconGear, IconHeart, IconPlay, IconSearch, IconTicket, IconWallet, IconNews, IconCalendar, IconBook, IconWarn, NavIcon, PartIcon } from './icons'
import { NAV, type OverlayId, type TabId } from './kinds'

export function HomeScreen({ onTab, onOverlay }: { onTab: (tab: TabId) => void, onOverlay: (overlay: OverlayId) => void }) {
  const { state, bubble, speaking, tap } = useGame()
  const clock = useJstClock(1000)
  const weather = useWeatherState(state.city)
  const character = getCharacter(state.oshiId)
  if (!character) return null
  const member = state.members[character.id]
  const now = toNowInfo(clock)
  const total = monthTotal(state, now.month)
  const upcoming = nextEvent(state, now.stamp)
  const unread = unreadNews(state)
  const song = songForDate(clock.key)
  const claimed = state.lastLoginDate === clock.key
  const alerts = derivedAlerts(state, now).length + state.notices.filter((notice) => !notice.read).length
  const need = expToNext(member.level)
  const ratio = member.level >= 30 ? 100 : Math.min(100, (member.exp / need) * 100)

  return (
    <div className="home-screen" data-testid="home">
      <header className="topbar">
        <div>
          <div className="brand">
            <span>+ ROOM LOG</span>
            <i className="dashes" />
          </div>
          <div className="date-row">
            <div className="date-num">{clock.month}/{clock.day}</div>
            <div className="date-meta">
              <span>{clock.weekday}.</span>
              <span>{clock.year}</span>
            </div>
          </div>
          <div className="time-row">
            <span className="clock" data-testid="clock">{clockText(clock)}</span>
            <span className="jst">JST</span>
            <span className="part-pill"><PartIcon part={clock.part} />{PART_LABEL[clock.part]}</span>
          </div>
          <div className="weather" data-testid="weather" title={weather.offline ? 'オフラインのため、保存済みか仮の天気です' : 'Open-Meteo'}>
            <span>{weatherLine(weather)}</span>
          </div>
        </div>
        <div className="icon-col">
          <button className="icon-btn" aria-label="通知" onClick={() => onOverlay('notices')}>
            <IconBell />
            {alerts > 0 ? <i className="dot" /> : null}
          </button>
          <button className="icon-btn" aria-label="検索" onClick={() => onOverlay('search')}><IconSearch /></button>
          <button className="icon-btn" aria-label="設定" onClick={() => onOverlay('settings')}><IconGear /></button>
        </div>
      </header>
      <div className="mid">
        <div className="stage">
          <p className="motto">{character.motto}</p>
          <button className="portrait-hit" onClick={tap} aria-label={`${character.name}に話しかける`}>
            <Portrait character={character} outfitId={member.outfitId} glow={speaking} />
          </button>
          <div className="speech-wrap">
            <button className="speech" data-testid="speech" onClick={tap}>
              <span className="speech-name">{character.name}</span>
              <span>{bubble?.text ?? '...'}</span>
            </button>
            <button className="gift-mini" onClick={() => onOverlay('gift')} aria-label="贈り物">贈</button>
          </div>
        </div>
        <div className="cards">
          <button className="card event-card" onClick={() => onOverlay('event')}>
            <span>
              <span className="kicker">EVENT</span>
              <span className="card-title">{seasonEvent.title}</span>
              <span className="card-sub">{claimed ? '受取済み' : seasonEvent.subtitle}</span>
            </span>
            <img src={character.closeup} alt="" />
          </button>
          <button className="card" onClick={() => onTab('wallet')} data-testid="card-wallet">
            <span>
              <span className="kicker">WALLET</span>
              <span className="card-sub">家計簿 / 今月の支出</span>
              <span className="card-title">¥{yen(total)}</span>
            </span>
            <IconWallet />
          </button>
          <button className="card" onClick={() => onTab('news')}>
            <span>
              <span className="kicker">NEWS</span>
              <span className="card-sub">ニュース</span>
              <span className="card-title">{unread > 0 ? `新着 ${unread}件` : '新着なし'}</span>
            </span>
            <IconNews />
          </button>
          <button className="card" onClick={() => onTab('schedule')} data-testid="card-schedule">
            <span>
              <span className="kicker">SCHEDULE</span>
              <span className="card-sub">予定</span>
              <span className="card-title">{upcoming ? shortWhen(upcoming.at) : '予定なし'}</span>
            </span>
            <IconCalendar />
          </button>
          <button className="card" onClick={() => onTab('diary')} data-testid="card-diary">
            <span>
              <span className="kicker">DIARY</span>
              <span className="card-sub">日記</span>
              <span className="card-title">{state.diary.length}件</span>
            </span>
            <IconBook />
          </button>
          <button className="card" onClick={() => onOverlay('gacha')}>
            <span>
              <span className="kicker">GACHA</span>
              <span className="card-sub">衣装ガチャ</span>
              <span className="card-title">◆ 30</span>
            </span>
            <IconGem />
          </button>
          <button className="card live-card" onClick={() => onOverlay('live')}>
            <span>
              <span className="kicker">LIVE</span>
              <span className="card-sub">今夜のライブ</span>
              <span className="card-title">{song.title}</span>
            </span>
            <IconPlay />
          </button>
        </div>
      </div>
      <section className="status" data-testid="status">
        <div className="hex"><span>Lv.</span><strong>{member.level}</strong></div>
        <div className="who">
          <b className="serif" data-testid="oshi-name">{character.name}</b>
          <span className="heart"><IconHeart />{member.affection}</span>
          <span className="exp-label">{member.level >= 30 ? 'EXP MAX' : `EXP ${member.exp}/${need}`}</span>
        </div>
        <div className="side">
          <div className="login-flag"><IconWarn size={12} /> LOGIN {state.loginStreak}日目</div>
          <div className="currencies">
            <button onClick={() => onOverlay('event')} aria-label="ジェムについて"><IconGem size={14} />{state.gems} +</button>
            <button onClick={() => onOverlay('event')} aria-label="チケットについて"><IconTicket size={14} /> TICKETS {state.tickets} +</button>
            <button data-testid="open-cards" onClick={() => onTab('cards')}>カード</button>
          </div>
        </div>
        <div className="exp"><i style={{ width: `${ratio}%` }} /></div>
      </section>
    </div>
  )
}

export function BottomNav({ tab, onTab }: { tab: TabId, onTab: (tab: TabId) => void }) {
  return (
    <nav className="nav">
      {NAV.map((item) => (
        <button key={item.id} className={tab === item.id ? 'active' : ''} data-testid={`nav-${item.id}`} onClick={() => onTab(item.id)}>
          <NavIcon id={item.id} />
          <span>{item.ja}</span>
          <small>{item.en}</small>
        </button>
      ))}
    </nav>
  )
}

export function ShellBackdrop() {
  const { state } = useGame()
  const clock = useJstClock(15000)
  return <Backdrop room={state.roomId} part={clock.part} />
}
