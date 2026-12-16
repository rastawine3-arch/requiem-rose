import { useEffect, useState } from 'react'
import { getCharacter } from '../data/characters'
import { clockText, PART_LABEL } from '../lib/time'
import { loadState, type AppState } from '../lib/storage'
import { weatherLine } from '../lib/weather'
import { PartIcon } from './icons'
import { useJstClock, useWeatherState } from './hooks'
import { SendToWidget } from './send-widget'

function backToGame() {
  window.location.assign(import.meta.env.BASE_URL)
}

export function WidgetView() {
  const [snap, setSnap] = useState<AppState>(() => loadState())
  useEffect(() => {
    const sync = () => setSnap(loadState())
    window.addEventListener('storage', sync)
    const id = window.setInterval(sync, 2000)
    return () => {
      window.removeEventListener('storage', sync)
      window.clearInterval(id)
    }
  }, [])
  const clock = useJstClock(1000)
  const weather = useWeatherState(snap.city)
  const character = getCharacter(snap.oshiId) ?? getCharacter('leila')
  if (!character) return null
  return (
    <div
      className="widget-root"
      style={{ ['--accent' as string]: character.accent, ['--accent-soft' as string]: character.accentSoft }}
    >
      <button type="button" className="widget-back" onClick={backToGame}>
        <span>← ゲームに戻る</span>
      </button>
      <div className="widget-stage">
      <div className="widget" data-testid="widget" onClick={backToGame}>
        <div className="w-copy">
          <div className="brand">
            <span>+ ROOM LOG</span>
            <i className="dashes" />
          </div>
          <div className="date-row">
            <div className="date-num">{clock.month}/{clock.day}</div>
            <div className="date-meta">
              <span>{clock.weekday}</span>
              <span>{clock.year}</span>
            </div>
          </div>
          <div className="time-row">
            <span data-testid="widget-clock">{clockText(clock)}</span>
            <span className="jst">JST</span>
            <span className="part-pill"><PartIcon part={clock.part} />{PART_LABEL[clock.part]}</span>
          </div>
          <div className="weather">{weatherLine(weather)}</div>
        </div>
        <img className="w-face" src={character.closeup} alt="" />
      </div>
      <SendToWidget oshiId={character.id} cityName={snap.city.name} />
      </div>
    </div>
  )
}
