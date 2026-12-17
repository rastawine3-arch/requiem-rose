export type CardRarity = 'N' | 'R' | 'SR' | 'SSR'

export const CARD_MEMBERS = ['leila', 'shion', 'luciel', 'myrrha', 'jin'] as const

export const CARD_RARITIES: CardRarity[] = ['N', 'R', 'SR', 'SSR']

/** Base rarity weights. They sum to 100. */
export const BASE_RARITY: Record<CardRarity, number> = { N: 60, R: 28, SR: 10, SSR: 2 }

/** When the drawn member is the current oshi, SSR is tripled and N absorbs the difference. */
export const OSHI_RARITY: Record<CardRarity, number> = { N: 56, R: 28, SR: 10, SSR: 6 }

export const OSHI_MEMBER_WEIGHT = 3
export const OTHER_MEMBER_WEIGHT = 1
export const CARD_PULL_COST = 10
export const FREE_PULL_MS = 4 * 60 * 60 * 1000

export interface MemberCard {
  id: string
  memberId: string
  rarity: CardRarity
  name: string
  blurb: string
}

export const memberCards: MemberCard[] = [
  { id: 'leila-n-1', memberId: 'leila', rarity: 'N', name: '黒い祈り', blurb: '灯の前で、声を落とさずに祈る。' },
  { id: 'leila-n-2', memberId: 'leila', rarity: 'N', name: '聖堂の吐息', blurb: 'マイクを持つ前の、短い息。' },
  { id: 'leila-r-1', memberId: 'leila', rarity: 'R', name: '紅のアリア', blurb: '赤い瞳が、一節だけを君に向ける。' },
  { id: 'leila-r-2', memberId: 'leila', rarity: 'R', name: '沈黙の十字架', blurb: '歌わない間も、十字架は光っている。' },
  { id: 'leila-sr-1', memberId: 'leila', rarity: 'SR', name: '夜更けの視線', blurb: '客席のひとつだけを、選び終えている。' },
  { id: 'leila-sr-2', memberId: 'leila', rarity: 'SR', name: '薔薇のレクイエム', blurb: '黒薔薇の上に、声が降る。' },
  { id: 'leila-ssr-1', memberId: 'leila', rarity: 'SSR', name: '黒薔薇の女王', blurb: '聖堂の夜を、一人で支配する。' },
  { id: 'leila-ssr-2', memberId: 'leila', rarity: 'SSR', name: '血のソプラノ', blurb: '高い音が、棘より先に届く。' },

  { id: 'shion-n-1', memberId: 'shion', rarity: 'N', name: '銀の弦', blurb: 'チューニングの音だけが、先に冷たい。' },
  { id: 'shion-n-2', memberId: 'shion', rarity: 'N', name: '素っ気ないE', blurb: '視線は合わせない。音は外さない。' },
  { id: 'shion-r-1', memberId: 'shion', rarity: 'R', name: '青の残響', blurb: 'リフのあと、銀の髪だけが揺れる。' },
  { id: 'shion-r-2', memberId: 'shion', rarity: 'R', name: '夜のリフ', blurb: '短いフレーズが、廊下まで残る。' },
  { id: 'shion-sr-1', memberId: 'shion', rarity: 'SR', name: '氷のフィンガー', blurb: '指は速く、表情は動かない。' },
  { id: 'shion-sr-2', memberId: 'shion', rarity: 'SR', name: '背を向けた旋律', blurb: '背中越しでも、音は君を見ている。' },
  { id: 'shion-ssr-1', memberId: 'shion', rarity: 'SSR', name: '蒼銀の刃', blurb: '一音が、照明を割る。' },
  { id: 'shion-ssr-2', memberId: 'shion', rarity: 'SSR', name: '無言のソロ', blurb: '言葉の代わりに、銀のギターが答える。' },

  { id: 'luciel-n-1', memberId: 'luciel', rarity: 'N', name: '白い微笑み', blurb: '挨拶より先に、笑みが届く。' },
  { id: 'luciel-n-2', memberId: 'luciel', rarity: 'N', name: '先頭のコード', blurb: 'バンドが息を吸う前に、彼が数える。' },
  { id: 'luciel-r-1', memberId: 'luciel', rarity: 'R', name: '白金の王子', blurb: '白いギターが、照明より白い。' },
  { id: 'luciel-r-2', memberId: 'luciel', rarity: 'R', name: '君に捧ぐ一音', blurb: '名前を呼ばずに、君を呼ぶ。' },
  { id: 'luciel-sr-1', memberId: 'luciel', rarity: 'SR', name: '月光のリーダー', blurb: '月の下で、五人の順番を決める。' },
  { id: 'luciel-sr-2', memberId: 'luciel', rarity: 'SR', name: '王冠のアルペジオ', blurb: '軽い音なのに、席が静まる。' },
  { id: 'luciel-ssr-1', memberId: 'luciel', rarity: 'SSR', name: '白薔薇の盟主', blurb: '薔薇の夜祭を、微笑んだまま開く。' },
  { id: 'luciel-ssr-2', memberId: 'luciel', rarity: 'SSR', name: '一音の誓い', blurb: 'その一音は、解散するまで消えない。' },

  { id: 'myrrha-n-1', memberId: 'myrrha', rarity: 'N', name: 'むらさきの跳ね', blurb: 'ツインテールが、拍より先に跳ねる。' },
  { id: 'myrrha-n-2', memberId: 'myrrha', rarity: 'N', name: '笑顔の低音', blurb: '低い音なのに、顔は春みたいだ。' },
  { id: 'myrrha-r-1', memberId: 'myrrha', rarity: 'R', name: '甘い4弦', blurb: '指が弦を離れるたび、笑みが残る。' },
  { id: 'myrrha-r-2', memberId: 'myrrha', rarity: 'R', name: '紫のグルーヴ', blurb: '体が先に、低音を覚えている。' },
  { id: 'myrrha-sr-1', memberId: 'myrrha', rarity: 'SR', name: '紫炎のベース', blurb: '地下の灯と同じ色で、音が燃える。' },
  { id: 'myrrha-sr-2', memberId: 'myrrha', rarity: 'SR', name: '春のベースライン', blurb: '棘の曲なのに、低音だけが暖かい。' },
  { id: 'myrrha-ssr-1', memberId: 'myrrha', rarity: 'SSR', name: 'むらさきハート', blurb: '一番低い音が、一番近い。' },
  { id: 'myrrha-ssr-2', memberId: 'myrrha', rarity: 'SSR', name: '跳ねる女王', blurb: 'ステージの床が、彼女の拍で跳ねる。' },

  { id: 'jin-n-1', memberId: 'jin', rarity: 'N', name: '棘のカウント', blurb: '荒い声で、一番まっすぐ数える。' },
  { id: 'jin-n-2', memberId: 'jin', rarity: 'N', name: '兄貴の拍', blurb: '見た目は棘。拍は優しい。' },
  { id: 'jin-r-1', memberId: 'jin', rarity: 'R', name: '赤いペイント', blurb: '顔の下で、目は笑っている。' },
  { id: 'jin-r-2', memberId: 'jin', rarity: 'R', name: '地下のバスドラ', blurb: '低い天井が、胸まで震える。' },
  { id: 'jin-sr-1', memberId: 'jin', rarity: 'SR', name: '棘のドラマー', blurb: 'スティックが、薔薇の棘に見える。' },
  { id: 'jin-sr-2', memberId: 'jin', rarity: 'SR', name: '熱い8ビート', blurb: '止まらない。止めない。' },
  { id: 'jin-ssr-1', memberId: 'jin', rarity: 'SSR', name: '血潮のリズム', blurb: '最後のサビで、心臓を渡す。' },
  { id: 'jin-ssr-2', memberId: 'jin', rarity: 'SSR', name: '最後の一撃', blurb: '曲の終わりを、彼が決める。' },
]

const cardById = new Map(memberCards.map((card) => [card.id, card]))

export function getMemberCard(id: string): MemberCard | undefined {
  return cardById.get(id)
}

export function cardsFor(memberId: string, rarity: CardRarity): MemberCard[] {
  return memberCards.filter((card) => card.memberId === memberId && card.rarity === rarity)
}

function pickWeighted<T>(items: T[], weights: number[], random: () => number): T {
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  let cursor = random() * total
  for (let index = 0; index < items.length; index += 1) {
    cursor -= weights[index]
    if (cursor <= 0) return items[index]
  }
  return items[items.length - 1]
}

export function rarityTable(forOshi: boolean): Record<CardRarity, number> {
  return forOshi ? OSHI_RARITY : BASE_RARITY
}

export function rollMemberCard(oshiId: string | null, random = Math.random): MemberCard {
  const weights = CARD_MEMBERS.map((id) => id === oshiId ? OSHI_MEMBER_WEIGHT : OTHER_MEMBER_WEIGHT)
  const memberId = pickWeighted([...CARD_MEMBERS], weights, random)
  const table = rarityTable(memberId === oshiId)
  const rarity = pickWeighted(CARD_RARITIES, CARD_RARITIES.map((rarity) => table[rarity]), random)
  const pool = cardsFor(memberId, rarity)
  return pool[Math.floor(random() * pool.length)] ?? pool[0]
}

export function grantCard(cards: Record<string, number>, id: string): { cards: Record<string, number>, duplicate: boolean } {
  const prev = cards[id] ?? 0
  return { cards: { ...cards, [id]: prev + 1 }, duplicate: prev > 0 }
}

export function cardTotals(cards: Record<string, number>): { kinds: number, total: number, duplicates: number } {
  let kinds = 0
  let total = 0
  let duplicates = 0
  for (const count of Object.values(cards)) {
    if (count <= 0) continue
    kinds += 1
    total += count
    duplicates += count - 1
  }
  return { kinds, total, duplicates }
}

export function freePullReady(lastFreeCardAt: number, nowMs: number): boolean {
  return nowMs - lastFreeCardAt >= FREE_PULL_MS
}
