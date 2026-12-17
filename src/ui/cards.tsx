import { useCallback, useMemo, useRef, useState } from 'react'
import {
  BASE_RARITY,
  CARD_MEMBERS,
  CARD_PULL_COST,
  CARD_RARITIES,
  FREE_PULL_MS,
  OSHI_MEMBER_WEIGHT,
  OSHI_RARITY,
  cardTotals,
  freePullReady,
  getMemberCard,
  memberCards,
  type CardRarity,
} from '../data/cards'
import { getCharacter } from '../data/characters'
import { playRevealSting, revealStingVolume, unlockRevealSting, type RevealRarity } from '../lib/reveal-sfx'
import { useGame } from '../state'
import { CardReveal } from './reveal'

const DEV_CARD: Record<RevealRarity, string> = { SSR: 'leila-ssr-1', SR: 'leila-sr-1' }

function devReveal(): { id: string, held: boolean, settled: boolean } | null {
  if (!import.meta.env.DEV) return null
  /* reveal-dev-hook */
  const params = new URLSearchParams(window.location.search)
  const value = params.get('reveal')
  if (value === 'settled') return { id: DEV_CARD.SSR, held: false, settled: true }
  if (value === 'ssr' || value === 'sr') {
    const rarity: RevealRarity = value === 'ssr' ? 'SSR' : 'SR'
    return { id: DEV_CARD[rarity], held: params.get('hold') === '1', settled: false }
  }
  return null
}

function isRevealRarity(rarity: CardRarity): rarity is RevealRarity {
  return rarity === 'SR' || rarity === 'SSR'
}

export function CardsPage({ onBack }: { onBack: () => void }) {
  const api = useGame()
  const preview = devReveal()
  const [member, setMember] = useState<string>('all')
  const [rarity, setRarity] = useState<CardRarity | 'all'>('all')
  const [focus, setFocus] = useState<string | null>(preview?.settled ? preview.id : null)
  const [revealId, setRevealId] = useState<string | null>(preview && !preview.settled ? preview.id : null)
  const revealRef = useRef(revealId)
  revealRef.current = revealId
  const [held, setHeld] = useState(Boolean(preview?.held))
  const [showRates, setShowRates] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const oshi = getCharacter(api.state.oshiId)
  const totals = cardTotals(api.state.cards)
  const ready = freePullReady(api.state.lastFreeCardAt, now)
  const waitMs = Math.max(0, api.state.lastFreeCardAt + FREE_PULL_MS - now)
  const focused = focus ? getMemberCard(focus) : undefined
  const focusedMember = focused ? getCharacter(focused.memberId) : undefined
  const reveal = revealId ? getMemberCard(revealId) : undefined
  const revealMember = reveal ? getCharacter(reveal.memberId) : undefined
  const ownedFocus = focused ? api.state.cards[focused.id] ?? 0 : 0

  const visible = useMemo(() => memberCards.filter((card) => {
    if (member !== 'all' && card.memberId !== member) return false
    if (rarity !== 'all' && card.rarity !== rarity) return false
    return true
  }), [member, rarity])

  const finishReveal = useCallback(() => {
    const current = revealRef.current
    setRevealId(null)
    setHeld(false)
    if (current) setFocus(current)
  }, [])

  function pull(mode: 'coin' | 'free') {
    const result = api.pullCard(mode)
    const card = result.card ? getMemberCard(result.card.id) : undefined
    const volume = revealStingVolume(api.state.settings.voiceEnabled, api.state.settings.voiceVolume)
    if (card && isRevealRarity(card.rarity)) playRevealSting(card.rarity, volume)
    else unlockRevealSting()
    setNow(Date.now())
    if (!card) return
    if (isRevealRarity(card.rarity)) {
      setFocus(null)
      setHeld(false)
      setRevealId(card.id)
      return
    }
    setRevealId(null)
    setFocus(card.id)
  }

  return (
    <section className="page cards-page" data-testid="page-cards">
      <header className="page-head">
        <div>
          <p className="kicker">CARDS</p>
          <h1>カード</h1>
        </div>
        <button className="text-btn" onClick={onBack}>ホーム</button>
      </header>
      <p className="hint">
        所持 {totals.kinds}/{memberCards.length}　枚数 {totals.total}　重複 {totals.duplicates}　封蝋 {api.state.cardCoins}
        {oshi ? `　推し ${oshi.name}` : ''}
      </p>
      <div className="split-actions">
        <button
          className="btn"
          data-testid="pull-coins"
          disabled={api.state.cardCoins < CARD_PULL_COST}
          onClick={() => pull('coin')}
        >
          封蝋で引く {CARD_PULL_COST}
        </button>
        <button className="btn ghost" data-testid="pull-free" disabled={!ready} onClick={() => pull('free')}>
          {ready ? '無料で引く' : `無料まで ${formatWait(waitMs)}`}
        </button>
      </div>
      <button className="text-btn" data-testid="toggle-rates" onClick={() => setShowRates((open) => !open)}>
        {showRates ? '提供割合を閉じる' : '提供割合'}
      </button>
      {showRates ? <Rates oshiName={oshi?.name ?? '推し'} /> : null}
      {reveal && revealMember ? (
        <CardReveal
          rarity={reveal.rarity as RevealRarity}
          memberName={revealMember.name}
          image={revealMember.closeup}
          held={held}
          onDone={finishReveal}
        />
      ) : null}
      {focused && focusedMember && !reveal ? (
        <article className={`pull-card rarity-${focused.rarity}`} data-testid="card-result">
          <img src={focusedMember.closeup} alt="" />
          <div>
            <p className="kicker">{focused.rarity} / {focusedMember.name}</p>
            <h2 className="serif">{focused.name}</h2>
            <p>{focused.blurb}</p>
            <p className="hint">所持 {ownedFocus}　重複 {Math.max(0, ownedFocus - 1)}</p>
          </div>
        </article>
      ) : reveal ? null : (
        <p className="hint">封蝋は、話しかける・ライブ・日記などの育成で増えます。ログインで1日1枚。無料召喚は4時間ごと。</p>
      )}
      <div className="chips" data-testid="card-filters">
        <button className={member === 'all' ? 'on' : ''} onClick={() => setMember('all')}>全員</button>
        {CARD_MEMBERS.map((id) => {
          const character = getCharacter(id)
          return (
            <button key={id} className={member === id ? 'on' : ''} onClick={() => setMember(id)}>{character?.name ?? id}</button>
          )
        })}
      </div>
      <div className="chips">
        <button className={rarity === 'all' ? 'on' : ''} onClick={() => setRarity('all')}>全レア</button>
        {CARD_RARITIES.map((item) => (
          <button key={item} className={rarity === item ? 'on' : ''} onClick={() => setRarity(item)}>{item}</button>
        ))}
      </div>
      <div className="collect-grid" data-testid="card-collection">
        {visible.map((card) => {
          const character = getCharacter(card.memberId)
          const count = api.state.cards[card.id] ?? 0
          const locked = count <= 0
          return (
            <button
              key={card.id}
              className={`collect-tile rarity-${card.rarity} ${locked ? 'locked' : ''}`}
              onClick={() => setFocus(card.id)}
            >
              {character ? <img src={character.closeup} alt="" /> : null}
              <span className="kicker">{card.rarity}</span>
              <b>{locked ? '？？？' : card.name}</b>
              <small>{locked ? '未所持' : `×${count}`}</small>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Rates({ oshiName }: { oshiName: string }) {
  return (
    <div className="rates" data-testid="card-rates">
      <p>基本　N {BASE_RARITY.N}% / R {BASE_RARITY.R}% / SR {BASE_RARITY.SR}% / SSR {BASE_RARITY.SSR}%</p>
      <p>メンバーは{oshiName}の重み {OSHI_MEMBER_WEIGHT}、ほかは 1。</p>
      <p>{oshiName}のカードだけ SSR {OSHI_RARITY.SSR}%（約3倍）。その分 N は {OSHI_RARITY.N}%。</p>
    </div>
  )
}

function formatWait(ms: number): string {
  const minutes = Math.ceil(ms / 60000)
  if (minutes >= 60) return `${Math.floor(minutes / 60)}時間${minutes % 60}分`
  return `${minutes}分`
}
