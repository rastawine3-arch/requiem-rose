import type { CharacterDef } from '../data/characters'
import { getOutfit } from '../data/content'
import type { DayPart } from '../lib/time'

export function Backdrop({ room, part }: { room: string, part: DayPart }) {
  return (
    <div className={`backdrop room-${room} part-${part}`} aria-hidden="true">
      <div className="arch" />
      <div className="candle c1" />
      <div className="candle c2" />
      <div className="roses" />
      <div className="vignette" />
    </div>
  )
}

export function Portrait({
  character,
  outfitId,
  glow = false,
  still = false,
}: {
  character: CharacterDef
  outfitId: string
  glow?: boolean
  still?: boolean
}) {
  const outfit = getOutfit(outfitId)
  return (
    <span className={`sprite ${glow ? 'glow' : ''} ${still ? 'still' : ''}`}>
      <img
        src={character.portrait}
        alt=""
        style={outfit.filter !== 'none' ? { filter: outfit.filter } : undefined}
      />
      {outfit.overlay !== 'none' ? <i className={`acc acc-${outfit.overlay}`} /> : null}
    </span>
  )
}
