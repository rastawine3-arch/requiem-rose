import { useState } from 'react'
import { EXPENSE_CATEGORIES, MOODS, news, roomById, rooms } from '../data/content'
import { monthTotal, unreadNews } from '../lib/game'
import { clockText, pad, yen } from '../lib/time'
import { useGame } from '../state'
import { Portrait } from './fx'
import { useJstClock } from './hooks'
import { getCharacter } from '../data/characters'

function DateField({ value, onChange }: { value: string, onChange: (value: string) => void }) {
  const [year = '2026', month = '01', day = '01'] = value.split('-')
  const years = [Number(year) - 1, Number(year), Number(year) + 1]
  const maxDay = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate()
  const update = (nextYear: string, nextMonth: string, nextDay: string) => {
    const limit = new Date(Date.UTC(Number(nextYear), Number(nextMonth), 0)).getUTCDate()
    onChange(`${nextYear}-${nextMonth}-${pad(Math.min(Number(nextDay) || 1, limit))}`)
  }
  return (
    <div className="date-field">
      <select aria-label="年" value={year} onChange={(event) => update(event.target.value, month, day)}>
        {years.map((item) => <option key={item} value={String(item)}>{item}年</option>)}
      </select>
      <select aria-label="月" value={month} onChange={(event) => update(year, event.target.value, day)}>
        {Array.from({ length: 12 }, (_, index) => pad(index + 1)).map((item) => <option key={item} value={item}>{Number(item)}月</option>)}
      </select>
      <select aria-label="日" value={pad(Math.min(Number(day), maxDay))} onChange={(event) => update(year, month, event.target.value)}>
        {Array.from({ length: maxDay }, (_, index) => pad(index + 1)).map((item) => <option key={item} value={item}>{Number(item)}日</option>)}
      </select>
    </div>
  )
}

function TimeField({ value, onChange }: { value: string, onChange: (value: string) => void }) {
  const [hour = '19', minute = '00'] = value.split(':')
  return (
    <div className="time-field">
      <select aria-label="時" value={hour} onChange={(event) => onChange(`${event.target.value}:${minute}`)}>
        {Array.from({ length: 24 }, (_, index) => pad(index)).map((item) => <option key={item} value={item}>{item}時</option>)}
      </select>
      <select aria-label="分" value={minute} onChange={(event) => onChange(`${hour}:${event.target.value}`)}>
        {Array.from({ length: 60 }, (_, index) => pad(index)).map((item) => <option key={item} value={item}>{item}分</option>)}
      </select>
    </div>
  )
}

function PageHead({ en, title }: { en: string, title: string }) {
  const clock = useJstClock(1000)
  return (
    <header className="page-head">
      <div>
        <p className="kicker">{en}</p>
        <h1>{title}</h1>
      </div>
      <time>{clockText(clock)}</time>
    </header>
  )
}

export function WalletPage() {
  const api = useGame()
  const clock = useJstClock(30000)
  const [month, setMonth] = useState(clock.key.slice(0, 7))
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0])
  const [memo, setMemo] = useState('')
  const [date, setDate] = useState(clock.key)
  const [pending, setPending] = useState<string | null>(null)
  const rows = api.state.expenses.filter((expense) => expense.date.startsWith(month))
  const total = rows.reduce((sum, expense) => sum + expense.amount, 0)
  const monthKeys = new Set(api.state.expenses.map((expense) => expense.date.slice(0, 7)))
  const [anchorYear, anchorMonth] = clock.key.slice(0, 7).split('-').map(Number)
  for (let index = 0; index < 8; index += 1) {
    const date = new Date(Date.UTC(anchorYear, anchorMonth - 1 - index, 1))
    monthKeys.add(`${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`)
  }
  monthKeys.add(month)
  const months = [...monthKeys].sort().reverse()

  return (
    <section className="page" data-testid="page-wallet">
      <PageHead en="WALLET" title="家計簿" />
      <div className="hero-stat">
        <span>この月の支出</span>
        <strong data-testid="wallet-total">¥{yen(total)}</strong>
        <select aria-label="月" value={month} onChange={(event) => setMonth(event.target.value)}>
          {months.map((key) => {
            const [year, monthNumber] = key.split('-')
            return <option key={key} value={key}>{year}年{Number(monthNumber)}月</option>
          })}
        </select>
      </div>
      <p className="hint">今月のホーム表示は ¥{yen(monthTotal(api.state, clock.key.slice(0, 7)))} です。記録すると、推しがひとこと言います。</p>
      <form className="form" data-testid="expense-form" onSubmit={(event) => {
        event.preventDefault()
        api.addExpense({ amount: Number(amount), category, memo, date })
        setAmount('')
        setMemo('')
        if (date.startsWith(month) || month) setMonth(date.slice(0, 7))
      }}>
        <label>金額<input inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="例: 1200" required /></label>
        <div className="chips">
          {EXPENSE_CATEGORIES.map((item) => (
            <button type="button" key={item} className={category === item ? 'on' : ''} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
        <label>メモ<input value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="夜食、弦、薔薇..." /></label>
        <span className="field-label">日付</span>
        <DateField value={date} onChange={setDate} />
        <button className="btn" type="submit">支出を記録する</button>
      </form>
      <ul className="list">
        {rows.length === 0 ? <li className="empty">この月の支出はまだありません。</li> : null}
        {rows.map((expense) => (
          <li key={expense.id}>
            <div>
              <b>{expense.category}</b>
              <span>{expense.memo || 'メモなし'}</span>
              <small>{expense.date}</small>
            </div>
            <strong>¥{yen(expense.amount)}</strong>
            <button className="text-btn" onClick={() => pending === expense.id ? api.removeExpense(expense.id) : setPending(expense.id)}>
              {pending === expense.id ? '消す' : '削除'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function NewsPage() {
  const api = useGame()
  const [openId, setOpenId] = useState<string | null>(null)
  const item = news.find((entry) => entry.id === openId)
  if (item) {
    return (
      <section className="page">
        <button className="text-btn" onClick={() => setOpenId(null)}>戻る</button>
        <p className="kicker">{item.date}</p>
        <h1>{item.title}</h1>
        <p className="prose">{item.body}</p>
      </section>
    )
  }
  return (
    <section className="page" data-testid="page-news">
      <PageHead en="NEWS" title="ニュース" />
      <p className="hint">未読 {unreadNews(api.state)}件。開くと経験が少し入ります。</p>
      <ul className="list">
        {news.map((entry) => {
          const unread = !api.state.readNews.includes(entry.id)
          return (
            <li key={entry.id}>
              <button className="row-btn" onClick={() => { api.readNews(entry.id); setOpenId(entry.id) }}>
                <span className="kicker">{entry.date}{unread ? '  新着' : ''}</span>
                <b>{entry.title}</b>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function SchedulePage() {
  const api = useGame()
  const clock = useJstClock(30000)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(clock.key)
  const [time, setTime] = useState('19:00')
  const [place, setPlace] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const rows = [...api.state.events].sort((a, b) => a.at.localeCompare(b.at))

  return (
    <section className="page" data-testid="page-schedule">
      <PageHead en="PLAN" title="予定" />
      <form className="form" data-testid="event-form" onSubmit={(event) => {
        event.preventDefault()
        api.addEvent({ title, at: `${date}T${time}`, place })
        setTitle('')
        setPlace('')
      }}>
        <label>内容<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="リハーサル" required /></label>
        <span className="field-label">日付</span>
        <DateField value={date} onChange={setDate} />
        <span className="field-label">時刻（JST）</span>
        <TimeField value={time} onChange={setTime} />
        <label>場所<input value={place} onChange={(event) => setPlace(event.target.value)} placeholder="大聖堂ステージ" /></label>
        <button className="btn" type="submit">予定を追加する</button>
      </form>
      <ul className="list">
        {rows.length === 0 ? <li className="empty">予定はまだありません。</li> : null}
        {rows.map((item) => (
          <li key={item.id} className={item.done ? 'done' : ''}>
            <div>
              <b>{item.title}</b>
              <span>{item.at.replace('T', ' ')} {item.place}</span>
            </div>
            <button className="text-btn" onClick={() => api.toggleEvent(item.id)}>{item.done ? '未完了に戻す' : '完了'}</button>
            <button className="text-btn" onClick={() => pending === item.id ? api.removeEvent(item.id) : setPending(item.id)}>
              {pending === item.id ? '消す' : '削除'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function DiaryPage() {
  const api = useGame()
  const clock = useJstClock(30000)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [mood, setMood] = useState<string>(MOODS[1])
  const [date, setDate] = useState(clock.key)
  const [pending, setPending] = useState<string | null>(null)
  return (
    <section className="page" data-testid="page-diary">
      <PageHead en="DIARY" title="日記" />
      <form className="form" data-testid="diary-form" onSubmit={(event) => {
        event.preventDefault()
        api.addDiary({ title, body, mood, date })
        setTitle('')
        setBody('')
      }}>
        <label>タイトル<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="今日の練習" /></label>
        <label>本文<textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} placeholder="今日あったことを、ひとこと。" required /></label>
        <div className="chips">
          {MOODS.map((item) => (
            <button type="button" key={item} className={mood === item ? 'on' : ''} onClick={() => setMood(item)}>{item}</button>
          ))}
        </div>
        <span className="field-label">日付</span>
        <DateField value={date} onChange={setDate} />
        <button className="btn" type="submit">日記を残す</button>
      </form>
      <ul className="list">
        {api.state.diary.length === 0 ? <li className="empty">日記はまだありません。</li> : null}
        {api.state.diary.map((entry) => (
          <li key={entry.id}>
            <div>
              <b>{entry.title}</b>
              <span>{entry.mood} / {entry.date}</span>
              <p>{entry.body}</p>
            </div>
            <button className="text-btn" onClick={() => pending === entry.id ? api.removeDiary(entry.id) : setPending(entry.id)}>
              {pending === entry.id ? '消す' : '削除'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function MapPage() {
  const api = useGame()
  const character = getCharacter(api.state.oshiId)
  const member = character ? api.state.members[character.id] : null
  return (
    <section className="page" data-testid="page-map">
      <PageHead en="MAP" title="マップ" />
      <p className="hint">部屋を移すと、その日の最初の訪問で経験と好感度が入ります。今は{roomById(api.state.roomId).name}。</p>
      <a
        className="maps-link"
        href={`https://www.google.com/maps/search/?api=1&query=${api.state.city.lat},${api.state.city.lon}`}
        target="_blank"
        rel="noopener"
      >
        Google マップで開く（{api.state.city.name}）
      </a>
      <div className="map-grid">
        {rooms.map((room) => {
          const current = api.state.roomId === room.id
          return (
            <button key={room.id} className={`room-card room-${room.id} ${current ? 'on' : ''}`} onClick={() => api.move(room.id)}>
              {current && character && member ? (
                <span className="room-figure"><Portrait character={character} outfitId={member.outfitId} still /></span>
              ) : null}
              <span className="kicker">{current ? '現在地' : '移動する'}</span>
              <b>{room.name}</b>
              <span>{room.blurb}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
