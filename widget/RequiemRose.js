// Requiem Rose — ROOM LOG widget for Scriptable  v6
// ウィジェットをタップ → そのままゲームが開く。
// 「🌹 推しの名前」の所をタップ（中サイズ）か、Scriptable でこのスクリプトを実行 → 推し・街を選ぶメニュー。
// Parameter（任意）に「ミルラ,東京」と書くと、そのウィジェットだけ固定にできる。
// ゲームから scriptable:///run/RequiemRose?oshi=myrrha&city=東京 で開いても反映される。

const BASE = "https://rastawine3-arch.github.io/requiem-rose/portraits/"
const MEMBERS = {
  "レイラ": "leila", "シオン": "shion", "ルシエル": "luciel", "ミルラ": "myrrha", "ジン": "jin",
}
const CITIES = {
  "東京": [35.6762, 139.6503], "大阪": [34.6937, 135.5023], "名古屋": [35.1815, 136.9066],
  "札幌": [43.0618, 141.3545], "福岡": [33.5902, 130.4017], "京都": [35.0116, 135.7681],
  "横浜": [35.4437, 139.638], "仙台": [38.2682, 140.8694], "広島": [34.3853, 132.4553],
  "那覇": [26.2124, 127.6809],
}
const GOLD = new Color("#d8b45a")
const CREAM = new Color("#f5ead6")
const MUTED = new Color("#b9a99a")
const ROSE = new Color("#c8243c")

// ---- 設定を読む（Parameter → 保存した選択 → ミルラ の順） ----
const ORDER = ["レイラ", "シオン", "ルシエル", "ミルラ", "ジン"]
const ID_TO_NAME = Object.fromEntries(Object.entries(MEMBERS).map(([k, v]) => [v, k]))
const store = FileManager.local()
const SAVE = store.joinPath(store.documentsDirectory(), "requiem-rose-settings.json")
function loadSaved() {
  try { return store.fileExists(SAVE) ? JSON.parse(store.readString(SAVE)) : {} } catch (e) { return {} }
}
function save(s) { store.writeString(SAVE, JSON.stringify(s)) }
function toName(v) { return MEMBERS[v] ? v : (ID_TO_NAME[v] || null) }

let saved = loadSaved()
// ゲームなどから URL で渡されたら保存する
const q = args.queryParameters || {}
if (q.oshi && toName(q.oshi)) saved.oshi = toName(q.oshi)
if (q.city && CITIES[q.city]) saved.city = q.city
if (q.oshi || q.city) save(saved)

const param = (args.widgetParameter || "").split(/[,、，]/).map(s => s.trim())
let oshiName = toName(param[0]) || saved.oshi || "ミルラ"
let cityName = CITIES[param[1]] ? param[1] : (saved.city || "東京")
let oshiId = MEMBERS[oshiName]

// ---- 時間 ----
const now = new Date()
const WEEK = ["日", "月", "火", "水", "木", "金", "土"]
const WEEK_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
function dayPart(h) {
  if (h >= 5 && h < 10) return "☀︎ 朝"
  if (h >= 10 && h < 16) return "☀︎ 昼"
  if (h >= 16 && h < 19) return "☾ 夕方"
  if (h >= 19 && h < 23) return "☾ 夜"
  return "☾ 深夜"
}
const part = dayPart(now.getHours())
const md = `${now.getMonth() + 1}/${now.getDate()}`

// ---- キャッシュつき取得 ----
const fm = FileManager.local()
const dir = fm.joinPath(fm.cacheDirectory(), "requiem-rose")
if (!fm.fileExists(dir)) fm.createDirectory(dir)

// 顔画像：ネット → だめなら再挑戦 → 保存しておいたコピー の順。
// アプリで実行した時に5人分を「書類」フォルダに保存しておくから、ウィジェットはそれも使える。
const docs = FileManager.local()
const imgDir = docs.joinPath(docs.documentsDirectory(), "requiem-rose-portraits")
if (!docs.fileExists(imgDir)) docs.createDirectory(imgDir)
let imageError = ""
async function fetchImage(id) {
  const r = new Request(`${BASE}${id}-close.png?v=6`)
  r.timeoutInterval = 10
  return await r.loadImage()
}
async function getImage(id) {
  const keep = docs.joinPath(imgDir, `${id}-close.png`)
  const cache = fm.joinPath(dir, `${id}-close.png`)
  for (let tryNo = 0; tryNo < 2; tryNo++) {
    try {
      const img = await fetchImage(id)
      try { docs.writeImage(keep, img) } catch (e) {}
      try { fm.writeImage(cache, img) } catch (e) {}
      return img
    } catch (e) {
      imageError = String(e).slice(0, 60)
    }
  }
  if (docs.fileExists(keep)) return docs.readImage(keep)
  if (fm.fileExists(cache)) return fm.readImage(cache)
  return null
}
async function preloadAll() {
  for (const id of Object.values(MEMBERS)) {
    try { docs.writeImage(docs.joinPath(imgDir, `${id}-close.png`), await fetchImage(id)) } catch (e) {}
  }
}

function label(code) {
  if (code === 0) return "快晴"
  if (code === 1) return "晴れ"
  if (code === 2) return "薄曇"
  if (code === 3) return "くもり"
  if (code === 45 || code === 48) return "霧"
  if (code >= 51 && code <= 57) return "霧雨"
  if (code >= 61 && code <= 67) return "雨"
  if (code >= 71 && code <= 77) return "雪"
  if (code >= 80 && code <= 82) return "にわか雨"
  if (code >= 85 && code <= 86) return "にわか雪"
  if (code >= 95) return "雷"
  return "くもり"
}

async function getWeather(name) {
  const [lat, lon] = CITIES[name]
  const path = fm.joinPath(dir, `weather-${name}.json`)
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FTokyo&forecast_days=1`
    const d = await new Request(url).loadJSON()
    const w = {
      label: label(d.current.weather_code),
      temp: Math.round(d.current.temperature_2m),
      max: Math.round(d.daily.temperature_2m_max[0]),
      min: Math.round(d.daily.temperature_2m_min[0]),
    }
    fm.writeString(path, JSON.stringify(w))
    return w
  } catch (e) {
    return fm.fileExists(path) ? JSON.parse(fm.readString(path)) : null
  }
}

// ---- アプリで開いた時（ウィジェットをタップした時）は選択メニュー ----
async function menu() {
  const a = new Alert()
  a.title = "🌹 ROOM LOG"
  a.message = `いまの推し：${oshiName}　街：${cityName}`
  a.addAction("▶︎ 次のメンバーにする")
  for (const n of ORDER) a.addAction(n === oshiName ? `★ ${n}` : n)
  a.addAction("🏙 街を変える")
  a.addAction("🎮 ゲームを開く")
  a.addCancelAction("閉じる")
  const i = await a.presentSheet()
  if (i === -1) return false
  if (i === 0) {
    oshiName = ORDER[(ORDER.indexOf(oshiName) + 1) % ORDER.length]
  } else if (i <= ORDER.length) {
    oshiName = ORDER[i - 1]
  } else if (i === ORDER.length + 1) {
    const c = new Alert()
    c.title = "街を選ぶ"
    const names = Object.keys(CITIES)
    for (const n of names) c.addAction(n === cityName ? `★ ${n}` : n)
    c.addCancelAction("やめる")
    const j = await c.presentSheet()
    if (j === -1) return false
    cityName = names[j]
  } else {
    Safari.open("https://rastawine3-arch.github.io/requiem-rose/")
    return false
  }
  saved.oshi = oshiName
  saved.city = cityName
  save(saved)
  oshiId = MEMBERS[oshiName]
  return true
}

// ゲームの「ウィジェットに送る」から来た時：保存して、ひとこと出して、ゲームに戻る
if (config.runsInApp && (q.oshi || q.city)) {
  const ok = new Alert()
  ok.title = "🌹 ウィジェットに送ったで"
  ok.message = `推し：${oshiName}　街：${cityName}\nホーム画面のウィジェットは数分〜15分くらいで切り替わるで。`
  ok.addAction("ゲームに戻る")
  await ok.presentAlert()
  Safari.open("https://rastawine3-arch.github.io/requiem-rose/")
  Script.complete()
  return
}

// ホーム画面のウィジェットをタップして起動した時は、メニューを出さずにすぐゲームへ
// （ウィジェットの表示がまだ古くても、これでゲームが開く）
if (config.runsFromHomeScreen && !q.menu) {
  Safari.open("https://rastawine3-arch.github.io/requiem-rose/")
  Script.complete()
  return
}

if (!config.runsInWidget && !config.runsInAccessoryWidget) {
  await preloadAll()
  const changed = await menu()
  if (!changed) { Script.complete(); return }
}

const family = config.widgetFamily || "medium"
const isLock = family.startsWith("accessory")
const [face, weather] = await Promise.all([isLock ? null : getImage(oshiId), getWeather(cityName)])
const wLine = weather ? `${cityName} ${weather.label} ${weather.temp}°C ${weather.max}°/${weather.min}°` : `${cityName} 天気を取得できへんかった`
const wShort = weather ? `${cityName} ${weather.label} ${weather.temp}°` : cityName

// ---- ウィジェットを作る ----
const w = new ListWidget()
const nextMidnight = new Date(); nextMidnight.setHours(24, 0, 5, 0)
// 顔が取れへんかった時は早めに（1分後）描き直しを頼む
const waitMs = (!isLock && !face) ? 60 * 1000 : 15 * 60 * 1000
w.refreshAfterDate = new Date(Math.min(Date.now() + waitMs, nextMidnight.getTime()))
// ウィジェットのどこをタップしてもゲームが開く（「When Interacting」の設定より優先される）
const GAME_URL = "https://rastawine3-arch.github.io/requiem-rose/"
const MENU_URL = "scriptable:///run/" + encodeURIComponent(Script.name()) + "?menu=1"
w.url = GAME_URL

// 生きてる時計：今日の0時からの経過時間をタイマー表示すると、ずっと今の時刻になる
// （applyTimeStyle は描いた瞬間の時刻で止まるから、更新までズレてた）
function liveTime(stack, size, color) {
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  const t = stack.addDate(midnight)
  t.applyTimerStyle()
  t.font = Font.semiboldSystemFont(size)
  t.textColor = color
  return t
}

if (family === "accessoryInline") {
  // ロック画面・時計の上の1行
  w.addText(`🌹 ${oshiName} ${md}(${WEEK[now.getDay()]}) ${wShort}`)
} else if (family === "accessoryRectangular") {
  // ロック画面の横長（白黒表示になる）
  w.addAccessoryWidgetBackground = true
  const head = w.addText(`🌹 ROOM LOG · ${oshiName}`)
  head.font = Font.boldSystemFont(12)
  const row = w.addStack()
  row.centerAlignContent()
  const d = row.addText(`${md}(${WEEK[now.getDay()]}) `)
  d.font = Font.boldSystemFont(15)
  liveTime(row, 15, Color.white())
  const p = w.addText(`${part.replace(/^[☀︎☾]\s*/, "")} · ${wShort}`)
  p.font = Font.systemFont(12)
  p.minimumScaleFactor = 0.7
} else if (family === "accessoryCircular") {
  w.addAccessoryWidgetBackground = true
  const a = w.addText(md)
  a.font = Font.boldSystemFont(14)
  a.centerAlignText()
  const b = w.addText(weather ? `${weather.temp}°` : "🌹")
  b.font = Font.systemFont(12)
  b.centerAlignText()
} else {
  // ホーム画面（横長 = 中サイズ推奨）
  const g = new LinearGradient()
  g.colors = [new Color("#0b0709"), new Color("#2a0a14"), new Color("#4a0e1e")]
  g.locations = [0, 0.6, 1]
  g.startPoint = new Point(0, 0)
  g.endPoint = new Point(1, 1)
  w.backgroundGradient = g
  w.setPadding(12, 14, 12, 10)

  const main = w.addStack()
  main.layoutHorizontally()

  const left = main.addStack()
  left.layoutVertically()

  const brand = left.addText("✦ ROOM LOG ─────")
  brand.font = Font.boldSystemFont(11)
  brand.textColor = GOLD
  left.addSpacer(2)

  const dateRow = left.addStack()
  dateRow.centerAlignContent()
  const big = dateRow.addText(md)
  big.font = new Font("Didot-Bold", family === "small" ? 30 : 40)
  big.textColor = CREAM
  dateRow.addSpacer(6)
  const wk = dateRow.addStack()
  wk.layoutVertically()
  const e1 = wk.addText(WEEK_EN[now.getDay()])
  e1.font = Font.mediumSystemFont(11); e1.textColor = MUTED
  const e2 = wk.addText(String(now.getFullYear()))
  e2.font = Font.mediumSystemFont(11); e2.textColor = MUTED

  const timeRow = left.addStack()
  timeRow.centerAlignContent()
  liveTime(timeRow, 18, CREAM)
  timeRow.addSpacer(6)
  const pt = timeRow.addText(part)
  pt.font = Font.mediumSystemFont(12)
  pt.textColor = new Color("#e7a0b0")

  left.addSpacer(4)
  const wt = left.addText(wLine)
  wt.font = Font.systemFont(12)
  wt.textColor = MUTED
  wt.minimumScaleFactor = 0.7
  wt.lineLimit = 1

  left.addSpacer(2)
  // 名前の所だけはタップで推し・街のメニューを開く
  const roseRow = left.addStack()
  roseRow.url = MENU_URL
  const rose = roseRow.addText(`🌹 ${oshiName}  ⚙︎`)
  rose.font = Font.mediumSystemFont(11)
  rose.textColor = ROSE

  if (family !== "small") {
    main.addSpacer()
    if (face) {
      const img = main.addImage(face)
      img.imageSize = new Size(112, 134)
      img.cornerRadius = 12
      img.borderColor = GOLD
      img.borderWidth = 1
    } else {
      // 顔が読めへん時は空白にせず、目印の枠と理由を出す
      const ph = main.addStack()
      ph.size = new Size(112, 134)
      ph.layoutVertically()
      ph.centerAlignContent()
      ph.cornerRadius = 12
      ph.borderColor = GOLD
      ph.borderWidth = 1
      ph.backgroundColor = new Color("#1a0a10")
      ph.addSpacer()
      const r1 = ph.addText("🌹")
      r1.font = Font.systemFont(28); r1.centerAlignText()
      const r2 = ph.addText(oshiName)
      r2.font = Font.boldSystemFont(13); r2.textColor = CREAM; r2.centerAlignText()
      const r3 = ph.addText("画像よみこみ中")
      r3.font = Font.systemFont(10); r3.textColor = MUTED; r3.centerAlignText()
      if (imageError) {
        const r4 = ph.addText(imageError)
        r4.font = Font.systemFont(7); r4.textColor = MUTED; r4.lineLimit = 3; r4.minimumScaleFactor = 0.6
      }
      ph.addSpacer()
    }
  }
}

if (config.runsInWidget || config.runsInAccessoryWidget) {
  Script.setWidget(w)
} else {
  await w.presentMedium()
}
Script.complete()
