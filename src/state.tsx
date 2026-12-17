import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { getCharacter } from './data/characters'
import type { City } from './data/content'
import { fillLine, pickLine } from './lib/dialogue'
import {
  addDiary,
  addEvent,
  addExpense,
  changeCity,
  claimLogin,
  equipOutfit,
  giveGift,
  markNoticesRead,
  moveRoom,
  patchSettings,
  playLive,
  pullMemberCard,
  readNews,
  removeDiary,
  removeEvent,
  removeExpense,
  rollGacha,
  selectOshi,
  tapCharacter,
  toggleEvent,
  type ActionResult,
} from './lib/game'
import { speak, unlockVoice } from './lib/speech'
import { createInitialState, loadState, saveState, type AppState, type Settings } from './lib/storage'
import { jstNow, toNowInfo } from './lib/time'

export interface Bubble {
  name: string
  text: string
}

interface GameApi {
  state: AppState
  bubble: Bubble | null
  speaking: boolean
  toast: string | null
  levelUp: { level: number, name: string } | null
  dismissLevel: () => void
  notify: (text: string) => void
  preview: (memberId: string, text: string) => void
  selectOshi: (id: string) => void
  tap: () => void
  claimLogin: () => void
  addExpense: (input: { amount: number, category: string, memo: string, date: string }) => void
  removeExpense: (id: string) => void
  addEvent: (input: { title: string, at: string, place: string }) => void
  toggleEvent: (id: string) => void
  removeEvent: (id: string) => void
  addDiary: (input: { title: string, body: string, mood: string, date: string }) => void
  removeDiary: (id: string) => void
  readNews: (id: string) => void
  move: (roomId: string) => void
  playLive: (song: string) => void
  give: (giftId: string) => void
  roll: (pay: 'gems' | 'ticket') => ActionResult
  pullCard: (mode: 'coin' | 'free') => ActionResult
  equip: (memberId: string, outfitId: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  setCity: (city: City) => void
  markNoticesRead: () => void
  reset: () => void
}

const GameContext = createContext<GameApi | null>(null)

export function useGame(): GameApi {
  const value = useContext(GameContext)
  if (!value) throw new Error('game context')
  return value
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())
  const stateRef = useRef(state)
  stateRef.current = state
  const recent = useRef<string[]>([])
  const skipBubble = useRef(false)
  const [bubble, setBubble] = useState<Bubble | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [levelUp, setLevelUp] = useState<{ level: number, name: string } | null>(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    const unlock = () => unlockVoice()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!levelUp) return
    const timer = window.setTimeout(() => setLevelUp(null), 4600)
    return () => window.clearTimeout(timer)
  }, [levelUp])

  useEffect(() => {
    if (!state.oshiId) return
    if (skipBubble.current) {
      skipBubble.current = false
      return
    }
    const character = getCharacter(state.oshiId)
    const member = state.members[state.oshiId]
    if (!character || !member) return
    const info = toNowInfo(jstNow())
    const line = pickLine(character, {
      categories: ['time', 'tap'],
      part: info.part,
      affection: member.affection,
      level: member.level,
      recent: [],
    })
    if (line) setBubble({ name: character.name, text: fillLine(line.text, {}) })
    // 推しが変わったときだけ、無言の挨拶を出す。タップのセリフは上書きしない。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.oshiId])

  function voiced(text: string, character: NonNullable<ReturnType<typeof getCharacter>>, volume: number) {
    return speak(text, character.voice, volume, {
      onstart: () => setSpeaking(true),
      onend: () => setSpeaking(false),
    })
  }

  function apply(result: ActionResult): ActionResult {
    setState(result.state)
    if (result.lineId) recent.current = [result.lineId, ...recent.current].slice(0, 8)
    if (result.toast) setToast(result.toast)
    if (result.level) setLevelUp({ level: result.level, name: getCharacter(result.speakerId)?.name ?? '' })
    if (result.speech) {
      skipBubble.current = true
      const character = getCharacter(result.speakerId)
      setBubble({ name: character?.name ?? '', text: result.speech })
      if (character && result.state.settings.voiceEnabled) {
        voiced(result.speech, character, result.state.settings.voiceVolume)
      }
    }
    return result
  }

  const now = () => toNowInfo(jstNow())

  const api: GameApi = {
    state,
    bubble,
    speaking,
    toast,
    levelUp,
    dismissLevel: () => setLevelUp(null),
    notify: (text) => setToast(text),
    preview(memberId, text) {
      const character = getCharacter(memberId)
      if (!character) return
      if (!stateRef.current.settings.voiceEnabled) {
        setToast('設定でボイスをオンにしてください')
        return
      }
      const status = voiced(text, character, stateRef.current.settings.voiceVolume)
      if (status === 'no-ja' || status === 'unsupported') setToast('日本語の音声がないため、文字だけ表示します')
      if (status === 'locked') setToast('一度画面をタップしてから再生してください')
    },
    selectOshi: (id) => apply(selectOshi(stateRef.current, id, now(), recent.current)),
    tap: () => apply(tapCharacter(stateRef.current, now(), recent.current)),
    claimLogin: () => apply(claimLogin(stateRef.current, now(), recent.current)),
    addExpense: (input) => apply(addExpense(stateRef.current, now(), recent.current, input)),
    removeExpense: (id) => apply(removeExpense(stateRef.current, id)),
    addEvent: (input) => apply(addEvent(stateRef.current, now(), recent.current, input)),
    toggleEvent: (id) => apply(toggleEvent(stateRef.current, id)),
    removeEvent: (id) => apply(removeEvent(stateRef.current, id)),
    addDiary: (input) => apply(addDiary(stateRef.current, now(), recent.current, input)),
    removeDiary: (id) => apply(removeDiary(stateRef.current, id)),
    readNews: (id) => apply(readNews(stateRef.current, now(), recent.current, id)),
    move: (roomId) => apply(moveRoom(stateRef.current, now(), recent.current, roomId)),
    playLive: (song) => apply(playLive(stateRef.current, now(), recent.current, song)),
    give: (giftId) => apply(giveGift(stateRef.current, now(), recent.current, giftId)),
    roll: (pay) => apply(rollGacha(stateRef.current, now(), recent.current, pay)),
    pullCard: (mode) => apply(pullMemberCard(stateRef.current, Date.now(), mode)),
    equip: (memberId, outfitId) => apply(equipOutfit(stateRef.current, memberId, outfitId)),
    updateSettings: (patch) => apply(patchSettings(stateRef.current, patch)),
    setCity: (city) => apply(changeCity(stateRef.current, city)),
    markNoticesRead: () => apply(markNoticesRead(stateRef.current)),
    reset() {
      recent.current = []
      setBubble(null)
      setLevelUp(null)
      setToast('部屋の記録を初期化しました')
      setState(createInitialState())
    },
  }

  return <GameContext.Provider value={api}>{children}</GameContext.Provider>
}
