export interface City {
  name: string
  lat: number
  lon: number
}

export const CITIES: City[] = [
  { name: '東京', lat: 35.6762, lon: 139.6503 },
  { name: '大阪', lat: 34.6937, lon: 135.5023 },
  { name: '名古屋', lat: 35.1815, lon: 136.9066 },
  { name: '札幌', lat: 43.0618, lon: 141.3545 },
  { name: '福岡', lat: 33.5902, lon: 130.4017 },
  { name: '京都', lat: 35.0116, lon: 135.7681 },
  { name: '横浜', lat: 35.4437, lon: 139.638 },
  { name: '仙台', lat: 38.2682, lon: 140.8694 },
  { name: '広島', lat: 34.3853, lon: 132.4553 },
  { name: '那覇', lat: 26.2124, lon: 127.6809 },
]

export const EXPENSE_CATEGORIES = ['食費', '交通', '趣味', 'ライブ', 'その他'] as const
export const MOODS = ['うれしい', 'ふつう', 'つかれた', 'さみしい', '熱い'] as const
export const GACHA_COST = 30

export interface Room {
  id: string
  name: string
  blurb: string
}

export const rooms: Room[] = [
  { id: 'cathedral', name: '大聖堂ステージ', blurb: '薔薇と蝋燭に照らされた、バンドの主舞台。' },
  { id: 'greenroom', name: '楽屋', blurb: '衣装と楽器が並ぶ、舞台裏の狭い部屋。' },
  { id: 'garden', name: '薔薇の庭園', blurb: '夜の庭。黒い薔薇だけが月に浮かぶ。' },
  { id: 'livehouse', name: '地下ライブハウス', blurb: '低い天井と紫の灯。鼓膜が先に喜ぶ。' },
  { id: 'rooftop', name: '屋上', blurb: '街の灯を見下ろす、風の強い屋上。' },
]

export function roomById(id: string): Room {
  return rooms.find((room) => room.id === id) ?? rooms[0]
}

export interface Song {
  id: string
  title: string
}

export const setlist: Song[] = [
  { id: 'requiem', title: '黒薔薇のレクイエム' },
  { id: 'knife', title: '月光のナイフ' },
  { id: 'prayer', title: '金の祈り' },
  { id: 'beat', title: 'むらさきハートビート' },
  { id: 'thorn', title: '棘と鼓動' },
]

export function songForDate(key: string): Song {
  let hash = 0
  for (const char of key) hash = (hash * 33 + char.charCodeAt(0)) >>> 0
  return setlist[hash % setlist.length]
}

export const seasonEvent = {
  title: '冬の薔薇夜祭',
  subtitle: 'ログインボーナス開催中！',
  body: '冬のあいだ、大聖堂では薔薇の夜祭が開かれている。毎日部屋を開くとジェムと経験が贈られ、3日ごとにチケットが1枚加わる。',
}

export interface NewsItem {
  id: string
  title: string
  date: string
  body: string
}

export const news: NewsItem[] = [
  {
    id: 'n-festival',
    title: '冬の薔薇夜祭が開幕',
    date: '12/01',
    body: 'ログインするたび、聖堂から贈り物が届く。ジェムは毎日、チケットは三日に一度。夜更かしの前に、一度はこの部屋を開くこと。',
  },
  {
    id: 'n-song',
    title: '新曲「黒薔薇のレクイエム」',
    date: '12/08',
    body: '冬の本命。レイラの低い歌とルシエルの白金のギターが、同じ薔薇を別の角度からなぞる。最前で聴くと、十字架の揺れまで拍に見える。',
  },
  {
    id: 'n-bass',
    title: 'ミルラ、新調のベースを公開',
    date: '12/10',
    body: '紫の棺型ベース。笑う顔のまま最低音を鳴らすのは反則だと、ジンが楽屋で言った。本人は「かわいいでしょ」としか答えていない。',
  },
  {
    id: 'n-live',
    title: '聖堂ライブ、追加公演が決定',
    date: '12/12',
    body: '地下ライブハウスでの追加が決まった。天井は低く、最前は狭い。耳栓より、覚悟を持ってくること。',
  },
  {
    id: 'n-shion',
    title: 'シオンの調整ノート',
    date: '12/13',
    body: '表紙には「触るな」。中には弦のゲージと、誰かの好きな音程が小さく書いてある。誰のかは、本人に聞いても教えてくれない。',
  },
  {
    id: 'n-jin',
    title: 'ジンからの注意書き',
    date: '12/14',
    body: '夜更かしはほどほどに。飯は抜くな。水を置け。ライブの日に倒れるな。以上。ドラムの上に貼ってある。',
  },
]

export interface Gift {
  id: string
  name: string
  cost: number
  affection: number
  exp: number
  blurb: string
}

export const gifts: Gift[] = [
  { id: 'rose', name: '一輪の黒薔薇', cost: 8, affection: 6, exp: 4, blurb: '花言葉は、静かな誓い。' },
  { id: 'candle', name: '聖堂のキャンドル', cost: 6, affection: 4, exp: 3, blurb: '長く燃える、赤い蝋燭。' },
  { id: 'strings', name: '新しい弦', cost: 12, affection: 8, exp: 6, blurb: '今夜の音を、少しだけ新しくする。' },
  { id: 'cocoa', name: 'ホットココア', cost: 5, affection: 5, exp: 3, blurb: '冷えた夜に、両手で包む。' },
]

export type Rarity = 'N' | 'R' | 'SR'
export type Overlay = 'none' | 'rose' | 'veil' | 'crown' | 'chain'
export type Frame = 'gold' | 'crimson' | 'violet' | 'silver'

export interface Outfit {
  id: string
  name: string
  rarity: Rarity
  weight: number
  blurb: string
  filter: string
  overlay: Overlay
  glow: string
}

export interface Bromide {
  id: string
  name: string
  rarity: Rarity
  weight: number
  blurb: string
  memberId: string
  frame: Frame
}

export const outfits: Outfit[] = [
  { id: 'standard', name: '標準衣装', rarity: 'N', weight: 0, blurb: 'いつもの舞台衣装。', filter: 'none', overlay: 'none', glow: '#e6c35a' },
  { id: 'moon', name: '月光', rarity: 'R', weight: 16, blurb: '青い月の下でだけ映える色。', filter: 'saturate(0.75) hue-rotate(190deg) brightness(1.08)', overlay: 'none', glow: '#8eb6ff' },
  { id: 'rose', name: '薔薇のヴェール', rarity: 'R', weight: 16, blurb: '胸元に、一輪だけ。', filter: 'saturate(1.25) hue-rotate(-8deg) contrast(1.05)', overlay: 'rose', glow: '#e23b4e' },
  { id: 'gold', name: '黄金の儀式服', rarity: 'SR', weight: 7, blurb: '祭の夜にだけ許される金。', filter: 'saturate(1.15) sepia(0.35) brightness(1.08)', overlay: 'crown', glow: '#e6c35a' },
  { id: 'violet', name: '紫炎', rarity: 'R', weight: 14, blurb: '地下の灯を、身にまとう。', filter: 'saturate(1.25) hue-rotate(42deg) brightness(1.02)', overlay: 'none', glow: '#c084fc' },
  { id: 'chain', name: '荊棘の鎖', rarity: 'SR', weight: 7, blurb: '棘は飾りで、鎖は約束。', filter: 'saturate(0.55) contrast(1.15) brightness(0.96)', overlay: 'chain', glow: '#d5d8e6' },
  { id: 'blood', name: '血潮', rarity: 'SR', weight: 6, blurb: '赤い残響が、消えずに残る。', filter: 'saturate(1.45) hue-rotate(-18deg) contrast(1.08)', overlay: 'veil', glow: '#9b1c32' },
  { id: 'snow', name: '白雪', rarity: 'N', weight: 18, blurb: '冬の聖堂に降った、薄い雪。', filter: 'saturate(0.35) brightness(1.28) contrast(0.95)', overlay: 'veil', glow: '#f4f7ff' },
  { id: 'stage', name: 'ステージライト', rarity: 'N', weight: 16, blurb: '客席から浴びる、一番素直な光。', filter: 'contrast(1.08) saturate(1.12) brightness(1.06)', overlay: 'none', glow: '#e6c35a' },
]

export const bromideCards: Bromide[] = [
  { id: 'br-leila-1', name: '黒薔薇の沈黙', rarity: 'R', weight: 8, blurb: '口を閉じたまま、十字架だけが光っている。', memberId: 'leila', frame: 'crimson' },
  { id: 'br-leila-2', name: '夜更けの視線', rarity: 'SR', weight: 4, blurb: '赤い瞳が、客席のひとつだけを選んでいる。', memberId: 'leila', frame: 'gold' },
  { id: 'br-shion-1', name: '青の残響', rarity: 'R', weight: 8, blurb: 'リフのあと、銀の髪だけが揺れていた。', memberId: 'shion', frame: 'silver' },
  { id: 'br-shion-2', name: '素っ気ないチューニング', rarity: 'SR', weight: 4, blurb: '視線は合わせない。音は外さない。', memberId: 'shion', frame: 'gold' },
  { id: 'br-luciel-1', name: '白金の王子', rarity: 'R', weight: 8, blurb: '微笑みは、舞台の照明より先に届く。', memberId: 'luciel', frame: 'gold' },
  { id: 'br-luciel-2', name: '君に捧ぐ一音', rarity: 'SR', weight: 4, blurb: '白いギターが、名前を呼ばずに君を呼ぶ。', memberId: 'luciel', frame: 'crimson' },
  { id: 'br-myrrha-1', name: 'むらさきの跳躍', rarity: 'R', weight: 8, blurb: 'ツインテールが、拍より先に跳ねる。', memberId: 'myrrha', frame: 'violet' },
  { id: 'br-myrrha-2', name: '笑顔の低音', rarity: 'SR', weight: 4, blurb: '低い音なのに、顔は春みたいだ。', memberId: 'myrrha', frame: 'gold' },
  { id: 'br-jin-1', name: '棘のドラマー', rarity: 'R', weight: 8, blurb: '顔のペイントの下で、目は笑っている。', memberId: 'jin', frame: 'silver' },
  { id: 'br-jin-2', name: '兄貴の拍', rarity: 'SR', weight: 4, blurb: '荒い見た目で、一番まっすぐなカウント。', memberId: 'jin', frame: 'crimson' },
]

export type PoolEntry = ({ kind: 'outfit' } & Outfit) | ({ kind: 'bromide' } & Bromide)

export function gachaPool(): PoolEntry[] {
  return [
    ...outfits.filter((outfit) => outfit.weight > 0).map((outfit) => ({ kind: 'outfit' as const, ...outfit })),
    ...bromideCards.map((card) => ({ kind: 'bromide' as const, ...card })),
  ]
}

export function getOutfit(id: string): Outfit {
  return outfits.find((outfit) => outfit.id === id) ?? outfits[0]
}

export function getBromide(id: string): Bromide | undefined {
  return bromideCards.find((card) => card.id === id)
}

export function getPoolEntry(id: string): PoolEntry | undefined {
  return gachaPool().find((entry) => entry.id === id) ?? (id === 'standard' ? { kind: 'outfit', ...outfits[0] } : undefined)
}

export function rollWeighted(pool: PoolEntry[], random = Math.random): PoolEntry {
  const total = pool.reduce((sum, entry) => sum + entry.weight, 0)
  let cursor = random() * total
  for (const entry of pool) {
    cursor -= entry.weight
    if (cursor <= 0) return entry
  }
  return pool[pool.length - 1]
}
