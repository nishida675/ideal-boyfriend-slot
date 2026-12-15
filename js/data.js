// ゲームデータ。id は共有URL（?r=見た目-職業-性格-年齢-身長-年収）に使うので、一度公開したら変えないこと。
window.GAME_DATA = {
  rarities: {
    N:   { weight: 60, point: 1, color: "#9aa4b2" },
    R:   { weight: 28, point: 2, color: "#4aa3ff" },
    SR:  { weight: 10, point: 4, color: "#ffb800" },
    SSR: { weight: 2,  point: 8, color: "#ff3d9a" },
  },

  // 1回目：見た目（age: 年齢、height: 身長cm の範囲。選んだ人ごとにこの範囲でランダムに決まる）
  // 身長はレア度が高いほど高い（N 〜171 / R 172〜181 / SR 182〜189 / SSR 190〜）
  looks: [
    { id: 1, key: "glasses",  name: "メガネ男子",   rarity: "N", age: [22, 34], height: [160, 171] },
    { id: 2, key: "shio",     name: "塩顔男子",     rarity: "N", age: [20, 30], height: [163, 171] },
    { id: 3, key: "chubby",   name: "ぽっちゃり",   rarity: "N", age: [24, 40], height: [156, 170] },
    { id: 9,  key: "bouzu",    name: "坊主頭",       rarity: "N", age: [18, 30], height: [160, 171] },
    { id: 10, key: "mash",     name: "マッシュヘア", rarity: "N", age: [19, 26], height: [162, 171] },
    { id: 11, key: "shichisan", name: "七三分け",    rarity: "N", age: [28, 48], height: [158, 170] },
    { id: 4, key: "gorilla",  name: "筋肉ゴリラ",   rarity: "R", age: [25, 38], height: [174, 181] },
    { id: 5, key: "yankee",   name: "ヤンキー",     rarity: "R", age: [20, 27], height: [172, 180] },
    { id: 6, key: "prince",   name: "王子様",       rarity: "R", age: [20, 26], height: [175, 181] },
    { id: 12, key: "idol",     name: "アイドル系",   rarity: "R", age: [19, 25], height: [173, 181] },
    { id: 13, key: "longhair", name: "ロン毛",       rarity: "R", age: [22, 35], height: [172, 180] },
    { id: 14, key: "surfer",   name: "日焼けサーファー", rarity: "R", age: [22, 34], height: [174, 181] },
    { id: 7, key: "ojisama",  name: "イケオジ",     rarity: "SR", age: [45, 62], height: [182, 189] },
    { id: 15, key: "model",    name: "銀髪モデル",   rarity: "SR", age: [21, 29], height: [184, 189] },
    { id: 8, key: "elf",      name: "人外級の美形", rarity: "SSR", age: [300, 3000], ageStep: 100, height: [190, 228] },
    { id: 16, key: "kokuho",   name: "国宝級イケメン", rarity: "SSR", age: [20, 28], height: [190, 199] },
  ],

  // 2回目：職業（income: 年収の範囲。単位は万円。同じ職業でも人によって違う。実際の相場をもとにした目安）
  // 年収はレア度が高いほど高い（N 〜790万 / R 800万〜2990万 / SR 3000万〜90億 / SSR 100億〜3兆）
  // 同じレア度の中では、どの職業も同じ確率で出る。
  jobs: [
    // N：身近な仕事
    { id: 1,  key: "salaryman", name: "中小企業の営業マン", rarity: "N", income: [320, 560],  pitch: "毎月25日に、必ず給料が入ります。" },
    { id: 2,  key: "neet",      name: "無職",             rarity: "N", income: [0, 40],     pitch: "時間だけは、無限にあるよ。" },
    { id: 3,  key: "ramen",     name: "ラーメン屋の店主", rarity: "N", income: [150, 790],  pitch: "替え玉は一生無料にする。" },
    { id: 6,  key: "fireman",   name: "消防士",           rarity: "N", income: [450, 750],  pitch: "君への想いだけは、消火できなかった。" },
    { id: 10, key: "kenshui",   name: "研修医",           rarity: "N", income: [430, 560],  pitch: "当直明けだけど、君に会いに来た。" },
    { id: 11, key: "hoikushi",  name: "保育士",           rarity: "N", income: [300, 450],  pitch: "寝かしつけなら、誰にも負けない。" },
    { id: 12, key: "bandman",   name: "売れないバンドマン", rarity: "N", income: [20, 180], pitch: "君のために、3コードの曲を書いた。" },
    { id: 13, key: "komuin",    name: "市役所の職員",     rarity: "N", income: [400, 700],  pitch: "婚姻届の書き方なら、完璧に教えられる。" },
    { id: 14, key: "geinin",    name: "売れない芸人",     rarity: "N", income: [10, 120],   pitch: "君を一生笑わせる。生活は笑えないけど。" },
    { id: 15, key: "delivery",  name: "宅配ドライバー",   rarity: "N", income: [380, 620],  pitch: "君への想い、置き配しておきました。" },
    // R：高収入の仕事
    { id: 4,  key: "doctor",    name: "大学病院の勤務医", rarity: "R", income: [1000, 1900], pitch: "君の心拍数、上げてもいいかな。" },
    { id: 5,  key: "youtuber",  name: "人気YouTuber",     rarity: "R", income: [800, 2990],  pitch: "この求婚、配信してもいい？" },
    { id: 8,  key: "astronaut", name: "宇宙飛行士",       rarity: "R", income: [800, 1500],  pitch: "月の土地、ふたり分おさえてある。" },
    { id: 16, key: "shosha",    name: "総合商社マン",     rarity: "R", income: [1200, 2500], pitch: "来月からドバイ駐在なんだ。ついてきて。" },
    { id: 17, key: "pilot",     name: "パイロット",       rarity: "R", income: [1500, 2500], pitch: "君の人生、安全に着陸させます。" },
    { id: 18, key: "bengoshi",  name: "弁護士",           rarity: "R", income: [800, 2500],  pitch: "この婚約、法的に有効です。" },
    { id: 19, key: "consul",    name: "外資系コンサル",   rarity: "R", income: [1000, 2900], pitch: "ふたりの将来、3つのポイントで説明します。" },
    { id: 20, key: "bank",      name: "メガバンクの銀行員", rarity: "R", income: [800, 1500], pitch: "君への愛、複利で増やします。" },
    // SR：お金持ち
    { id: 7,  key: "oilking",   name: "石油王",           rarity: "SR", income: [10000, 900000], pitch: "油田をひとつ、君の名義にしておいた。" },
    { id: 21, key: "kaigyoui",  name: "開業医",           rarity: "SR", income: [3000, 8000],    pitch: "新しいクリニック、君の名前をつけた。" },
    { id: 22, key: "baseball",  name: "プロ野球選手",     rarity: "SR", income: [3000, 60000],   pitch: "次のホームラン、君に捧げる。" },
    { id: 23, key: "actor",     name: "人気俳優",         rarity: "SR", income: [3000, 50000],   pitch: "このセリフだけは、台本じゃない。" },
    { id: 24, key: "president", name: "上場企業の社長",   rarity: "SR", income: [3000, 30000],   pitch: "役員の席、ひとつ空けておいた。" },
    // SSR：世界的な大富豪
    { id: 9,  key: "ceo",       name: "IT企業CEO",        rarity: "SSR", income: [1000000, 300000000], pitch: "会社の株、半分を君の名義にした。" },
    { id: 25, key: "mlb",       name: "メジャーリーガー", rarity: "SSR", income: [1000000, 2000000],   pitch: "世界一の指輪、次は君の指に。" },
    { id: 26, key: "hollywood", name: "ハリウッドスター", rarity: "SSR", income: [1000000, 2500000],   pitch: "レッドカーペット、ふたりで歩こう。" },
  ],

  // 3回目：性格（名前は「〇〇な」の形で職業の前につく）
  traits: [
    { id: 1, key: "mama",    name: "マザコンな",           rarity: "N",   line: "ママも「いい子ね」って言ってたし、結婚しよう。" },
    { id: 2, key: "poem",    name: "ポエマーな",           rarity: "N",   line: "君は僕の朝焼け、僕の句読点。結婚してください。" },
    { id: 3, key: "lazy",    name: "働かない",             rarity: "N",   line: "養ってください。" },
    { id: 9,  key: "kidoku",  name: "既読スルーする",       rarity: "N",   line: "返信は3日後になるけど、結婚してください。" },
    { id: 10, key: "gamble",  name: "ギャンブル好きな",     rarity: "N",   line: "君との結婚に、全財産を賭ける。" },
    { id: 11, key: "hoko",    name: "方向音痴な",           rarity: "N",   line: "道に迷ってたら、君にたどり着いた。" },
    { id: 4, key: "curry",   name: "毎日カレーを作る",     rarity: "R",   line: "毎日カレーを作るから、結婚してくれ！" },
    { id: 5, key: "kind",    name: "異常に優しい",         rarity: "R",   line: "断られても君の幸せを祈るよ。でも結婚してほしい。" },
    { id: 6, key: "muscle",  name: "筋トレの話しかしない", rarity: "R",   line: "結婚はプロテインと同じ。毎日続けよう。" },
    { id: 12, key: "sauna",   name: "サウナ好きな",         rarity: "R",   line: "サウナよりも、君でととのいたい。" },
    { id: 13, key: "neko",    name: "猫好きすぎる",         rarity: "R",   line: "猫が3匹ついてくるけど、結婚してください。" },
    { id: 14, key: "kinenbi", name: "記念日を忘れない",     rarity: "R",   line: "出会って0日記念日に、プロポーズさせて。" },
    { id: 7, key: "ichizu",  name: "一途すぎる",           rarity: "SR",  line: "君しか見えない。物理的にも、君しかいないけど。" },
    { id: 15, key: "mamoru",  name: "命がけで君を守る",     rarity: "SR",  line: "世界最後の女の子は、命がけで守る。" },
    { id: 8, key: "world",   name: "世界を君に捧げる",     rarity: "SSR", line: "この世界をまるごと、君に捧げる。" },
    { id: 16, key: "zense",   name: "前世から君を知っている", rarity: "SSR", line: "千年前の約束、覚えてる？ 迎えに来たよ。" },
    // 横取り演出でしか出ない特別な性格（special: スロットや求婚者には出てこない）
    { id: 99, key: "koukatsu", name: "狡猾な", label: "狡猾な漢", rarity: "SR", special: true, line: "悪いな。この子は、俺がもらっていく。" },
  ],

  // 年齢のサプライズ：見た目の範囲を無視して、まれにこの年齢になる（人外級の美形は対象外）
  ageSurprise: { rate: 0.04, age: [80, 99] },

  // 確定演出：各ラウンドでこの確率で発生し、そのラウンドは高レアしか来ない
  kakutei: { rate: 0.06, weights: { SR: 65, SSR: 35 } },

  // 愛の力でランクアップ：選んだあと、この確率でレア度が上がる（SSRと確定演出中は対象外）
  // 上がり方：1つ上 / 2つ上 / 一気にSSR の重み
  promo: { rate: 0.12, jump: { one: 70, two: 20, ssr: 10 } },

  // 横取り：彼の登場の最後に、この確率で別の男が横から彼女を奪っていく。
  // 見た目・職業は前の彼と別のものになり、レア度は下の重みで決め直す（上がることも下がることもある）。性格は必ず「狡猾な漢」。
  steal: { rate: 0.07, weights: { N: 35, R: 35, SR: 20, SSR: 10 } },

  // ランク（合計点の下限で判定。上から順に見る）
  ranks: [
    { min: 24, rank: "伝説", title: "世界がもう一度ひとつになる彼" },
    { min: 12, rank: "S",    title: "運命の彼" },
    { min: 8,  rank: "A",    title: "みんながうらやむ彼" },
    { min: 5,  rank: "B",    title: "ちょうどいい彼" },
    { min: 0,  rank: "C",    title: "まあ…悪くはない彼" },
  ],

  // 特殊な組み合わせ（役）。look/job/trait は key で指定。省略した項目は何でもよい。
  combos: [
    { name: "略奪婚",             trait: "koukatsu", effect: "dark", comment: "婚約成立の3秒後に、相手が入れ替わった。" },
    { name: "完全無職",           job: "neet",      trait: "lazy",   effect: "mono", comment: "ふたりの未来は、真っ白だ。" },
    { name: "CEOの溺愛",          job: "ceo",       trait: "ichizu", effect: "gold", comment: "本社ビルの合鍵をもらった。" },
    { name: "結局ぜんぶくれるCEO", job: "ceo",     trait: "world",  effect: "gold", comment: "株、半分じゃなかったんかい。" },
    { name: "宇宙規模の愛",       job: "astronaut", trait: "world",  effect: "space", comment: "地球ごとプレゼントされた。" },
    { name: "ママの油田",         job: "oilking",   trait: "mama",   effect: "gold", comment: "油田の名義はママだった。" },
    { name: "ヒモ確定",           job: "bandman",   trait: "lazy",   effect: "mono", comment: "夢を追う彼を、私が養う。" },
    { name: "院長はママ",         job: "kaigyoui",  trait: "mama",   effect: "gold", comment: "クリニックの院長はママだった。" },
    { name: "すべり倒し",         job: "geinin",    trait: "poem",   effect: null,   comment: "ポエムも漫才も、ぜんぶすべった。" },
    { name: "最速の婚姻届",       job: "komuin",    trait: "ichizu", effect: null,   comment: "その場で受理された。" },
    { name: "迷子の宅配便",       job: "delivery",  trait: "hoko",   effect: null,   comment: "荷物も愛も、まだ届かない。" },
    { name: "全額ベット",         job: "bank",      trait: "gamble", effect: "mono", comment: "預金は、ぜんぶ赤に賭けられた。" },
    { name: "週刊誌で知る彼",     job: "actor",     trait: "kidoku", effect: null,   comment: "返事はいつも、週刊誌で知る。" },
    { name: "ととのった筋肉",     look: "gorilla",  trait: "sauna",  effect: null,   comment: "サウナと筋トレで一日が終わる。" },
    { name: "千年に一人の国宝",   look: "kokuho",   trait: "zense",  effect: "gold", comment: "千年前も国宝級だった。" },
    { name: "裏切りの料理人",     job: "ramen",     trait: "curry",  effect: null,   comment: "店ではラーメン、家ではカレー。" },
    { name: "純度100%筋肉",       look: "gorilla",  trait: "muscle", effect: null,   comment: "会話の9割がタンパク質。" },
    { name: "おとぎ話の王子様",   look: "prince",   trait: "ichizu", effect: null,   comment: "ガラスの靴は持ってなかった。" },
  ],
};
