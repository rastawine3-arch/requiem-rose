import { useState } from 'react'
import { band, characters, getCharacter } from '../data/characters'
import { CITIES, GACHA_COST, gifts, getPoolEntry, seasonEvent, songForDate, type City } from '../data/content'
import { derivedAlerts, loginReward, searchAll } from '../lib/game'
import voiceData from '../data/voice-manifest.json'
import { speak } from '../lib/speech'
import { shiftDate, toNowInfo } from '../lib/time'
import { searchCities } from '../lib/weather'
import { useGame } from '../state'
import { Backdrop, Portrait } from './fx'
import { SendToWidget } from './send-widget'
import { useJaVoices, useJstClock } from './hooks'

export function OshiSelect({ canClose, onClose }: { canClose: boolean, onClose: () => void }) {
  const api = useGame()
  const [preview, setPreview] = useState(api.state.oshiId ?? characters[0].id)
  const character = getCharacter(preview) ?? characters[0]
  return (
    <div className="shell oshi-shell" style={{ ['--accent' as string]: character.accent, ['--accent-soft' as string]: character.accentSoft }}>
      <Backdrop room="cathedral" part="night" />
      <div className="oshi-body">
        <header className="page-head">
          <div>
            <p className="kicker">{band.name}</p>
            <h1>推しを選ぶ</h1>
          </div>
          {canClose ? <button className="text-btn" onClick={onClose}>戻る</button> : null}
        </header>
        <p className="hint">5人は別々に育ちます。いつでも切り替えられます。</p>
        <div className="oshi-scroller">
          {characters.map((member) => (
            <button key={member.id} className={preview === member.id ? 'on' : ''} onClick={() => setPreview(member.id)} data-testid={`pick-${member.id}`}>
              <img src={member.portrait} alt={member.name} />
            </button>
          ))}
        </div>
        <div className="oshi-detail">
          <p className="kicker">{character.nameEn} / {character.role}</p>
          <h2 className="serif">{character.name}</h2>
          <p>{character.personality}</p>
          <p className="stat-line">声: {character.voice.label}</p>
          <div className="split-actions">
            <button className="btn ghost" onClick={() => api.preview(character.id, character.voiceSample)}>声を聞く</button>
            <button className="btn" onClick={() => { api.selectOshi(character.id); onClose() }}>この子を推す</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function LoginModal({ onLater }: { onLater: () => void }) {
  const api = useGame()
  const clock = useJstClock(30000)
  const now = toNowInfo(clock)
  const streak = api.state.lastLoginDate === shiftDate(now.key, -1) ? api.state.loginStreak + 1 : 1
  const reward = loginReward(streak)
  const character = getCharacter(api.state.oshiId)
  return (
    <div className="modal-back">
      <div className="modal" role="dialog" aria-labelledby="login-title">
        <p className="kicker">LOGIN BONUS</p>
        <h2 id="login-title">{seasonEvent.title}</h2>
        <p>{streak}日目。{character?.name ?? '推し'}が、今日の分を持っています。</p>
        <ul className="reward-list">
          <li>ジェム +{reward.gems}</li>
          <li>EXP +{reward.exp}</li>
          <li>好感度 +{reward.affection}</li>
          <li>カード +1</li>
          {reward.tickets ? <li>チケット +{reward.tickets}</li> : <li>チケットは3日ごとに1枚</li>}
        </ul>
        <div className="split-actions">
          <button className="btn ghost" data-testid="login-later" onClick={() => { api.notify('あとで受け取れます'); onLater() }}>あとで</button>
          <button className="btn" data-testid="login-claim" onClick={() => api.claimLogin()}>受け取る</button>
        </div>
      </div>
    </div>
  )
}

export function SettingsSheet({ onClose, onPick, onCards }: { onClose: () => void, onPick: () => void, onCards: () => void }) {
  const api = useGame()
  const voices = useJaVoices()
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<City[]>([])
  const [note, setNote] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const character = getCharacter(api.state.oshiId)
  const volume = Math.round(api.state.settings.voiceVolume * 100)
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="設定">
        <p className="kicker">SETTINGS</p>
        <h2>設定</h2>
        <label className="switch-row">
          <span>ボイス</span>
          <input
            type="checkbox"
            checked={api.state.settings.voiceEnabled}
            onChange={(event) => api.updateSettings({ voiceEnabled: event.target.checked })}
          />
        </label>
        <label>音量 {volume}
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(event) => api.updateSettings({ voiceVolume: Number(event.target.value) / 100 })}
          />
        </label>
        <p className="hint" data-testid="voice-note">
          決まったセリフは収録した声で再生します。予定の名前など、その場で変わる文だけブラウザの読み上げです。
          {voices.supported && voices.ready && voices.count === 0
            ? ' このブラウザに日本語の読み上げがないため、変わる文は文字だけになります。'
            : ''}
        </p>
        <p className="kicker">音声クレジット</p>
        <ul className="credits">
          {voiceData.credits.map((credit) => <li key={credit}>{credit}</li>)}
        </ul>
        {character ? (
          <button className="btn ghost" onClick={() => {
            if (!api.state.settings.voiceEnabled) {
              api.notify('設定でボイスをオンにしてください')
              return
            }
            const status = speak(character.voiceSample, character.voice, api.state.settings.voiceVolume)
            if (status === 'no-ja' || status === 'unsupported') api.notify('日本語の音声がないため、文字だけ表示します')
          }}>サンプルを再生</button>
        ) : null}
        <label className="switch-row">
          <span>ゆらぎを止める</span>
          <input
            type="checkbox"
            checked={api.state.settings.reduceMotion}
            onChange={(event) => api.updateSettings({ reduceMotion: event.target.checked })}
          />
        </label>
        <h3>天気の街</h3>
        <p className="hint">いまは{api.state.city.name}。時計は日本時間のままです。</p>
        <div className="chips">
          {CITIES.map((city) => (
            <button key={city.name} className={api.state.city.name === city.name ? 'on' : ''} onClick={() => api.setCity(city)}>{city.name}</button>
          ))}
        </div>
        <form className="form" onSubmit={async (event) => {
          event.preventDefault()
          setNote('')
          try {
            const found = await searchCities(query)
            setHits(found)
            if (!found.length) setNote('見つかりませんでした')
          } catch {
            setNote('オフラインのため都市検索ができません。上の候補から選べます。')
          }
        }}>
          <label>都市を検索<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="大阪、札幌、Paris" /></label>
          <button className="btn ghost" type="submit">検索</button>
        </form>
        {note ? <p className="hint">{note}</p> : null}
        <div className="chips">
          {hits.map((city) => (
            <button key={`${city.name}-${city.lat}`} onClick={() => api.setCity(city)}>{city.name}</button>
          ))}
        </div>
        <h3>部屋</h3>
        <button className="btn" onClick={onPick}>推しを変更</button>
        <button className="btn ghost" data-testid="open-cards-settings" onClick={onCards}>カードコレクション</button>
        <SendToWidget oshiId={api.state.oshiId} cityName={api.state.city.name} />
        <a className="text-link" href={`${import.meta.env.BASE_URL}widget`}>ウィジェット画面を開く</a>
        <p className="hint">横長の ROOM LOG は {import.meta.env.BASE_URL}widget です。待ち受けウィジェット用のアプリから、このページを指定して使えます。本物のiOS/Androidウィジェットそのものは、PWAからは作れません。</p>
        <p className="hint">記録はこの端末の中だけに残ります。通信は天気の取得だけです。ホーム画面に追加すると、待ち受けのように全画面で開けます。</p>
        {confirmReset ? (
          <button className="btn danger" onClick={() => api.reset()}>本当に消す</button>
        ) : (
          <button className="btn danger" onClick={() => setConfirmReset(true)}>データを初期化する</button>
        )}
        <button className="btn ghost" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}

export function SearchSheet({ onClose, onJump }: { onClose: () => void, onJump: (tab: 'wallet' | 'news' | 'schedule' | 'diary' | 'codex') => void }) {
  const api = useGame()
  const [query, setQuery] = useState('')
  const hits = searchAll(api.state, query)
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="検索">
        <p className="kicker">SEARCH</p>
        <h2>検索</h2>
        <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="日記、予定、ニュース、衣装" />
        <ul className="list">
          {query && hits.length === 0 ? <li className="empty">見つかりませんでした。</li> : null}
          {hits.map((hit, index) => (
            <li key={`${hit.tab}-${hit.title}-${index}`}>
              <button className="row-btn" onClick={() => { onJump(hit.tab); onClose() }}>
                <span className="kicker">{hit.sub}</span>
                <b>{hit.title}</b>
              </button>
            </li>
          ))}
        </ul>
        <button className="btn ghost" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}

export function NoticeSheet({ onClose, onJump }: { onClose: () => void, onJump: (tab: 'news') => void }) {
  const api = useGame()
  const clock = useJstClock(15000)
  const derived = derivedAlerts(api.state, toNowInfo(clock))
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="通知">
        <p className="kicker">NOTICE</p>
        <h2>通知</h2>
        <ul className="list">
          {derived.map((item) => (
            item.id === 'news' ? (
              <li key={item.id} className="notice-jump">
                <button type="button" className="row-btn" onClick={() => { onJump('news'); onClose() }}>
                  <b>{item.title}</b>
                  <span>{item.body}</span>
                </button>
              </li>
            ) : (
              <li key={item.id}><b>{item.title}</b><span>{item.body}</span></li>
            )
          ))}
          {api.state.notices.length === 0 && derived.length === 0 ? <li className="empty">通知はありません。</li> : null}
          {api.state.notices.map((notice) => (
            <li key={notice.id} className={notice.read ? 'done' : ''}>
              <b>{notice.title}</b>
              <span>{notice.body}</span>
            </li>
          ))}
        </ul>
        <button className="btn" onClick={() => { api.markNoticesRead(); onClose() }}>既読にする</button>
        <button className="btn ghost" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}

export function EventSheet({ onClose }: { onClose: () => void }) {
  const api = useGame()
  const clock = useJstClock(30000)
  const claimed = api.state.lastLoginDate === clock.key
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="イベント">
        <p className="kicker">EVENT</p>
        <h2>{seasonEvent.title}</h2>
        <p>{seasonEvent.body}</p>
        <p className="hint">ジェムはログインボーナスと、持っているガチャ景品の変換で増えます。チケットはガチャに使えます。</p>
        <p className="stat-line">所持 ジェム {api.state.gems} / チケット {api.state.tickets} / 連続 {api.state.loginStreak}日</p>
        {claimed ? <p>今日のボーナスは受け取り済みです。</p> : <button className="btn" onClick={() => api.claimLogin()}>ログインボーナスを受け取る</button>}
        <button className="btn ghost" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}

export function GiftSheet({ onClose }: { onClose: () => void }) {
  const api = useGame()
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="贈り物">
        <p className="kicker">GIFT</p>
        <h2>贈り物</h2>
        <p className="hint">ジェムを使って渡します。所持 {api.state.gems}</p>
        <ul className="list">
          {gifts.map((gift) => (
            <li key={gift.id}>
              <div>
                <b>{gift.name}</b>
                <span>{gift.blurb}</span>
                <small>◆{gift.cost} / ♥+{gift.affection}</small>
              </div>
              <button className="btn" onClick={() => api.give(gift.id)}>渡す</button>
            </li>
          ))}
        </ul>
        <button className="btn ghost" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}

export function GachaSheet({ onClose }: { onClose: () => void }) {
  const api = useGame()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ id: string, duplicate: boolean } | null>(null)
  const entry = result ? getPoolEntry(result.id) : undefined
  const character = getCharacter(api.state.oshiId)
  function pull(pay: 'gems' | 'ticket') {
    if (busy) return
    setBusy(true)
    const rolled = api.roll(pay)
    setResult(rolled.gacha ?? null)
    window.setTimeout(() => setBusy(false), 650)
  }
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="ガチャ">
        <p className="kicker">GACHA</p>
        <h2>衣装ガチャ</h2>
        <p className="hint">ジェム {api.state.gems} / チケット {api.state.tickets}。衣装は今の推しの衣装棚へ、ブロマイドは図鑑へ入ります。</p>
        <div className={`gacha-stage ${busy ? 'spin' : ''}`} data-testid="gacha-result">
          {entry && character ? (
            <>
              <p className="kicker">{entry.rarity} {entry.kind === 'outfit' ? '衣装' : 'ブロマイド'}</p>
              <h3>{entry.name}</h3>
              <p>{result?.duplicate ? '持っていたのでジェムに換えました。' : entry.blurb}</p>
            </>
          ) : <p>薔薇の箱を開ける</p>}
        </div>
        <div className="split-actions">
          <button className="btn" disabled={busy || api.state.gems < GACHA_COST} onClick={() => pull('gems')}>ジェムで引く ◆{GACHA_COST}</button>
          <button className="btn ghost" disabled={busy || api.state.tickets < 1} onClick={() => pull('ticket')}>チケットで引く</button>
        </div>
        <button className="btn ghost" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}

export function LiveSheet({ onClose }: { onClose: () => void }) {
  const api = useGame()
  const clock = useJstClock(30000)
  const song = songForDate(clock.key)
  const character = getCharacter(api.state.oshiId)
  const member = character ? api.state.members[character.id] : null
  const heard = member ? member.daily.date === clock.key && member.daily.live : false
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet live-sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="ライブ">
        <p className="kicker">LIVE</p>
        <h2>{song.title}</h2>
        {character && member ? (
          <div className="live-hero">
            <Portrait character={character} outfitId={member.outfitId} still />
          </div>
        ) : null}
        <p>大聖堂の灯が落ちて、{character?.name ?? 'バンド'}が前に出る。今日の一曲は「{song.title}」。</p>
        <button className="btn" disabled={heard} onClick={() => api.playLive(song.title)}>{heard ? '今日は聴き終わった' : '演奏を聴く'}</button>
        <button className="btn ghost" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}
