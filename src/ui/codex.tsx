import { useState } from 'react'
import { characters, getCharacter, TIER_LABEL, type CharacterDef, type DialogueLine } from '../data/characters'
import { bromideCards, outfits, roomById } from '../data/content'
import { fillLine, lineLocked, VOICE_GROUPS } from '../lib/dialogue'
import { expToNext } from '../lib/game'
import { PART_LABEL } from '../lib/time'
import { useGame } from '../state'
import { Portrait } from './fx'
import { useJstClock } from './hooks'

type CodexTab = 'members' | 'outfits' | 'cards' | 'voice'

export function CodexPage({ onPick }: { onPick: () => void }) {
  const api = useGame()
  const [tab, setTab] = useState<CodexTab>('members')
  const [focus, setFocus] = useState(api.state.oshiId ?? characters[0].id)
  const character = getCharacter(focus) ?? characters[0]
  return (
    <section className="page" data-testid="page-codex">
      <header className="page-head">
        <div>
          <p className="kicker">UNIT</p>
          <h1>図鑑</h1>
        </div>
        <button className="text-btn" onClick={onPick}>推しを選ぶ</button>
      </header>
      <div className="chips">
        {([
          ['members', 'メンバー'],
          ['outfits', '衣装'],
          ['cards', 'ブロマイド'],
          ['voice', 'ボイス'],
        ] as const).map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'members' ? <Members focus={focus} onFocus={setFocus} onVoice={() => setTab('voice')} /> : null}
      {tab === 'outfits' ? <Outfits focus={character} /> : null}
      {tab === 'cards' ? <Cards /> : null}
      {tab === 'voice' ? <VoiceList focus={character} onFocus={setFocus} /> : null}
    </section>
  )
}

function Members({ focus, onFocus, onVoice }: { focus: string, onFocus: (id: string) => void, onVoice: () => void }) {
  const api = useGame()
  return (
    <div className="stack">
      {characters.map((character) => {
        const member = api.state.members[character.id]
        const current = api.state.oshiId === character.id
        const need = expToNext(member.level)
        return (
          <article key={character.id} className={`member-card ${current ? 'on' : ''}`} style={{ ['--accent' as string]: character.accent }}>
            <button className="member-shot" onClick={() => onFocus(character.id)}>
              <img src={character.closeup} alt="" />
            </button>
            <div>
              <p className="kicker">{character.nameEn} / {character.role}</p>
              <h2>{character.name}{current ? '  推し中' : ''}</h2>
              <p>{character.personality}</p>
              <p className="stat-line">Lv.{member.level}  EXP {member.exp}/{need}  ♥ {member.affection}  衣装 {member.ownedOutfits.length}</p>
              <div className="split-actions">
                <button className="btn" disabled={current} onClick={() => api.selectOshi(character.id)}>{current ? 'この子を推している' : 'この子を推す'}</button>
                <button className="btn ghost" onClick={() => { onFocus(character.id); onVoice() }}>ボイス</button>
              </div>
            </div>
          </article>
        )
      })}
      <p className="hint">いまの場所は{roomById(api.state.roomId).name}。フォーカス中は{getCharacter(focus)?.name}。</p>
    </div>
  )
}

function Outfits({ focus }: { focus: CharacterDef }) {
  const api = useGame()
  const member = api.state.members[focus.id]
  return (
    <div className="stack">
      <p className="hint">{focus.name}の衣装。ガチャで増えます。着替えても他のメンバーの進捗は別です。</p>
      <div className="card-grid">
        {outfits.map((outfit) => {
          const owned = member.ownedOutfits.includes(outfit.id)
          const equipped = member.outfitId === outfit.id
          return (
            <article key={outfit.id} className={`collect-card rarity-${outfit.rarity} ${owned ? '' : 'locked'}`}>
              <div className="mini-stage">
                {owned ? <Portrait character={focus} outfitId={outfit.id} still /> : <span className="mystery">?</span>}
              </div>
              <p className="kicker">{outfit.rarity}</p>
              <b>{owned ? outfit.name : '???'}</b>
              <span>{owned ? outfit.blurb : '未入手'}</span>
              {owned ? (
                <button className="btn" disabled={equipped} onClick={() => api.equip(focus.id, outfit.id)}>{equipped ? '装備中' : '装備する'}</button>
              ) : null}
            </article>
          )
        })}
      </div>
    </div>
  )
}

function Cards() {
  const api = useGame()
  const owned = api.state.bromides.length
  return (
    <div className="stack">
      <p className="hint">ブロマイド {owned}/{bromideCards.length}</p>
      <div className="card-grid">
        {bromideCards.map((card) => {
          const has = api.state.bromides.includes(card.id)
          const member = getCharacter(card.memberId)
          return (
            <article key={card.id} className={`collect-card frame-${card.frame} rarity-${card.rarity} ${has ? '' : 'locked'}`}>
              {has && member ? <img src={member.closeup} alt="" /> : <span className="mystery">?</span>}
              <p className="kicker">{card.rarity} / {member?.name}</p>
              <b>{has ? card.name : '???'}</b>
              <span>{has ? card.blurb : '未入手'}</span>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function VoiceList({ focus, onFocus }: { focus: CharacterDef, onFocus: (id: string) => void }) {
  const api = useGame()
  const clock = useJstClock(30000)
  const [group, setGroup] = useState(VOICE_GROUPS[0].id)
  const [playing, setPlaying] = useState<string | null>(null)
  const member = api.state.members[focus.id]
  const selected = VOICE_GROUPS.find((item) => item.id === group) ?? VOICE_GROUPS[0]
  const lines = focus.lines.filter((line) => selected.categories.includes(line.category))
  return (
    <div className="stack" data-testid="voice-list">
      <p className="hint">好感度が上がると、高い段階のセリフが解放されます。声の高さは設定の音量と、メンバーごとのピッチで分かれます。</p>
      <div className="chips">
        {characters.map((character) => (
          <button key={character.id} className={focus.id === character.id ? 'on' : ''} onClick={() => onFocus(character.id)}>{character.name}</button>
        ))}
      </div>
      <p className="stat-line">好感度 {member.affection} / 次の解放 {member.affection >= 75 ? 'すべて解放' : member.affection >= 40 ? '75' : '40'}　声: {focus.voice.label}</p>
      <div className="chips">
        {VOICE_GROUPS.map((item) => (
          <button key={item.id} className={group === item.id ? 'on' : ''} onClick={() => setGroup(item.id)}>{item.label}</button>
        ))}
      </div>
      <ul className="list">
        {lines.map((line) => (
          <VoiceRow
            key={line.id}
            line={line}
            affection={member.affection}
            level={member.level}
            playing={playing === line.id}
            onPlay={() => {
              const lock = lineLocked(line, member.affection, member.level)
              if (lock) return
              const text = fillLine(line.text, {
                event: '次の予定',
                room: roomById(api.state.roomId).name,
                item: '贈り物',
                song: '黒薔薇のレクイエム',
                amount: '0',
              })
              setPlaying(line.id)
              api.preview(focus.id, text)
              window.setTimeout(() => setPlaying((current) => current === line.id ? null : current), Math.min(9000, 1800 + text.length * 80))
            }}
          />
        ))}
      </ul>
      <p className="hint">いまの時間帯は{PART_LABEL[clock.part]}。時間帯のセリフは、その時間に話しかけると出ます。</p>
    </div>
  )
}

function VoiceRow({
  line,
  affection,
  level,
  playing,
  onPlay,
}: {
  line: DialogueLine
  affection: number
  level: number
  playing: boolean
  onPlay: () => void
}) {
  const lock = lineLocked(line, affection, level)
  const parts = line.parts?.map((part) => PART_LABEL[part]).join('・')
  return (
    <li className={lock ? 'locked' : ''}>
      <button className="row-btn" disabled={Boolean(lock)} onClick={onPlay}>
        <span className="kicker">{TIER_LABEL[line.tier]}{parts ? ` / ${parts}` : ''}{playing ? '  再生中' : ''}</span>
        <b>{lock ? lock : line.text}</b>
      </button>
    </li>
  )
}
