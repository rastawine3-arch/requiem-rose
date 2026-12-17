import { useEffect } from 'react'
import type { RevealRarity } from '../lib/reveal-sfx'

const MS: Record<RevealRarity, number> = { SSR: 2600, SR: 1500 }

const PETALS: { x: string, y: string, dx: string, dy: string, delay: string, kind: 'petal' | 'star' }[] = [
  { x: '18%', y: '42%', dx: '-54px', dy: '-90px', delay: '0.02s', kind: 'petal' },
  { x: '72%', y: '38%', dx: '62px', dy: '-80px', delay: '0.08s', kind: 'petal' },
  { x: '30%', y: '58%', dx: '-36px', dy: '70px', delay: '0.14s', kind: 'petal' },
  { x: '64%', y: '62%', dx: '48px', dy: '64px', delay: '0.05s', kind: 'petal' },
  { x: '48%', y: '28%', dx: '8px', dy: '-110px', delay: '0.1s', kind: 'star' },
  { x: '22%', y: '30%', dx: '-70px', dy: '-40px', delay: '0.16s', kind: 'star' },
  { x: '78%', y: '54%', dx: '74px', dy: '10px', delay: '0.12s', kind: 'star' },
  { x: '40%', y: '70%', dx: '-20px', dy: '86px', delay: '0.18s', kind: 'petal' },
]

export function CardReveal({
  rarity,
  memberName,
  image,
  held = false,
  onDone,
}: {
  rarity: RevealRarity
  memberName: string
  image: string
  held?: boolean
  onDone: () => void
}) {
  useEffect(() => {
    if (held) return
    const timer = window.setTimeout(onDone, MS[rarity])
    return () => window.clearTimeout(timer)
  }, [held, rarity, onDone])

  return (
    <button
      type="button"
      className={`reveal reveal-${rarity.toLowerCase()}${held ? ' is-held' : ''}`}
      data-testid="card-reveal"
      data-rarity={rarity}
      aria-label="演出をスキップ"
      onClick={() => { if (!held) onDone() }}
    >
      <span className="reveal-flash" />
      <span className="reveal-glow" />
      <span className="reveal-burst" />
      {PETALS.map((petal) => (
        <span
          key={`${petal.x}-${petal.y}`}
          className={`spark spark-${petal.kind}`}
          style={{
            left: petal.x,
            top: petal.y,
            animationDelay: held ? '-0.55s' : petal.delay,
            ['--dx' as string]: petal.dx,
            ['--dy' as string]: petal.dy,
          }}
        />
      ))}
      <span className="reveal-stage">
        <span className="reveal-flip">
          <span className="reveal-back" />
          <span className="reveal-face">
            <img src={image} alt="" />
          </span>
        </span>
      </span>
      <span className="reveal-rarity">{rarity}</span>
      <span className="reveal-name serif">{memberName}</span>
    </button>
  )
}
