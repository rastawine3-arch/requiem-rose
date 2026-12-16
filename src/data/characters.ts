/**
 * キャラクター定義。
 * 名前、色、立ち絵、ボイス、セリフはすべてこのファイルに置く。
 * 別のキャストに差し替えるときは、配列へ要素を足し、public/portraits に PNG を置く。
 * 育成の数値や画面の文言は、ここを読んでいるだけなので触らなくてよい。
 */
import type { DayPart } from '../lib/time'

export type Tier = 'low' | 'mid' | 'high'
export type LineCategory =
  | 'time' | 'login' | 'levelup' | 'affection'
  | 'wallet' | 'schedule' | 'diary' | 'news'
  | 'gacha' | 'map' | 'live' | 'gift' | 'tap'

export interface DialogueLine {
  id: string
  text: string
  category: LineCategory
  tier: Tier
  parts?: DayPart[]
  tag?: string
  levelMin?: number
}

export interface VoiceProfile {
  id: string
  pitch: number
  rate: number
  gender: 'female' | 'male'
  label: string
}

export interface CharacterDef {
  id: string
  name: string
  nameEn: string
  role: string
  accent: string
  accentSoft: string
  personality: string
  motto: string
  portrait: string
  closeup: string
  voice: VoiceProfile
  voiceSample: string
  lines: DialogueLine[]
}

export const TIER_MIN: Record<Tier, number> = { low: 0, mid: 40, high: 75 }
export const TIER_LABEL: Record<Tier, string> = { low: '低', mid: '中', high: '高' }

export const band = {
  name: 'Requiem Rose',
  nameJa: 'レクイエム・ローズ',
}

function asset(file: string): string {
  return `${import.meta.env.BASE_URL}${file}`
}

type Row = Omit<DialogueLine, 'id'>

function pack(owner: string, rows: Row[]): DialogueLine[] {
  return rows.map((row, index) => ({ ...row, id: `${owner}-${index}` }))
}

const leila = pack('leila', [
  { category: 'time', tier: 'low', parts: ['morning'], text: '朝の光は、まだ薔薇を眠らせている。...あなたはもう起きたのね。' },
  { category: 'time', tier: 'mid', parts: ['morning'], text: 'おはよう。今日のあなたの声、悪くないわ。' },
  { category: 'time', tier: 'low', parts: ['day'], text: '昼の聖堂は静かね。少し、ここにいて。' },
  { category: 'time', tier: 'high', parts: ['day'], text: 'あなたのいる昼は、金色に見える。...気のせいであってほしいのだけれど。' },
  { category: 'time', tier: 'low', parts: ['evening'], text: '夕暮れは、秘密がほどける時間。無理をしないで。' },
  { category: 'time', tier: 'mid', parts: ['evening'], text: '夕方の風が冷たいわ。こちらへいらっしゃい。' },
  { category: 'time', tier: 'low', parts: ['night'], text: '夜更かしはほどほどに。見ているから、といっても、あなたは聞かないでしょうね。' },
  { category: 'time', tier: 'high', parts: ['night'], levelMin: 6, text: 'この時間のあなたが、いちばん近い気がするの。不思議ね。' },
  { category: 'time', tier: 'low', parts: ['late'], text: '深夜よ。薔薇でさえ、いまは目を閉じている。あなたも休んで。' },
  { category: 'time', tier: 'mid', parts: ['late'], text: 'まだ起きているの。...私のせいなら、少し嬉しい。体には悪いけれど。' },
  { category: 'time', tier: 'high', parts: ['late'], levelMin: 5, text: 'こんな時刻に二人きり。詩にしていい？ いや、まず眠りなさい。' },
  { category: 'login', tier: 'low', text: '戻ってきたのね。今日も、ここで待っていたわ。' },
  { category: 'login', tier: 'mid', text: 'ログイン、感謝するわ。あなたの一日が、穏やかでありますように。' },
  { category: 'login', tier: 'high', text: 'あなたが扉を開けた瞬間が、私の朝よ。時刻は関係ないの。' },
  { category: 'levelup', tier: 'low', text: '力が、少し増したわ。あなたのせいね。悪くない。' },
  { category: 'levelup', tier: 'high', text: 'また一段。隣で見ていると、誇らしいの。聞こえなくても、いいわ。' },
  { category: 'affection', tier: 'low', text: 'まだ距離はある。それでも、名前を呼ばれるのは嫌いじゃない。' },
  { category: 'affection', tier: 'mid', text: '好感度、なんて言葉は味気ない。けれど、あなたへの気持ちは確かに増している。' },
  { category: 'affection', tier: 'high', text: 'もう、隠さない。あなたが側にいるだけで、私の歌は満ちるの。' },
  { category: 'wallet', tier: 'low', tag: 'record', text: '家計簿、きちんと残したのね。その几帳面さ、好きよ。' },
  { category: 'wallet', tier: 'low', tag: 'large', text: 'その支出、少し大きくない？ 薔薇は一輪で足りるのよ。' },
  { category: 'wallet', tier: 'high', tag: 'record', text: 'また記したのね。あなたの暮らしを、こうして隣で見られるのが嬉しい。' },
  { category: 'schedule', tier: 'low', text: '予定、見たわ。「{event}」。忘れないように、私が覚えておく。' },
  { category: 'schedule', tier: 'mid', text: '「{event}」ね。その時間まで、私が静かに待っているわ。' },
  { category: 'diary', tier: 'low', text: '日記を書いたのね。読まないわ。...でも、書いたこと自体が嬉しい。' },
  { category: 'diary', tier: 'high', text: '言葉を残したのね。あなたの夜が、少し軽くなるといいのだけれど。' },
  { category: 'gacha', tier: 'low', tag: 'outfit', text: '新しい衣装？ ...着てみせる。あなたが選んだものなら。{item}。' },
  { category: 'gacha', tier: 'low', tag: 'bromide', text: 'ブロマイド。「{item}」。残るのね、この一瞬が。悪くないわ。' },
  { category: 'gacha', tier: 'high', tag: 'outfit', text: 'この衣装、あなたに見せるためだけに着てもいい。{item}。' },
  { category: 'map', tier: 'low', text: '{room}へ。景色が変わっても、私はあなたの側よ。' },
  { category: 'map', tier: 'high', text: '{room}か。どこでも、あなたの呼吸だけは聞き分けられる。' },
  { category: 'live', tier: 'low', text: 'ライブの灯が点いたわ。「{song}」。今夜は、あなただけに歌う。' },
  { category: 'live', tier: 'high', levelMin: 8, text: '開演よ。「{song}」。この一曲の宛先は、もうあなたしかいない。' },
  { category: 'gift', tier: 'low', text: '贈り物...「{item}」。素直に、ありがとう。胸の奥が、少し熱い。' },
  { category: 'gift', tier: 'high', text: '「{item}」をくれるのね。詩より、この方がずっと雄弁だわ。' },
  { category: 'news', tier: 'low', text: 'ニュース、読んだのね。世界のざわめきも、たまには必要よ。' },
  { category: 'tap', tier: 'low', text: '...なに。ぼんやり見ないで、名前を呼びなさい。' },
  { category: 'tap', tier: 'high', text: '呼んだ？ いま、あなたのことだけを考えていた。' },
])

const shion = pack('shion', [
  { category: 'time', tier: 'low', parts: ['morning'], text: 'おはよう。...顔、まだ寝てる。水でも浴びてこい。' },
  { category: 'time', tier: 'mid', parts: ['morning'], text: '早いな。まあ、おはよう。飯は食ったか。' },
  { category: 'time', tier: 'low', parts: ['day'], text: '昼か。練習の邪魔はするなよ。...いてもいいけど。' },
  { category: 'time', tier: 'high', parts: ['day'], text: 'お前がいると、変な音が出ない。それだけだ。' },
  { category: 'time', tier: 'low', parts: ['evening'], text: '夕方だ。冷える。上着、持ってるか。' },
  { category: 'time', tier: 'mid', parts: ['evening'], text: 'この時間のコード、悪くないだろ。お前に聞かせるために弾いたんじゃない。' },
  { category: 'time', tier: 'low', parts: ['night'], text: '夜更かしすんな。明日の音が死ぬ。' },
  { category: 'time', tier: 'high', parts: ['night'], levelMin: 6, text: 'まだいるのか。...帰れとは言ってない。' },
  { category: 'time', tier: 'low', parts: ['late'], text: '深夜だろ。いい加減寝ろ。俺が言うんだから、聞け。' },
  { category: 'time', tier: 'mid', parts: ['late'], text: '起きてるなら、水くらい飲め。心配とかじゃねえ。' },
  { category: 'time', tier: 'high', parts: ['late'], levelMin: 5, text: 'お前が倒れたら、誰が聴くんだよ。寝ろ。' },
  { category: 'login', tier: 'low', text: '来たか。ボーナスは置いといた。礼はいい。' },
  { category: 'login', tier: 'mid', text: '毎日来るなよ。...来ないと、なんか静かで困る。' },
  { category: 'login', tier: 'high', text: 'おう。今日もお前の席、空けてある。' },
  { category: 'levelup', tier: 'low', text: 'レベルが上がった。音が太くなったな。' },
  { category: 'levelup', tier: 'high', text: '強くなったな。お前のおかげ、と言ったら笑うか。' },
  { category: 'affection', tier: 'low', text: 'まだお前のことはよく知らねえ。まあ、悪くはない。' },
  { category: 'affection', tier: 'mid', text: 'お前のこと、少しは信用してる。それ以上は言うな。' },
  { category: 'affection', tier: 'high', text: '...好きだ、でいいか。言葉は下手なままだ。でも本当だ。' },
  { category: 'wallet', tier: 'low', tag: 'record', text: '家計簿つけてんのか。無駄遣い減らせ。弦代は別だ。' },
  { category: 'wallet', tier: 'low', tag: 'large', text: 'その出費、正気か。一度止めとけ。俺が横で見てる。' },
  { category: 'wallet', tier: 'high', tag: 'record', text: 'ちゃんと残してるな。...偉いとは言わねえ。でも、見てる。' },
  { category: 'schedule', tier: 'low', text: '「{event}」だろ。遅れるなよ。' },
  { category: 'schedule', tier: 'mid', text: '「{event}」。俺が先に音を合わせておく。お前は時間だけ守れ。' },
  { category: 'diary', tier: 'low', text: '日記？ 書くのは自由だ。無理に見せなくていい。' },
  { category: 'diary', tier: 'high', text: '書いたのか。...読まなくても、書いた顔は分かる。悪くねえ。' },
  { category: 'gacha', tier: 'low', tag: 'outfit', text: '新しい服か。{item}。...悪くねえな。着てやる。' },
  { category: 'gacha', tier: 'low', tag: 'bromide', text: 'ブロマイド、「{item}」。残す趣味はねえが、これは置いとく。' },
  { category: 'gacha', tier: 'high', tag: 'outfit', text: '{item}。お前が選んだなら、ステージで着る。それだけだ。' },
  { category: 'map', tier: 'low', text: '{room}な。機材、置けるかだけ確認しとく。' },
  { category: 'map', tier: 'high', text: '{room}か。お前が隣にいるなら、どこでも音は出る。' },
  { category: 'live', tier: 'low', text: 'ライブだ。「{song}」。外すなよ、お前の視線。' },
  { category: 'live', tier: 'high', levelMin: 8, text: '「{song}」、始める。今夜の一番いい音は、お前にやる。' },
  { category: 'gift', tier: 'low', text: '「{item}」...もらう。礼は、次のリフで返す。' },
  { category: 'gift', tier: 'high', text: '「{item}」か。...ありがとう。二度は言わねえ。' },
  { category: 'news', tier: 'low', text: 'ニュース読んだのか。たまには外の音も聞け。' },
  { category: 'tap', tier: 'low', text: 'なんだよ。暇ならチューニングでも見てろ。' },
  { category: 'tap', tier: 'high', text: '...近くに来い。ちょっとだけだ。' },
])

const luciel = pack('luciel', [
  { category: 'time', tier: 'low', parts: ['morning'], text: 'おはよう、君。朝の光が、君の輪郭を丁寧に描いている。' },
  { category: 'time', tier: 'mid', parts: ['morning'], text: 'よく眠れたかな。今日という舞台を、一緒に開けよう。' },
  { category: 'time', tier: 'low', parts: ['day'], text: '昼下がりは休息も仕事のうちさ。君は無理をしていないかい。' },
  { category: 'time', tier: 'high', parts: ['day'], text: '君と過ごす昼は、まるで祝祭だ。誇張ではないよ。' },
  { category: 'time', tier: 'low', parts: ['evening'], text: '黄昏は幕間だ。次の曲まで、私の隣にいてくれたまえ。' },
  { category: 'time', tier: 'mid', parts: ['evening'], text: '夕暮れの君は、特等席にふさわしい。' },
  { category: 'time', tier: 'low', parts: ['night'], text: '夜の帳が下りた。夜更かしは、王子の命令で禁止だ。...お願いだよ。' },
  { category: 'time', tier: 'high', parts: ['night'], levelMin: 6, text: 'この夜を君に捧ぐ。短い詩でいいなら、いま歌おう。' },
  { category: 'time', tier: 'low', parts: ['late'], text: '深夜だ。英雄も眠る時刻だよ。君も、目を閉じて。' },
  { category: 'time', tier: 'mid', parts: ['late'], text: 'まだ起きている君を叱る資格が、私にあるだろうか。...あるね。休もう。' },
  { category: 'time', tier: 'high', parts: ['late'], levelMin: 5, text: '君が眠るまで、私がここにいる。だから、安心して落ちていい。' },
  { category: 'login', tier: 'low', text: '君の帰還を、心待ちにしていた。今日の祝福を受け取ってくれたまえ。' },
  { category: 'login', tier: 'mid', text: '毎日会えるとは、なんという贅沢だろう。ログイン、感謝する。' },
  { category: 'login', tier: 'high', text: '君が扉を開けただけで、聖堂の空気が変わる。さあ、今日も始めよう。' },
  { category: 'levelup', tier: 'low', text: 'レベルが上がった。君という聴衆が、私を成長させる。' },
  { category: 'levelup', tier: 'high', text: 'また高みへ。この軌跡を、君と歩めたことを誇りに思う。' },
  { category: 'affection', tier: 'low', text: 'まだ礼儀の距離だね。それでも、君の名を呼ぶ声は優しいままでいたい。' },
  { category: 'affection', tier: 'mid', text: '君への想いが、楽譜の余白を埋め始めている。' },
  { category: 'affection', tier: 'high', text: '愛しい君。この言葉を、今日は笑わずに受け取ってほしい。' },
  { category: 'wallet', tier: 'low', tag: 'record', text: '家計簿とは賢い。王国も、まず金庫から始まるのだから。' },
  { category: 'wallet', tier: 'low', tag: 'large', text: 'その支出は、少し劇的すぎないかい。薔薇は一輪で舞台になる。' },
  { category: 'wallet', tier: 'high', tag: 'record', text: '君の暮らしを、こうして丁寧に残すのだね。私はそれを愛でたい。' },
  { category: 'schedule', tier: 'low', text: '次の予定は「{event}」。私がエスコートしよう。' },
  { category: 'schedule', tier: 'mid', text: '「{event}」を、君のカレンダーに金色で記しておくよ。' },
  { category: 'diary', tier: 'low', text: '日記を書いたね。君の言葉は、私の歌詞の種になる。' },
  { category: 'diary', tier: 'high', text: '今夜の頁も、君のものだ。読ませてはくれなくても、書いたこと自体が詩だよ。' },
  { category: 'gacha', tier: 'low', tag: 'outfit', text: '新しい衣装か。{item}。君が望むなら、何度でも着替えてみせよう。' },
  { category: 'gacha', tier: 'low', tag: 'bromide', text: '「{item}」。一枚の絵に、君と私の夜が残る。嬉しいね。' },
  { category: 'gacha', tier: 'high', tag: 'outfit', text: '{item}。この衣装の初舞台は、君の前と決めた。' },
  { category: 'map', tier: 'low', text: '{room}へ行こう。どの舞台でも、君が客席にいるなら。' },
  { category: 'map', tier: 'high', text: '{room}か。景色より、君の隣の方がずっと見ごたえがある。' },
  { category: 'live', tier: 'low', text: '開演だ。「{song}」。今夜の一曲目は、君の名前で始める。' },
  { category: 'live', tier: 'high', levelMin: 8, text: '「{song}」を君に。拍手は、あとでいい。まずは私を見ていてくれたまえ。' },
  { category: 'gift', tier: 'low', text: '「{item}」を、ありがとう。王子として、そして一人の男として、嬉しい。' },
  { category: 'gift', tier: 'high', text: '「{item}」。君の手から渡されるなら、王冠より重い。' },
  { category: 'news', tier: 'low', text: 'ニュースに目を通したね。世界を知っている聴衆は、美しい。' },
  { category: 'tap', tier: 'low', text: '呼んだかい、君。私はいつでも、こちらを向いている。' },
  { category: 'tap', tier: 'high', text: '君の声で呼ばれると、王冠より重いものが軽くなる。' },
])

const myrrha = pack('myrrha', [
  { category: 'time', tier: 'low', parts: ['morning'], text: 'おはよー！ まだ目が半分だね。ミルラがつついていい？' },
  { category: 'time', tier: 'mid', parts: ['morning'], text: 'おはよう、きみ！ 今日のベース、絶対かっこよくするから聞いてて！' },
  { category: 'time', tier: 'low', parts: ['day'], text: 'お昼だー。お腹すいた？ ミルラはスイーツの予定あるよ。' },
  { category: 'time', tier: 'high', parts: ['day'], text: 'きみとお昼だと、テンション上がっちゃう。ねえ、一緒に跳ねよ！' },
  { category: 'time', tier: 'low', parts: ['evening'], text: '夕方〜。空が紫でしょ。ミルラ色！ きみも見て見て。' },
  { category: 'time', tier: 'mid', parts: ['evening'], text: 'この時間いちばん練習が乗るんだ。きみも聴いてく？' },
  { category: 'time', tier: 'low', parts: ['night'], text: '夜更かしはほどほどにしよ？ 楽しいけど、明日のライブが死んじゃう。' },
  { category: 'time', tier: 'high', parts: ['night'], levelMin: 6, text: '夜のきみ、好き。照明みたいに、こっち見てて。' },
  { category: 'time', tier: 'low', parts: ['late'], text: '深夜だよ！？ ミルラは元気だけど、きみは寝なきゃダメ！' },
  { category: 'time', tier: 'mid', parts: ['late'], text: 'まだ起きてるなら、静かな曲だけ一緒に聴こ。それから寝る約束ね。' },
  { category: 'time', tier: 'high', parts: ['late'], levelMin: 5, text: '寝落ちしていいよ。隣にいるから。...ちょっとだけ、うれしい。' },
  { category: 'login', tier: 'low', text: 'ログインきたー！ ボーナスだよ、やったね！' },
  { category: 'login', tier: 'mid', text: '毎日来てくれるの、ほんと嬉しい。ミルラ、待ってた！' },
  { category: 'login', tier: 'high', text: 'きみの顔が見れた！ 今日のラッキーは確定だよ！' },
  { category: 'levelup', tier: 'low', text: 'レベルアップ！ ベースの音、もっと跳ねるよ！' },
  { category: 'levelup', tier: 'high', text: '強くなったね、私たち。きみのおかげ、一番大きい！' },
  { category: 'affection', tier: 'low', text: 'まだちょっと恥ずかしい？ ミルラはきみのこと、すでに気に入ってるよ。' },
  { category: 'affection', tier: 'mid', text: '好感度なんて数字じゃ足りない！ でも上がると、すっごく嬉しい。' },
  { category: 'affection', tier: 'high', text: 'だいすき、はまだ大きい声だと照れる。...だいすき。はい、言った。' },
  { category: 'wallet', tier: 'low', tag: 'record', text: '家計簿えらい！ 浮いたお金でピック、買お？' },
  { category: 'wallet', tier: 'low', tag: 'large', text: 'その出費ちょっとびっくり。ライブ代は守ろ？' },
  { category: 'wallet', tier: 'high', tag: 'record', text: 'またちゃんと書いたんだ。きみの真面目なところ、ミルラ好き。' },
  { category: 'schedule', tier: 'low', text: '次は「{event}」だね。ミルラ、リマインド係やる！' },
  { category: 'schedule', tier: 'mid', text: '「{event}」、忘れないように手の甲に書こっか。冗談だよ。たぶん。' },
  { category: 'diary', tier: 'low', text: '日記書いたんだ。ミルラも読みたいな...ダメ？ じゃあ応援だけする！' },
  { category: 'diary', tier: 'high', text: '書いたんだね。きみの言葉、ベースの低音みたいに残るよ。' },
  { category: 'gacha', tier: 'low', tag: 'outfit', text: '新しい衣装きたー！ {item}。着てくる、見てて、絶対見てて！' },
  { category: 'gacha', tier: 'low', tag: 'bromide', text: 'ブロマイド「{item}」！ これ、宝物箱に入れる！' },
  { category: 'gacha', tier: 'high', tag: 'outfit', text: '{item}、きみとお揃いに見える？ 見えたらいいな。' },
  { category: 'map', tier: 'low', text: '{room}に移動！ どの部屋でもベースは連れてくよ。' },
  { category: 'map', tier: 'high', text: '{room}だ！ きみとなら、どこでもライブにしちゃう。' },
  { category: 'live', tier: 'low', text: 'ライブ開始！ 「{song}」。きみ、最前で跳ねてね！' },
  { category: 'live', tier: 'high', levelMin: 8, text: '「{song}」、きみに捧げる！ 声出していいよ、ミルラも出すから！' },
  { category: 'gift', tier: 'low', text: 'プレゼント！？ 「{item}」、開けるね。...ありがとう、大事にする。' },
  { category: 'gift', tier: 'high', text: '「{item}」！ きみからもらうと、跳ねるどころじゃないよ。ありがとう！' },
  { category: 'news', tier: 'low', text: 'ニュースチェックしたんだ。ミルラも話題になりたいな、なんて。' },
  { category: 'tap', tier: 'low', text: 'ねえねえ、なになに？ 構ってくれるの？' },
  { category: 'tap', tier: 'high', text: '呼ばれたら秒で振り向くよ。きみ限定ね。' },
])

const jin = pack('jin', [
  { category: 'time', tier: 'low', parts: ['morning'], text: 'おはよう。顔洗ったか。朝は水と飯だ。' },
  { category: 'time', tier: 'mid', parts: ['morning'], text: 'よく起きたな。今日も無事なら、それで十分だ。' },
  { category: 'time', tier: 'low', parts: ['day'], text: '昼か。腹を空かせたまま練習すんな。' },
  { category: 'time', tier: 'high', parts: ['day'], text: 'お前が笑ってる昼は、いい音がする。そういうもんだ。' },
  { category: 'time', tier: 'low', parts: ['evening'], text: '夕方だな。冷える前に何か着ろ。俺がうるさいのは知ってる。' },
  { category: 'time', tier: 'mid', parts: ['evening'], text: 'この時間のドラムは心臓みたいだ。お前の鼓動、遅れんなよ。' },
  { category: 'time', tier: 'low', parts: ['night'], text: '夜更かしはほどほどにしろ。兄貴面で言うぜ。本気だ。' },
  { category: 'time', tier: 'high', parts: ['night'], levelMin: 6, text: '夜くらい、俺に頼れ。お前は一人で抱え込む癖がある。' },
  { category: 'time', tier: 'low', parts: ['late'], text: '深夜だ。目を擦ってるだろ。寝ろ。話は朝でいい。' },
  { category: 'time', tier: 'mid', parts: ['late'], text: 'まだ起きてるなら、水を置いてく。飲んだら消せ。' },
  { category: 'time', tier: 'high', parts: ['late'], levelMin: 5, text: 'お前が眠るまで、ここで拍を刻んでる。安心して落ちろ。' },
  { category: 'login', tier: 'low', text: '来たな。ログインボーナスだ。受け取れ。' },
  { category: 'login', tier: 'mid', text: '毎日顔を見せる奴は、信用できる。今日もよく来た。' },
  { category: 'login', tier: 'high', text: '相棒の登場だな。今日のリズムは、お前に合わせる。' },
  { category: 'levelup', tier: 'low', text: 'レベルが上がった。腕が鳴るぜ。' },
  { category: 'levelup', tier: 'high', text: '強くなったな。お前が育てた分だ。胸を張れ。' },
  { category: 'affection', tier: 'low', text: 'まだ距離は取る。だが、放ってはおかねえ。' },
  { category: 'affection', tier: 'mid', text: 'お前のことが、だんだん家族みてえに思えてきた。' },
  { category: 'affection', tier: 'high', text: '相棒。その呼び方でいいだろ。俺はもう、お前の側だ。' },
  { category: 'wallet', tier: 'low', tag: 'record', text: '家計簿、つけてるじゃねえか。えらいぞ。無駄は減らせ、食は削るな。' },
  { category: 'wallet', tier: 'low', tag: 'large', text: 'その出費はでかすぎる。一度立ち止まって考えろ。俺が横にいる。' },
  { category: 'wallet', tier: 'high', tag: 'record', text: 'また残したな。お前の生活を、俺はちゃんと見守る。' },
  { category: 'schedule', tier: 'low', text: '「{event}」を忘れるな。時間はビートより正確にしろ。' },
  { category: 'schedule', tier: 'mid', text: '「{event}」だな。遅れたら、俺がカウントをやり直す。' },
  { category: 'diary', tier: 'low', text: '日記を書いたか。言葉にできるうちに書け。俺は聞く準備がある。' },
  { category: 'diary', tier: 'high', text: '書いたな。見せなくていい。書いた、という事実だけで十分だ。' },
  { category: 'gacha', tier: 'low', tag: 'outfit', text: '新しい衣装か。{item}。ワイルドに着こなしてやるよ。見ててくれ。' },
  { category: 'gacha', tier: 'low', tag: 'bromide', text: '「{item}」。一枚の絵でも、お前が集めるなら俺は嬉しい。' },
  { category: 'gacha', tier: 'high', tag: 'outfit', text: '{item}。お前が選んだ服なら、棘の上からでも着る。' },
  { category: 'map', tier: 'low', text: '{room}だな。どこでも、お前の背中は見る。' },
  { category: 'map', tier: 'high', text: '{room}へ行こう。お前がついてくるなら、俺はどこでも叩ける。' },
  { category: 'live', tier: 'low', text: '開演だ。「{song}」。ドラムから心臓を渡す。最前で受け取ってくれ。' },
  { category: 'live', tier: 'high', levelMin: 8, text: '「{song}」。今夜の一番大きい音は、お前の名前だ。' },
  { category: 'gift', tier: 'low', text: '「{item}」、もらう。...ありがとうな。こういうの、苦手だが、嬉しい。' },
  { category: 'gift', tier: 'high', text: '「{item}」。相棒からの贈り物は、スティックより大事に置く。' },
  { category: 'news', tier: 'low', text: 'ニュースを読んだな。外のことも知っとけ。だが夜は休め。' },
  { category: 'tap', tier: 'low', text: 'おう。呼んだなら、ちゃんと目を見ろ。' },
  { category: 'tap', tier: 'high', text: 'なんだ、寂しいのか。いいぜ、少しここにいろ。' },
])

export const characters: CharacterDef[] = [
  {
    id: 'leila',
    name: 'レイラ',
    nameEn: 'LEILA',
    role: 'ボーカル',
    accent: '#e23b4e',
    accentSoft: '#ffc1cb',
    personality: '静かで、詩のような距離の置き方をする。けれど夜更かしは見逃さない。',
    motto: '薔薇は夜にこそ',
    portrait: asset('portraits/leila.png'),
    closeup: asset('portraits/leila-close.png'),
    voice: { id: 'leila', pitch: 0.72, rate: 0.86, gender: 'female', label: '低く、神秘的' },
    voiceSample: 'これは、私の声。低くても、届くでしょう。',
    lines: leila,
  },
  {
    id: 'shion',
    name: 'シオン',
    nameEn: 'SHION',
    role: 'ギター',
    accent: '#4c8dff',
    accentSoft: '#c5d8ff',
    personality: '素っ気ない。音のことになると、急に世話を焼く。',
    motto: '音を外すなよ',
    portrait: asset('portraits/shion.png'),
    closeup: asset('portraits/shion-close.png'),
    voice: { id: 'shion', pitch: 0.88, rate: 0.8, gender: 'male', label: '低め、少しゆっくり' },
    voiceSample: 'テストだ。聞こえてるか、お前。',
    lines: shion,
  },
  {
    id: 'luciel',
    name: 'ルシエル',
    nameEn: 'LUCIEL',
    role: 'ギター / リーダー',
    accent: '#e6c35a',
    accentSoft: '#ffe7a8',
    personality: '礼儀正しく、少し劇的。褒め言葉が本気なのが困りもの。',
    motto: '君に捧ぐ夜を',
    portrait: asset('portraits/luciel.png'),
    closeup: asset('portraits/luciel-close.png'),
    voice: { id: 'luciel', pitch: 1.12, rate: 0.9, gender: 'male', label: 'やや高め、優雅' },
    voiceSample: '私の声が届いているかな、君。',
    lines: luciel,
  },
  {
    id: 'myrrha',
    name: 'ミルラ',
    nameEn: 'MYRRHA',
    role: 'ベース',
    accent: '#c084fc',
    accentSoft: '#f0d9ff',
    personality: '明るくて、距離が近い。低い音と高い声が同居している。',
    motto: '一緒に跳ねよう',
    portrait: asset('portraits/myrrha.png'),
    closeup: asset('portraits/myrrha-close.png'),
    voice: { id: 'myrrha', pitch: 1.42, rate: 1.16, gender: 'female', label: '高く、速い' },
    voiceSample: 'やあやあ、ミルラの声だよ。聞こえる？',
    lines: myrrha,
  },
  {
    id: 'jin',
    name: 'ジン',
    nameEn: 'JIN',
    role: 'ドラム',
    accent: '#d5d8e6',
    accentSoft: '#f4f6fb',
    personality: '見た目は棘だらけ。中身は、飯と睡眠を監督する兄貴。',
    motto: '夜更かしはほどほどに',
    portrait: asset('portraits/jin.png'),
    closeup: asset('portraits/jin-close.png'),
    voice: { id: 'jin', pitch: 0.64, rate: 0.96, gender: 'male', label: '低く、安定' },
    voiceSample: 'おう。俺の声だ。ちゃんと届いてるか。',
    lines: jin,
  },
]

export function getCharacter(id: string | null | undefined): CharacterDef | null {
  if (!id) return null
  return characters.find((character) => character.id === id) ?? null
}
