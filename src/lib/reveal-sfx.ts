const base = import.meta.env.BASE_URL

const SRC = {
  SR: `${base}sfx/card-sr.m4a`,
  SSR: `${base}sfx/card-ssr.m4a`,
} as const

export type RevealRarity = keyof typeof SRC

const clips: Partial<Record<RevealRarity, HTMLAudioElement>> = {}

function clip(rarity: RevealRarity): HTMLAudioElement {
  let el = clips[rarity]
  if (!el) {
    el = new Audio(SRC[rarity])
    el.preload = 'auto'
    clips[rarity] = el
  }
  return el
}

function rewind(el: HTMLAudioElement): void {
  try {
    el.currentTime = 0
  } catch {
    /* the file may not have metadata yet */
  }
}

export function revealStingVolume(enabled: boolean, voiceVolume: number): number {
  if (!enabled) return 0
  return Math.min(0.5, Math.max(0, voiceVolume) * 0.5)
}

export function stopRevealSting(): void {
  for (const el of Object.values(clips)) {
    if (!el) continue
    el.pause()
    rewind(el)
  }
}

/** Silent play/pause inside the pull tap so a later sting is allowed on iOS. */
export function unlockRevealSting(): void {
  stopRevealSting()
  const el = clip('SR')
  el.volume = 0
  rewind(el)
  void el.play()?.then(() => {
    el.pause()
    rewind(el)
  }).catch(() => {
    /* the pull gesture is the unlock; a refusal just stays quiet */
  })
}

/** Stop whatever is playing and start this sting from the beginning. */
export function playRevealSting(rarity: RevealRarity, volume: number): void {
  const level = Math.min(0.5, Math.max(0, volume))
  if (level <= 0) {
    unlockRevealSting()
    return
  }
  stopRevealSting()
  const el = clip(rarity)
  el.volume = level
  rewind(el)
  void el.play()?.catch(() => {
    /* autoplay can still refuse if the tap was not the user gesture */
  })
}
