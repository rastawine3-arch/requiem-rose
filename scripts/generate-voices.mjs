/**
 * Synthesize fixed Requiem Rose lines with a local VOICEVOX engine.
 *
 *   node scripts/generate-voices.mjs            # requires engine at $VOICEVOX_URL (default :50021)
 *   node scripts/generate-voices.mjs --list     # print the line list and exit
 *
 * Voices (non-commercial personal use is allowed with the credit in settings):
 *   レイラ   四国めたん / ノーマル   speed 0.92  pitch -0.04  intonation 1.12   VOICEVOX:四国めたん
 *   ミルラ   ずんだもん / あまあま   speed 1.14  pitch  0.07  intonation 1.45   VOICEVOX:ずんだもん
 *   シオン   青山龍星 / ノーマル     speed 0.90  pitch -0.03  intonation 0.95   VOICEVOX:青山龍星
 *   ルシエル 白上虎太郎 / ふつう     speed 0.98  pitch  0.03  intonation 1.25   VOICEVOX:白上虎太郎
 *   ジン     玄野武宏 / ノーマル     speed 0.94  pitch -0.06  intonation 0.88   VOICEVOX:玄野武宏
 *
 * Lines that still contain a player-typed name (schedule titles) are not rendered.
 * Those fall back to the browser speech engine at runtime.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const engine = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021'
const listOnly = process.argv.includes('--list')

const CAST = {
  leila: {
    credit: 'VOICEVOX:四国めたん',
    speakerName: '四国めたん',
    style: 'ノーマル',
    speedScale: 0.92,
    pitchScale: -0.04,
    intonationScale: 1.12,
  },
  myrrha: {
    credit: 'VOICEVOX:ずんだもん',
    speakerName: 'ずんだもん',
    style: 'あまあま',
    speedScale: 1.14,
    pitchScale: 0.07,
    intonationScale: 1.45,
  },
  shion: {
    credit: 'VOICEVOX:青山龍星',
    speakerName: '青山龍星',
    style: 'ノーマル',
    speedScale: 0.9,
    pitchScale: -0.03,
    intonationScale: 0.95,
  },
  luciel: {
    credit: 'VOICEVOX:白上虎太郎',
    speakerName: '白上虎太郎',
    style: 'ふつう',
    speedScale: 0.98,
    pitchScale: 0.03,
    intonationScale: 1.25,
  },
  jin: {
    credit: 'VOICEVOX:玄野武宏',
    speakerName: '玄野武宏',
    style: 'ノーマル',
    speedScale: 0.94,
    pitchScale: -0.06,
    intonationScale: 0.88,
  },
}

function sliceExport(source, name) {
  const marker = `export const ${name}`
  const start = source.indexOf(marker)
  if (start < 0) throw new Error(`missing ${name}`)
  const bracket = source.indexOf('= [', start)
  if (bracket < 0) throw new Error(`missing array ${name}`)
  let depth = 0
  for (let i = bracket; i < source.length; i += 1) {
    if (source[i] === '[') depth += 1
    else if (source[i] === ']') {
      depth -= 1
      if (depth === 0) return source.slice(bracket, i + 1)
    }
  }
  throw new Error(`unclosed ${name}`)
}

function field(block, name) {
  return [...block.matchAll(new RegExp(`${name}: '([^']*)'`, 'g'))].map((match) => match[1])
}

function loadCatalogs() {
  const source = readFileSync(resolve(root, 'src/data/content.ts'), 'utf8')
  const outfits = sliceExport(source, 'outfits')
  const outfitNames = []
  for (const chunk of outfits.split('\n  {').slice(1)) {
    const name = chunk.match(/name: '([^']*)'/)?.[1]
    const weight = Number(chunk.match(/weight: (\d+)/)?.[1] ?? '0')
    if (name && weight > 0) outfitNames.push(name)
  }
  return {
    rooms: field(sliceExport(source, 'rooms'), 'name'),
    songs: field(sliceExport(source, 'setlist'), 'title'),
    gifts: field(sliceExport(source, 'gifts'), 'name'),
    bromides: field(sliceExport(source, 'bromideCards'), 'name'),
    outfits: outfitNames,
  }
}

function loadLines() {
  const source = readFileSync(resolve(root, 'src/data/characters.ts'), 'utf8')
  const lines = []
  for (const match of source.matchAll(/pack\('(\w+)', \[([\s\S]*?)\]\)/g)) {
    const charId = match[1]
    for (const chunk of match[2].split('\n  {').slice(1)) {
      const text = chunk.match(/text: '([^']*)'/)?.[1]
      if (!text) continue
      lines.push({
        charId,
        text,
        category: chunk.match(/category: '([^']*)'/)?.[1] ?? '',
        tag: chunk.match(/tag: '([^']*)'/)?.[1] ?? '',
      })
    }
  }
  for (const match of source.matchAll(/id: '(\w+)',[\s\S]*?voiceSample: '([^']*)'/g)) {
    lines.push({ charId: match[1], text: match[2], category: 'sample', tag: '' })
  }
  return lines
}

function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? '')
}

function variants(line, catalogs) {
  const keys = [...line.text.matchAll(/\{(\w+)\}/g)].map((match) => match[1])
  if (!keys.length) return [line.text]
  const options = {}
  for (const key of keys) {
    if (key === 'room') options.room = catalogs.rooms
    else if (key === 'song') options.song = catalogs.songs
    else if (key === 'event') options.event = ['次の予定']
    else if (key === 'amount') return []
    else if (key === 'item') {
      const extra = ['贈り物']
      if (line.category === 'gift') options.item = [...catalogs.gifts, ...extra]
      else if (line.tag === 'outfit') options.item = [...catalogs.outfits, ...extra]
      else if (line.tag === 'bromide') options.item = [...catalogs.bromides, ...extra]
      else return []
    } else return []
  }
  let texts = [line.text]
  for (const key of keys) {
    const next = []
    for (const text of texts) {
      for (const value of options[key]) next.push(fill(text, { [key]: value }))
    }
    texts = next
  }
  return texts
}

function jobs() {
  const catalogs = loadCatalogs()
  const seen = new Set()
  const list = []
  for (const line of loadLines()) {
    for (const text of variants(line, catalogs)) {
      const key = `${line.charId}\n${text}`
      if (seen.has(key)) continue
      seen.add(key)
      const hash = createHash('sha256').update(key).digest('hex').slice(0, 16)
      list.push({
        charId: line.charId,
        text,
        hash,
        file: `voices/${line.charId}/${hash}.m4a`,
      })
    }
  }
  return list
}

async function speakerMap() {
  const response = await fetch(`${engine}/speakers`)
  if (!response.ok) throw new Error(`speakers ${response.status}`)
  const speakers = await response.json()
  const map = new Map()
  for (const speaker of speakers) {
    for (const style of speaker.styles) {
      map.set(`${speaker.name}/${style.name}`, style.id)
    }
  }
  return map
}

async function synthesize(text, speakerId, cast, wavPath) {
  const queryUrl = new URL(`${engine}/audio_query`)
  queryUrl.searchParams.set('text', text)
  queryUrl.searchParams.set('speaker', String(speakerId))
  const queried = await fetch(queryUrl, { method: 'POST' })
  if (!queried.ok) throw new Error(`audio_query ${queried.status} ${text.slice(0, 24)}`)
  const query = await queried.json()
  query.speedScale = cast.speedScale
  query.pitchScale = cast.pitchScale
  query.intonationScale = cast.intonationScale
  const synthUrl = new URL(`${engine}/synthesis`)
  synthUrl.searchParams.set('speaker', String(speakerId))
  synthUrl.searchParams.set('enable_interrogative_upspeak', 'true')
  const wav = await fetch(synthUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(query),
  })
  if (!wav.ok) throw new Error(`synthesis ${wav.status} ${text.slice(0, 24)}`)
  writeFileSync(wavPath, Buffer.from(await wav.arrayBuffer()))
}

function encode(wavPath, m4aPath) {
  const result = spawnSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', wavPath,
    '-vn', '-ac', '1',
    '-c:a', 'aac', '-b:a', '48k',
    '-movflags', '+faststart',
    m4aPath,
  ], { stdio: 'inherit' })
  if (result.status !== 0) throw new Error(`ffmpeg failed for ${m4aPath}`)
}

async function runPool(items, limit, worker) {
  let cursor = 0
  async function next() {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      await worker(items[index], index)
    }
  }
  await Promise.all(Array.from({ length: limit }, () => next()))
}

const planned = jobs()
if (listOnly) {
  const byChar = {}
  for (const job of planned) byChar[job.charId] = (byChar[job.charId] ?? 0) + 1
  console.log(JSON.stringify({ total: planned.length, byChar, skippedDynamic: 'schedule {event} and unknown placeholders' }, null, 2))
  process.exit(0)
}

const speakers = await speakerMap()
const ids = {}
for (const [charId, cast] of Object.entries(CAST)) {
  const id = speakers.get(`${cast.speakerName}/${cast.style}`)
  if (id === undefined) {
    throw new Error(`missing speaker ${cast.speakerName}/${cast.style}. have ${[...speakers.keys()].join(', ')}`)
  }
  ids[charId] = id
}

let done = 0
await runPool(planned, 2, async (job) => {
  const m4aPath = resolve(root, 'public', job.file)
  mkdirSync(dirname(m4aPath), { recursive: true })
  let fresh = false
  try {
    if (statSync(m4aPath).size < 400) fresh = true
  } catch {
    fresh = true
  }
  if (fresh) {
    const wavPath = `${m4aPath}.wav`
    await synthesize(job.text, ids[job.charId], CAST[job.charId], wavPath)
    encode(wavPath, m4aPath)
    spawnSync('rm', ['-f', wavPath])
  }
  done += 1
  if (done % 20 === 0 || done === planned.length) console.log(`${done}/${planned.length}`)
})

const manifest = { credits: Object.values(CAST).map((cast) => cast.credit), lines: {} }
let bytes = 0
for (const job of planned) {
  manifest.lines[job.charId] ??= {}
  manifest.lines[job.charId][job.text] = job.file
  bytes += statSync(resolve(root, 'public', job.file)).size
}
writeFileSync(resolve(root, 'src/data/voice-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(JSON.stringify({
  files: planned.length,
  megabytes: Math.round(bytes / 1024 / 1024 * 10) / 10,
  bytes,
}, null, 2))
