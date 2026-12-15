import type { VoiceProfile } from '../data/characters'

export type SpeakStatus = 'ok' | 'disabled' | 'locked' | 'no-ja' | 'unsupported'

let unlocked = false
let sequence = 0

export function unlockVoice(): void {
  unlocked = true
  try {
    window.speechSynthesis?.resume()
  } catch {
    /* autoplay policies vary */
  }
}

export function voiceIsUnlocked(): boolean {
  return unlocked
}

export function japaneseVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return []
  return window.speechSynthesis.getVoices().filter((voice) => /^ja([-_]|$)/i.test(voice.lang))
}

function voiceScore(voice: SpeechSynthesisVoice, gender: VoiceProfile['gender']): number {
  const name = `${voice.name} ${voice.lang}`.toLowerCase()
  let score = /ja-jp/.test(voice.lang.toLowerCase()) ? 2 : 1
  if (gender === 'female' && /nanami|kyoko|haruka|sayaka|mizuki|female|woman/.test(name)) score += 6
  if (gender === 'male' && /keita|ichiro|otoya|male|man/.test(name)) score += 6
  if (gender === 'female' && /keita|ichiro|otoya|male/.test(name)) score -= 4
  if (gender === 'male' && /nanami|kyoko|haruka|female/.test(name)) score -= 4
  return score
}

export function pickJapaneseVoice(profile: VoiceProfile): SpeechSynthesisVoice | null {
  const voices = japaneseVoices()
  if (!voices.length) return null
  return [...voices].sort((a, b) => voiceScore(b, profile.gender) - voiceScore(a, profile.gender))[0] ?? null
}

export interface SpeakHooks {
  onstart?: () => void
  onend?: () => void
}

export function speak(text: string, profile: VoiceProfile, volume: number, hooks?: SpeakHooks): SpeakStatus {
  const line = text.trim()
  if (!line) return 'disabled'
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    hooks?.onend?.()
    return 'unsupported'
  }
  if (!unlocked) return 'locked'
  const voice = pickJapaneseVoice(profile)
  if (!voice) {
    hooks?.onend?.()
    return 'no-ja'
  }
  const my = ++sequence
  try {
    window.speechSynthesis.cancel()
  } catch {
    /* ignore */
  }
  const utterance = new SpeechSynthesisUtterance(line)
  utterance.voice = voice
  utterance.lang = 'ja-JP'
  utterance.pitch = clamp(profile.pitch, 0.1, 2)
  utterance.rate = clamp(profile.rate, 0.5, 1.6)
  utterance.volume = clamp(volume, 0, 1)
  utterance.onstart = () => {
    if (my === sequence) hooks?.onstart?.()
  }
  utterance.onend = () => {
    if (my === sequence) hooks?.onend?.()
  }
  utterance.onerror = () => {
    if (my === sequence) hooks?.onend?.()
  }
  window.setTimeout(() => {
    if (my !== sequence) return
    try {
      window.speechSynthesis.resume()
      window.speechSynthesis.speak(utterance)
    } catch {
      hooks?.onend?.()
    }
  }, 40)
  return 'ok'
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
