/* N5 Kanji data — 80 standard JLPT N5 characters
 * Each entry: { char, on[], kun[], meanings[], group, strokes }
 * Groups: numbers | nature | time | people | body | school | daily | direction | misc
 */
window.N5_KANJI_DATA = [
  // ── 数字 Numbers ──────────────────────────────────────────────
  { char:"一", on:["イチ","イツ"], kun:["ひと.つ"], meanings:["one"], group:"numbers", strokes:1 },
  { char:"二", on:["ニ"], kun:["ふた.つ"], meanings:["two"], group:"numbers", strokes:2 },
  { char:"三", on:["サン"], kun:["み.つ"], meanings:["three"], group:"numbers", strokes:3 },
  { char:"四", on:["シ"], kun:["よ.つ","よん"], meanings:["four"], group:"numbers", strokes:5 },
  { char:"五", on:["ゴ"], kun:["いつ.つ"], meanings:["five"], group:"numbers", strokes:4 },
  { char:"六", on:["ロク"], kun:["む.つ"], meanings:["six"], group:"numbers", strokes:4 },
  { char:"七", on:["シチ"], kun:["なな.つ"], meanings:["seven"], group:"numbers", strokes:2 },
  { char:"八", on:["ハチ"], kun:["やっ.つ"], meanings:["eight"], group:"numbers", strokes:2 },
  { char:"九", on:["ク","キュウ"], kun:["ここの.つ"], meanings:["nine"], group:"numbers", strokes:2 },
  { char:"十", on:["ジュウ"], kun:["とお"], meanings:["ten"], group:"numbers", strokes:2 },
  { char:"百", on:["ヒャク"], kun:[], meanings:["hundred"], group:"numbers", strokes:6 },
  { char:"千", on:["セン"], kun:["ち"], meanings:["thousand"], group:"numbers", strokes:3 },

  // ── 自然 Nature ───────────────────────────────────────────────
  { char:"山", on:["サン"], kun:["やま"], meanings:["mountain"], group:"nature", strokes:3 },
  { char:"川", on:["セン"], kun:["かわ"], meanings:["river"], group:"nature", strokes:3 },
  { char:"雨", on:["ウ"], kun:["あめ","あま"], meanings:["rain"], group:"nature", strokes:8 },
  { char:"火", on:["カ"], kun:["ひ"], meanings:["fire"], group:"nature", strokes:4 },
  { char:"花", on:["カ"], kun:["はな"], meanings:["flower"], group:"nature", strokes:7 },
  { char:"水", on:["スイ"], kun:["みず"], meanings:["water"], group:"nature", strokes:4 },
  { char:"土", on:["ド","ト"], kun:["つち"], meanings:["earth","soil"], group:"nature", strokes:3 },
  { char:"木", on:["モク","ボク"], kun:["き","こ"], meanings:["tree","wood"], group:"nature", strokes:4 },
  { char:"林", on:["リン"], kun:["はやし"], meanings:["woods","grove"], group:"nature", strokes:8 },
  { char:"森", on:["シン"], kun:["もり"], meanings:["forest"], group:"nature", strokes:12 },
  { char:"草", on:["ソウ"], kun:["くさ"], meanings:["grass","plant"], group:"nature", strokes:9 },
  { char:"竹", on:["チク"], kun:["たけ"], meanings:["bamboo"], group:"nature", strokes:6 },
  { char:"石", on:["セキ","シャク"], kun:["いし"], meanings:["stone","rock"], group:"nature", strokes:5 },
  { char:"天", on:["テン"], kun:["あめ","あま"], meanings:["heaven","sky"], group:"nature", strokes:4 },

  // ── 時間 Time ──────────────────────────────────────────────────
  { char:"日", on:["ニチ","ジツ"], kun:["ひ","か"], meanings:["day","sun"], group:"time", strokes:4 },
  { char:"月", on:["ゲツ","ガツ"], kun:["つき"], meanings:["moon","month"], group:"time", strokes:4 },
  { char:"年", on:["ネン"], kun:["とし"], meanings:["year"], group:"time", strokes:6 },
  { char:"夕", on:["セキ"], kun:["ゆう"], meanings:["evening","dusk"], group:"time", strokes:3 },
  { char:"早", on:["ソウ","サッ"], kun:["はや.い","はや.まる"], meanings:["early","fast"], group:"time", strokes:6 },

  // ── 人 People ─────────────────────────────────────────────────
  { char:"人", on:["ジン","ニン"], kun:["ひと"], meanings:["person","human"], group:"people", strokes:2 },
  { char:"女", on:["ジョ","ニョ"], kun:["おんな","め"], meanings:["woman","female"], group:"people", strokes:3 },
  { char:"男", on:["ダン","ナン"], kun:["おとこ"], meanings:["man","male"], group:"people", strokes:7 },
  { char:"子", on:["シ","ス"], kun:["こ"], meanings:["child","kid"], group:"people", strokes:3 },
  { char:"先", on:["セン"], kun:["さき"], meanings:["ahead","previous","teacher"], group:"people", strokes:6 },
  { char:"生", on:["セイ","ショウ"], kun:["い.きる","う.まれる","なま"], meanings:["life","birth","raw"], group:"people", strokes:5 },
  { char:"大", on:["ダイ","タイ"], kun:["おお.きい","おお.いに"], meanings:["big","large"], group:"people", strokes:3 },
  { char:"小", on:["ショウ"], kun:["ちい.さい","こ","お"], meanings:["small","little"], group:"people", strokes:3 },

  // ── 体 Body ───────────────────────────────────────────────────
  { char:"目", on:["モク","ボク"], kun:["め","ま"], meanings:["eye"], group:"body", strokes:5 },
  { char:"耳", on:["ジ"], kun:["みみ"], meanings:["ear"], group:"body", strokes:6 },
  { char:"口", on:["コウ","ク"], kun:["くち"], meanings:["mouth"], group:"body", strokes:3 },
  { char:"手", on:["シュ"], kun:["て","た"], meanings:["hand"], group:"body", strokes:4 },
  { char:"足", on:["ソク"], kun:["あし","た.りる","た.す"], meanings:["foot","leg","enough"], group:"body", strokes:7 },

  // ── 学校 School ───────────────────────────────────────────────
  { char:"学", on:["ガク"], kun:["まな.ぶ"], meanings:["study","learning"], group:"school", strokes:8 },
  { char:"校", on:["コウ"], kun:[], meanings:["school"], group:"school", strokes:10 },
  { char:"文", on:["ブン","モン"], kun:["ふみ"], meanings:["writing","text","sentence"], group:"school", strokes:4 },
  { char:"字", on:["ジ"], kun:["あざ"], meanings:["character","letter"], group:"school", strokes:6 },
  { char:"本", on:["ホン"], kun:["もと"], meanings:["book","origin","main"], group:"school", strokes:5 },
  { char:"音", on:["オン","イン"], kun:["おと","ね"], meanings:["sound","noise"], group:"school", strokes:9 },
  { char:"名", on:["メイ","ミョウ"], kun:["な"], meanings:["name","reputation"], group:"school", strokes:6 },

  // ── 日常 Daily Life ───────────────────────────────────────────
  { char:"見", on:["ケン"], kun:["み.る","み.える","み.せる"], meanings:["see","look","show"], group:"daily", strokes:7 },
  { char:"出", on:["シュツ","スイ"], kun:["で.る","だ.す"], meanings:["exit","come out"], group:"daily", strokes:5 },
  { char:"入", on:["ニュウ"], kun:["い.る","はい.る"], meanings:["enter","put in"], group:"daily", strokes:2 },
  { char:"立", on:["リツ","リュウ"], kun:["た.つ","た.てる"], meanings:["stand","erect"], group:"daily", strokes:5 },
  { char:"力", on:["リョク","リキ"], kun:["ちから"], meanings:["power","strength","force"], group:"daily", strokes:2 },
  { char:"休", on:["キュウ"], kun:["やす.む","やす.み"], meanings:["rest","holiday","vacation"], group:"daily", strokes:6 },
  { char:"車", on:["シャ"], kun:["くるま"], meanings:["car","vehicle","wheel"], group:"daily", strokes:7 },
  { char:"気", on:["キ","ケ"], kun:[], meanings:["spirit","energy","feeling"], group:"daily", strokes:6 },
  { char:"金", on:["キン","コン"], kun:["かね","かな"], meanings:["gold","money","Friday"], group:"daily", strokes:8 },
  { char:"円", on:["エン"], kun:["まる.い"], meanings:["yen","circle","round"], group:"daily", strokes:4 },
  { char:"王", on:["オウ"], kun:[], meanings:["king","ruler"], group:"daily", strokes:4 },
  { char:"玉", on:["ギョク"], kun:["たま"], meanings:["ball","jewel","gem"], group:"daily", strokes:5 },
  { char:"貝", on:["バイ"], kun:["かい"], meanings:["shellfish","shell"], group:"daily", strokes:7 },

  // ── 方向 Direction / Position ──────────────────────────────────
  { char:"上", on:["ジョウ","ショウ"], kun:["うえ","あ.げる","のぼ.る"], meanings:["above","up","raise"], group:"direction", strokes:3 },
  { char:"下", on:["カ","ゲ"], kun:["した","さ.げる","くだ.る"], meanings:["below","down","lower"], group:"direction", strokes:3 },
  { char:"左", on:["サ"], kun:["ひだり"], meanings:["left"], group:"direction", strokes:5 },
  { char:"右", on:["ウ","ユウ"], kun:["みぎ"], meanings:["right"], group:"direction", strokes:5 },
  { char:"中", on:["チュウ"], kun:["なか","うち"], meanings:["middle","inside","among"], group:"direction", strokes:4 },

  // ── その他 Miscellaneous ──────────────────────────────────────
  { char:"空", on:["クウ"], kun:["そら","あ.く","から"], meanings:["sky","empty","vacant"], group:"misc", strokes:8 },
  { char:"正", on:["セイ","ショウ"], kun:["ただ.しい","まさ"], meanings:["correct","proper","right"], group:"misc", strokes:5 },
  { char:"青", on:["セイ","ショウ"], kun:["あお","あお.い"], meanings:["blue","green","young"], group:"misc", strokes:8 },
  { char:"赤", on:["セキ","シャク"], kun:["あか","あか.い"], meanings:["red"], group:"misc", strokes:7 },
  { char:"白", on:["ハク","ビャク"], kun:["しろ","しろ.い"], meanings:["white"], group:"misc", strokes:5 },
  { char:"犬", on:["ケン"], kun:["いぬ"], meanings:["dog"], group:"misc", strokes:4 },
  { char:"虫", on:["チュウ"], kun:["むし"], meanings:["insect","bug","worm"], group:"misc", strokes:6 },
  { char:"糸", on:["シ"], kun:["いと"], meanings:["thread","string","yarn"], group:"misc", strokes:6 },
  { char:"村", on:["ソン"], kun:["むら"], meanings:["village"], group:"misc", strokes:7 },
  { char:"町", on:["チョウ"], kun:["まち"], meanings:["town","block","street"], group:"misc", strokes:7 },
  { char:"田", on:["デン"], kun:["た"], meanings:["rice field","paddy"], group:"misc", strokes:5 },
];

// Group metadata for display
window.N5_KANJI_GROUPS = [
  { key:"numbers",   labelJa:"数字",   labelEn:"Numbers",   icon:"1" },
  { key:"nature",    labelJa:"自然",   labelEn:"Nature",    icon:"山" },
  { key:"time",      labelJa:"時間",   labelEn:"Time",      icon:"日" },
  { key:"people",    labelJa:"人",     labelEn:"People",    icon:"人" },
  { key:"body",      labelJa:"体",     labelEn:"Body",      icon:"手" },
  { key:"school",    labelJa:"学校",   labelEn:"School",    icon:"学" },
  { key:"daily",     labelJa:"日常",   labelEn:"Daily",     icon:"車" },
  { key:"direction", labelJa:"方向",   labelEn:"Direction", icon:"↑" },
  { key:"misc",      labelJa:"その他", labelEn:"More",      icon:"◎" },
];
