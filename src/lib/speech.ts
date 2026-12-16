import type { VoiceProfile } from '../data/characters'
import voiceData from '../data/voice-manifest.json'

export type SpeakStatus = 'ok' | 'disabled' | 'locked' | 'no-ja' | 'unsupported'

const lines = voiceData.lines as Record<string, Record<string, string>>

let unlocked = false
let sequence = 0
let audio: HTMLAudioElement | null = null
let voicesHooked = false
let cachedVoices: SpeechSynthesisVoice[] = []

const SILENT_CLIP = `${import.meta.env.BASE_URL}voices/silence.m4a`

export function unlockVoice(): void {
  hookVoices()
  const el = ensureAudio()
  if (!unlocked) {
    unlocked = true
    try {
      el.pause()
      el.volume = 0
      el.src = SILENT_CLIP
      void el.play()?.catch(() => {
        /* the speaking tap calls play() again inside its own gesture */
      })
    } catch {
      /* autoplay policies vary */
    }
    primeSpeech()
  } else {
    try {
      window.speechSynthesis?.resume()
    } catch {
      /* ignore */
    }
  }
}

export function voiceIsUnlocked(): boolean {
  return unlocked
}

export function japaneseVoices(): SpeechSynthesisVoice[] {
  hookVoices()
  if (cachedVoices.length) return cachedVoices
  if (!('speechSynthesis' in window)) return []
  return window.speechSynthesis.getVoices().filter(isJapanese)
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
  if (!unlocked) return 'locked'
  const my = ++sequence
  const el = ensureAudio()
  halt(el)
  try {
    window.speechSynthesis?.cancel()
  } catch {
    /* ignore */
  }
  const file = lines[profile.id]?.[line]
  if (file) {
    el.volume = clamp(volume, 0, 1)
    el.src = `${import.meta.env.BASE_URL}${file}`
    el.onplaying = () => {
      if (my === sequence) hooks?.onstart?.()
    }
    el.onended = () => {
      if (my === sequence) hooks?.onend?.()
    }
    el.onerror = () => {
      if (my === sequence) hooks?.onend?.()
    }
    void el.play()?.catch(() => {
      if (my === sequence) hooks?.onend?.()
    })
    return 'ok'
  }
  return speakWeb(line, profile, volume, hooks, my)
}

function speakWeb(
  line: string,
  profile: VoiceProfile,
  volume: number,
  hooks: SpeakHooks | undefined,
  my: number,
): SpeakStatus {
  hookVoices()
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    hooks?.onend?.()
    return 'unsupported'
  }
  const voice = pickJapaneseVoice(profile)
  if (!voice) {
    hooks?.onend?.()
    return 'no-ja'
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
  try {
    window.speechSynthesis.resume()
    window.speechSynthesis.speak(utterance)
  } catch {
    hooks?.onend?.()
    return 'unsupported'
  }
  return 'ok'
}

function ensureAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio()
    audio.preload = 'auto'
    audio.setAttribute('playsinline', 'true')
    audio.setAttribute('webkit-playsinline', 'true')
  }
  return audio
}

function halt(el: HTMLAudioElement) {
  el.onplaying = null
  el.onended = null
  el.onerror = null
  try {
    el.pause()
  } catch {
    /* ignore */
  }
}

function primeSpeech() {
  const synth = window.speechSynthesis
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return
  try {
    synth.resume()
    const utterance = new SpeechSynthesisUtterance('あ')
    utterance.volume = 0
    utterance.rate = 2
    utterance.lang = 'ja-JP'
    synth.speak(utterance)
  } catch {
    /* ignore */
  }
}

function hookVoices() {
  if (voicesHooked || !('speechSynthesis' in window)) return
  voicesHooked = true
  const load = () => {
    cachedVoices = window.speechSynthesis.getVoices().filter(isJapanese)
  }
  load()
  window.speechSynthesis.addEventListener('voiceschanged', load)
}

function isJapanese(voice: SpeechSynthesisVoice): boolean {
  return /^ja([-_]|$)/i.test(voice.lang)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
