/* ============================================================================
 * app.js — Japanese Learner (Minna no Nihongo N5)
 * Classic script (runs from file://). Depends on reading.js globals and
 * window.VOCAB_DATA (data/vocab.js), both loaded before this file.
 * Design: genkō-yōshi cells, furigana stacking, maru/batsu ink feedback.
 * ========================================================================== */

/* ------------------------------------------------------------------- icons */
const ICON = {
  seal: `<svg class="seal" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M8 8.5h8M12 8v8M8 15.5h8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  sound: `<svg class="ico" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.7" class="ico-fill"/><path d="M9 8.5a5 5 0 010 7"/><path d="M12.5 6a9 9 0 010 12"/><path d="M16 3.5a13 13 0 010 17"/></svg>`,
  next: `<svg class="ico" viewBox="0 0 24 24"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>`,
  back: `<svg class="ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>`,
  close: `<svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  settings: `<svg class="ico" viewBox="0 0 24 24"><path d="M3 7.5h9M16.5 7.5H21M3 16.5h4.5M12 16.5H21"/><circle cx="14" cy="7.5" r="2.3"/><circle cx="9.5" cy="16.5" r="2.3"/></svg>`,
  streak: `<svg class="ico" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8 8v8M11 8v8M14 8v8" stroke-width="1.3"/><path d="M6.5 15.8l11-6.5" stroke-width="1.3"/></svg>`,
  xp: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 3.5l2.5 5.6 6 .5-4.6 4 1.4 5.9L12 16.9 6.3 19.5l1.4-5.9-4.6-4 6-.5z" stroke-linejoin="round"/></svg>`,
  heart: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-9.6A3.6 3.6 0 0112 7.8a3.6 3.6 0 017 2.6C19 15.5 12 20 12 20z" class="ico-fill" stroke="none"/></svg>`,
  practice: `<svg class="ico" viewBox="0 0 24 24"><path d="M20 11.5a8 8 0 10-1 4.3"/><path d="M20 4.5v5h-5"/></svg>`,
  maru: `<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>`,
  batsu: `<svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  library: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 3.5l9 4.8-9 4.8-9-4.8 9-4.8z"/><path d="M3 12.3l9 4.8 9-4.8"/></svg>`,
  plus: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>`,
  trash: `<svg class="ico" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13"/></svg>`,
  pencil: `<svg class="ico" viewBox="0 0 24 24"><path d="M14 5l5 5M4 20l1-4L16 5l3 3L8 19l-4 1z"/></svg>`,
  info: `<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5" stroke-width="1.9"/><circle cx="12" cy="7.6" r="0.4" class="ico-fill"/></svg>`,
  image: `<svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M5 17l4.5-4 3 2.5L16 11l3 3.5"/></svg>`,
  download: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>`,
};
const ENSO = `<svg class="enso" viewBox="0 0 100 100" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="M52 13 C80 14 90 40 85 58 C80 80 58 90 40 85 C19 80 10 56 17 38 C23 22 40 13 60 15"/></svg>`;
function maruMark() { return `<div class="mark maru"><svg viewBox="0 0 100 100"><path class="stroke" pathLength="1" d="M52 13 C80 14 90 40 85 58 C80 80 58 90 40 85 C19 80 10 56 17 38 C23 22 40 13 60 15"/></svg></div>`; }
function batsuMark() { return `<div class="mark batsu"><svg viewBox="0 0 100 100"><path class="stroke s1" pathLength="1" d="M24 22 L78 80"/><path class="stroke s2" pathLength="1" d="M79 24 L23 80"/></svg></div>`; }

/* ------------------------------------------------------------------- i18n */
const I18N = {
  vi: {
    _name: "Tiếng Việt", brand: "Tomoni",
    dashVocab: "Từ vựng", dashNumbers: "Số & Giờ", numbersSub: "Đọc · nghe · tiền tệ", comingSoon: "Sắp có",
    areaKanji: "Kanji", areaGrammar: "Ngữ pháp", areaListen: "Luyện nghe", areaTalk: "Hội thoại",
    dailyGoal: "Mục tiêu hôm nay", goalDone: "Đã đạt mục tiêu!", xpToday: "XP hôm nay",
    coreLessons: (name, n) => `${name} · ${n} bài`,
    fromVideo: "Từ video", fromNVideos: (n) => `Từ ${n} video`, dashReview: "Ôn tập", reviewTitle: "Ôn tập", reviewSub: "Lặp lại ngắt quãng",
    dueCount: (n) => `${n} cần ôn`, allCaught: "Đã ôn hết!", tapReveal: "Chạm để xem", easy: "Dễ", reviewDone: (n) => `Đã ôn ${n} từ`, nothingDue: "Chưa có từ nào cần ôn.",
    levelLabel: "Cấp", nextReview: "Lần ôn kế", seenLabel: "Đã gặp", accuracyLabel: "Chính xác", sourcesLabel: "Xuất hiện trong", watchVideo: "Xem video", dueNow: "đến hạn",
    editWord: "Chỉnh sửa từ", fExample: "Câu ví dụ (JP)", fExampleEn: "Câu ví dụ (EN)", fRomaji: "Romaji", removeSrc: "Xóa nguồn", noSources: "Chưa có nguồn video.", savedWord: "Đã lưu",
    alsoIn: "Cũng có trong", lesson: "Bài",
    journal: "Nhật ký học", journalEmpty: "Chưa có lịch sử học.", today: "Hôm nay", yesterday: "Hôm qua", thisWeek: "Tuần này", older: "Trước đây",
    wordsAdded: (n) => `+${n} từ`, wordsReviewed: (n) => `Ôn ${n}`, fromVideos: (n) => `${n} video`,
    extra: "Thêm", numbers: "Số & Giờ",
    practice: "Ôn tập", practiceSub: (n) => `${n} từ đến hạn`, practiceNone: "Ôn lại các từ yếu nhất",
    lesson: "Bài", wordsN: (n) => `${n} từ`,
    learn: "Học từ", test: "Kiểm tra", learnFirst: "Học hết từ rồi kiểm tra", reviewWords: "Xem lại từ",
    learnProgress: (a, b) => `${a} / ${b}`, learnDone: "Đã xem hết từ", startTest: "Bắt đầu kiểm tra",
    check: "Kiểm tra", cont: "Tiếp tục", again: "Chưa thuộc", good: "Đã thuộc",
    correct: "Đúng", wrong: "Chưa đúng", answerWas: "Đáp án:", watchCtx: "Xem trong video",
    iMeaning: "Từ này nghĩa là gì?", iWord: "Từ nào mang nghĩa này?", iListen: "Nghe và chọn từ",
    iType: "Gõ cách đọc (romaji hoặc kana)", iFlip: "Chạm để lật — tự chấm",
    typePh: "romaji…", tap: "chạm để hiện",
    resPass: "Hoàn thành!", resFail: "Cố thêm chút nữa",
    accuracy: "Chính xác", words: "Từ", xp: "XP", backHome: "Về trang chính", retry: "Làm lại",
    writeTitle: "Luyện viết", writeSub: "Luyện viết kanji bằng bút", writePrompt: "Hãy viết từ này:", writeClear: "Xóa", writeShow: "Xem đáp án", writeCorrect: "Đúng ✓", writeWrong: "Sai ✗", writeNext: "Từ tiếp", writeDone: "Đã luyện hết!", writeEmpty: "Không có từ kanji để luyện.", writeProgress: (a, b) => `${a} / ${b}`, writeHint: "Dùng bút hoặc chuột để viết",
    writeStart: "Bắt đầu luyện", writeKanjiN: (n) => `${n} từ có kanji`,
    writeStep1: "Xem gợi ý", writeStep1Sub: "Hiragana + nghĩa được hiển thị",
    writeStep2: "Viết kanji", writeStep2Sub: "Viết trên bảng bằng bút / chuột",
    writeStep3: "Chấm điểm", writeStep3Sub: "So sánh với đáp án → ✓ hoặc ✗",
    strokeOrder: "Thứ tự nét",
    writePickTitle: "Chọn kanji để luyện", writeSelectAll: "Tất cả", writeSelectNone: "Bỏ chọn",
    writeStartN: (n) => `Luyện ${n} từ →`, writeNoneSelected: "Chọn ít nhất 1 từ",
    settings: "Cài đặt", language: "Ngôn ngữ", theme: "Giao diện", themePaper: "Giấy", themeDark: "Tối", themePencil: "Bút chì", themeEink: "E-ink",
    voiceLabel: "Giọng đọc", voiceSub: "Chọn giọng tự nhiên nhất", voiceAuto: "Tự động (tốt nhất)",
    ttsNeural: "Giọng neural (Azure)", ttsNeuralSub: "Giọng tự nhiên qua proxy", ttsVoice: "Giọng", ttsTest: "Nghe thử",
    ttsHelp: "Xem worker/README.md để cài đặt proxy miễn phí.", ttsOk: "Giọng neural OK", ttsErr: "Lỗi kết nối — dùng giọng máy",
    strict: "Chế độ nghiêm", strictSub: "Hết tim thì dừng bài",
    sound: "Âm thanh", soundSub: "Hiệu ứng khi trả lời",
    reset: "Xóa tiến trình", resetSub: "Xóa toàn bộ dữ liệu", resetConfirm: "Xóa toàn bộ tiến trình?",
    ntNumber: "Số", ntTime: "Giờ", ntCurrency: "Tiền tệ",
    ntRange: "Phạm vi", ntWriting: "Cách viết", ntBoth: "Cả hai", ntKanji: "Kanji", ntKana: "Kana",
    ntCur: "Tiền", ntListen: "Nghe", ntNext: "Tiếp", ntReadAloud: "Hãy đọc to",
    ntRead: "Đọc", ntListenMode: "Luyện nghe", ntListenFill: "Nghe rồi điền số",
    guideTitle: "Quy tắc đọc", tag_change: "biến âm", tag_irregular: "bất quy tắc", tag_keep1: "giữ 一", tag_drop1: "bỏ 一", tag_two: "2 cách đọc",
    youTyped: "Bạn điền", answerLabel: "Đáp án",
    setBar: "Bộ từ", sets: "Bộ từ vựng", chooseSet: "Chọn bộ từ để học", current: "Đang dùng",
    importBtn: "Nhập (.apkg / .json)", exportApkg: "Xuất .apkg", exportJson: "Xuất .json",
    builtin: "Có sẵn", deleteSet: "Xóa bộ từ", deleteSetConfirm: "Xóa bộ từ này?", restoreBuiltin: "Khôi phục bộ có sẵn",
    importing: "Đang nhập…", imported: (n) => `Đã nhập ${n} từ`, importFail: "Nhập thất bại: ",
    createSet: "Tạo bộ từ", createHelp: "Tự nhập hoặc dán danh sách từ (cũng mở được file .csv).",
    createName: "Tên bộ từ", createFormat: "Mỗi dòng: từ, cách đọc, nghĩa, kanji, bài, ảnh(URL) — cách nhau bằng dấu phẩy/tab",
    createMake: "Tạo", createEmpty: "Chưa có từ nào",
    editSet: "Sửa bộ từ", addWords: "Thêm từ (cuốn chiếu)", addBtn: "Thêm vào",
    imgHint: "nhấn ô ảnh để thêm hình", imgPrompt: "Dán URL ảnh (hoặc để trống rồi OK để tải ảnh lên)",
    addWord: "Thêm từ", fWord: "Từ", fReading: "Cách đọc", fMeaning: "Nghĩa", fKanji: "Kanji", fLesson: "Bài", orPaste: "Hoặc dán danh sách (CSV)",
    saveWord: "Lưu", cancelEdit: "Hủy",
    byTag: "Theo chủ đề",
    imgDrop: "Chạm để tải ảnh · hoặc dán (⌘/Ctrl+V)", imgAdded: "Đã thêm ảnh",
    loading: "Đang tải…",
  },
  en: {
    _name: "English", brand: "Tomoni",
    dashVocab: "Vocabulary", dashNumbers: "Numbers & Time", numbersSub: "Read · listen · money", comingSoon: "Coming soon",
    areaKanji: "Kanji", areaGrammar: "Grammar", areaListen: "Listening", areaTalk: "Conversation",
    dailyGoal: "Daily goal", goalDone: "Goal reached!", xpToday: "XP today",
    coreLessons: (name, n) => `${name} · ${n} lessons`,
    fromVideo: "From video", fromNVideos: (n) => `From ${n} videos`, dashReview: "Review", reviewTitle: "Review", reviewSub: "Spaced repetition",
    dueCount: (n) => `${n} due`, allCaught: "All caught up!", tapReveal: "Tap to reveal", easy: "Easy", reviewDone: (n) => `Reviewed ${n} words`, nothingDue: "Nothing due right now.",
    levelLabel: "Level", nextReview: "Next review", seenLabel: "Seen", accuracyLabel: "Accuracy", sourcesLabel: "Appears in", watchVideo: "Watch video", dueNow: "due",
    editWord: "Edit word", fExample: "Example sentence (JP)", fExampleEn: "Example sentence (EN)", fRomaji: "Romaji", removeSrc: "Remove source", noSources: "No video sources yet.", savedWord: "Saved",
    alsoIn: "Also in", lesson: "Lesson",
    journal: "Journal", journalEmpty: "No learning history yet.", today: "Today", yesterday: "Yesterday", thisWeek: "This week", older: "Earlier",
    wordsAdded: (n) => `+${n} words`, wordsReviewed: (n) => `Reviewed ${n}`, fromVideos: (n) => `${n} video${n !== 1 ? "s" : ""}`,
    extra: "Extra", numbers: "Numbers & Time",
    practice: "Practice", practiceSub: (n) => `${n} words due`, practiceNone: "Review your weakest words",
    lesson: "Lesson", wordsN: (n) => `${n} words`,
    learn: "Learn", test: "Test", learnFirst: "Learn the words, then test", reviewWords: "Review words",
    learnProgress: (a, b) => `${a} / ${b}`, learnDone: "All words reviewed", startTest: "Start the test",
    check: "Check", cont: "Continue", again: "Again", good: "Got it",
    correct: "Correct", wrong: "Not quite", answerWas: "Answer:", watchCtx: "Watch in context",
    iMeaning: "What does this mean?", iWord: "Which word means this?", iListen: "Listen and choose",
    iType: "Type the reading (romaji or kana)", iFlip: "Tap to flip — self grade",
    typePh: "romaji…", tap: "tap to reveal",
    resPass: "Complete!", resFail: "Almost there",
    accuracy: "Accuracy", words: "Words", xp: "XP", backHome: "Back home", retry: "Retry",
    writeTitle: "Writing practice", writeSub: "Kanji writing with stylus", writePrompt: "Write this word:", writeClear: "Clear", writeShow: "Show answer", writeCorrect: "Correct ✓", writeWrong: "Wrong ✗", writeNext: "Next word", writeDone: "All done!", writeEmpty: "No kanji words to practice.", writeProgress: (a, b) => `${a} / ${b}`, writeHint: "Use stylus or mouse to draw",
    writeStart: "Start practice", writeKanjiN: (n) => `${n} kanji words`,
    writePickTitle: "Choose kanji to practise", writeSelectAll: "All", writeSelectNone: "Clear",
    writeStartN: (n) => `Practise ${n} words →`, writeNoneSelected: "Select at least 1 word",
    writeStep1: "See the hint", writeStep1Sub: "Reading and meaning are shown",
    writeStep2: "Write the kanji", writeStep2Sub: "Draw on the canvas with stylus or mouse",
    writeStep3: "Grade yourself", writeStep3Sub: "Compare with answer → ✓ or ✗",
    strokeOrder: "Stroke order",
    settings: "Settings", language: "Language", theme: "Theme", themePaper: "Paper", themeDark: "Dark", themePencil: "Pencil", themeEink: "E-ink",
    voiceLabel: "Voice", voiceSub: "Pick the most natural voice", voiceAuto: "Auto (best)",
    ttsNeural: "Neural voice (Azure)", ttsNeuralSub: "Natural voice via your proxy", ttsVoice: "Voice", ttsTest: "Test",
    ttsHelp: "See worker/README.md to set up the free proxy.", ttsOk: "Neural voice OK", ttsErr: "Can't connect — using device voice",
    strict: "Strict mode", strictSub: "Running out of hearts ends the lesson",
    sound: "Sound", soundSub: "Answer sound effects",
    reset: "Reset progress", resetSub: "Erase all data", resetConfirm: "Erase all progress?",
    ntNumber: "Numbers", ntTime: "Time", ntCurrency: "Money",
    ntRange: "Range", ntWriting: "Writing", ntBoth: "Both", ntKanji: "Kanji", ntKana: "Kana",
    ntCur: "Currency", ntListen: "Listen", ntNext: "Next", ntReadAloud: "Read this aloud",
    ntRead: "Read", ntListenMode: "Listening", ntListenFill: "Listen and type the number",
    guideTitle: "Reading rules", tag_change: "sound change", tag_irregular: "irregular", tag_keep1: "keeps 一", tag_drop1: "drops 一", tag_two: "2 readings",
    youTyped: "You typed", answerLabel: "Answer",
    setBar: "Set", sets: "Vocabulary sets", chooseSet: "Choose a set to study", current: "In use",
    importBtn: "Import (.apkg / .json)", exportApkg: "Export .apkg", exportJson: "Export .json",
    builtin: "Built-in", deleteSet: "Delete set", deleteSetConfirm: "Delete this set?", restoreBuiltin: "Restore built-in set",
    importing: "Importing…", imported: (n) => `Imported ${n} words`, importFail: "Import failed: ",
    createSet: "Create set", createHelp: "Type or paste a word list (also opens .csv files).",
    createName: "Set name", createFormat: "Per line: word, reading, meaning, kanji, lesson, image(URL) — comma/tab separated",
    createMake: "Create", createEmpty: "No words yet",
    editSet: "Edit set", addWords: "Add words", addBtn: "Add",
    imgHint: "tap the image box to add a picture", imgPrompt: "Paste an image URL (or leave empty and OK to upload)",
    addWord: "Add a word", fWord: "Word", fReading: "Reading", fMeaning: "Meaning", fKanji: "Kanji", fLesson: "Lesson", orPaste: "Or paste a list (CSV)",
    saveWord: "Save", cancelEdit: "Cancel",
    byTag: "By topic",
    imgDrop: "Tap to upload · or paste (⌘/Ctrl+V)", imgAdded: "Image added",
    loading: "Loading…",
  },
  ja: {
    _name: "日本語", brand: "Tomoni 共に",
    dashVocab: "語彙", dashNumbers: "数字と時間", numbersSub: "読む・聞く・通貨", comingSoon: "近日公開",
    areaKanji: "漢字", areaGrammar: "文法", areaListen: "聞き取り", areaTalk: "会話",
    dailyGoal: "今日の目標", goalDone: "目標達成！", xpToday: "今日のXP",
    coreLessons: (name, n) => `${name}・全${n}課`,
    fromVideo: "動画から", fromNVideos: (n) => `${n}本の動画`, dashReview: "復習", reviewTitle: "復習", reviewSub: "間隔反復",
    dueCount: (n) => `${n}枚`, allCaught: "全部完了！", tapReveal: "タップで表示", easy: "かんたん", reviewDone: (n) => `${n}語を復習`, nothingDue: "今は復習する語がありません。",
    levelLabel: "レベル", nextReview: "次回", seenLabel: "回数", accuracyLabel: "正解率", sourcesLabel: "この動画に登場", watchVideo: "動画を見る", dueNow: "今日",
    editWord: "単語を編集", fExample: "例文（JP）", fExampleEn: "例文（EN）", fRomaji: "ローマ字", removeSrc: "削除", noSources: "動画ソースなし", savedWord: "保存しました",
    alsoIn: "他のセットにも", lesson: "課",
    journal: "学習記録", journalEmpty: "まだ履歴がありません。", today: "今日", yesterday: "昨日", thisWeek: "今週", older: "それ以前",
    wordsAdded: (n) => `+${n}語`, wordsReviewed: (n) => `${n}語復習`, fromVideos: (n) => `${n}本`,
    extra: "その他", numbers: "数字と時間",
    practice: "復習", practiceSub: (n) => `${n}語 期限`, practiceNone: "苦手な語を復習",
    lesson: "第", wordsN: (n) => `${n}語`,
    learn: "学ぶ", test: "テスト", learnFirst: "学んでからテスト", reviewWords: "語を見る",
    learnProgress: (a, b) => `${a} / ${b}`, learnDone: "全部見ました", startTest: "テスト開始",
    check: "こたえる", cont: "つづける", again: "もう一度", good: "できた",
    correct: "正解", wrong: "ざんねん", answerWas: "こたえ：", watchCtx: "動画で見る",
    iMeaning: "意味は？", iWord: "この意味の語は？", iListen: "聞いて選ぼう",
    iType: "読みを入力（ローマ字/かな）", iFlip: "タップしてめくる — 自己採点",
    typePh: "ローマ字…", tap: "タップして表示",
    resPass: "クリア！", resFail: "もう少し",
    accuracy: "正答率", words: "語", xp: "XP", backHome: "ホームへ", retry: "もう一度",
    settings: "設定", language: "言語", theme: "テーマ", themePaper: "和紙", themeDark: "ダーク", themePencil: "鉛筆", themeEink: "E-ink",
    voiceLabel: "音声", voiceSub: "自然な音声を選択", voiceAuto: "自動（最適）",
    ttsNeural: "ニューラル音声 (Azure)", ttsNeuralSub: "プロキシ経由の自然な音声", ttsVoice: "音声", ttsTest: "試聴",
    ttsHelp: "設定は worker/README.md を参照（無料）。", ttsOk: "ニューラル音声 OK", ttsErr: "接続できません — 端末の音声を使用",
    strict: "ハードモード", strictSub: "ハートが尽きると終了",
    sound: "効果音", soundSub: "解答時の効果音",
    reset: "進捗リセット", resetSub: "全データ消去", resetConfirm: "進捗を全消去しますか？",
    ntNumber: "数字", ntTime: "時間", ntCurrency: "通貨",
    ntRange: "範囲", ntWriting: "表記", ntBoth: "両方", ntKanji: "漢字", ntKana: "かな",
    ntCur: "通貨", ntListen: "聞く", ntNext: "次へ", ntReadAloud: "声に出して読もう",
    ntRead: "読む", ntListenMode: "聞き取り", ntListenFill: "聞いて数字を入力",
    guideTitle: "読み方", tag_change: "音便", tag_irregular: "不規則", tag_keep1: "一あり", tag_drop1: "一なし", tag_two: "2通り",
    youTyped: "入力", answerLabel: "こたえ",
    setBar: "セット", sets: "単語セット", chooseSet: "学習するセットを選択", current: "使用中",
    importBtn: "読み込み (.apkg / .json)", exportApkg: ".apkg 書き出し", exportJson: ".json 書き出し",
    builtin: "内蔵", deleteSet: "セット削除", deleteSetConfirm: "このセットを削除？", restoreBuiltin: "内蔵セットを復元",
    importing: "読み込み中…", imported: (n) => `${n}語を読み込みました`, importFail: "読み込み失敗: ",
    createSet: "セット作成", createHelp: "単語リストを入力/貼り付け（.csv も可）。",
    createName: "セット名", createFormat: "1行: 単語, 読み, 意味, 漢字, 課, 画像(URL)（カンマ/タブ区切り）",
    createMake: "作成", createEmpty: "単語がありません",
    editSet: "セット編集", addWords: "単語を追加", addBtn: "追加",
    imgHint: "画像枠をタップで追加", imgPrompt: "画像URLを貼り付け（空のままOKでアップロード）",
    addWord: "単語を追加", fWord: "単語", fReading: "読み", fMeaning: "意味", fKanji: "漢字", fLesson: "課", orPaste: "または一覧を貼り付け（CSV）",
    saveWord: "保存", cancelEdit: "キャンセル",
    byTag: "トピック別",
    imgDrop: "タップでアップロード・⌘/Ctrl+Vで貼り付け", imgAdded: "画像を追加しました",
    loading: "読み込み中…",
    writeTitle: "書き練習", writeSub: "漢字を書いて覚えよう", writePrompt: "この単語を書いてみよう：", writeClear: "消去", writeShow: "こたえを見る", writeCorrect: "正解 ✓", writeWrong: "まちがい ✗", writeNext: "次の単語", writeDone: "全部完了！", writeEmpty: "漢字の単語がありません。", writeProgress: (a, b) => `${a} / ${b}`, writeHint: "スタイラスまたはマウスで書いてください",
    writeStart: "練習を始める", writeKanjiN: (n) => `${n}語の漢字`,
    writeStep1: "ヒントを見る", writeStep1Sub: "読みと意味が表示されます",
    writeStep2: "漢字を書く", writeStep2Sub: "スタイラスまたはマウスで書きます",
    writeStep3: "自己採点", writeStep3Sub: "こたえと比べて ✓ または ✗ を選ぶ",
    strokeOrder: "書き順",
    writePickTitle: "書く漢字を選ぶ", writeSelectAll: "全選択", writeSelectNone: "解除",
    writeStartN: (n) => `${n}語を練習 →`, writeNoneSelected: "1語以上選んでください",
  },
};
let LANG = "vi";
function t(key, ...a) { const v = (I18N[LANG] && I18N[LANG][key]) ?? I18N.en[key] ?? key; return typeof v === "function" ? v(...a) : v; }

const L3 = (vi, en, ja) => (LANG === "ja" ? ja : LANG === "en" ? en : vi);

/* ------------------------------------------------------------------- state */
const SKEY = "jl-state-v1";
// History entry shape: { added: [wordId], reviewed: [wordId], videoIds: [youtubeId] }
// All-time, keyed by YYYY-MM-DD. Grows indefinitely (small — just numbers + ids).
const DEFAULT_STATE = () => ({
  progress: {}, lessons: {}, kanji: {}, lastLesson: null,
  stats: { streak: 0, lastStudied: null, xp: 0, dailyXp: 0, dailyDate: null, dailyGoal: 40, history: {} },
  settings: { reviewScope: null, tagFilter: {}, lang: "vi", strict: false, sound: true, voice: null, ttsOn: false, ttsUrl: "", azVoice: "ja-JP-NanamiNeural" },
});
let S = load();
function load() { try { const r = JSON.parse(localStorage.getItem(SKEY)); if (r && r.progress) return Object.assign(DEFAULT_STATE(), r); } catch {} return DEFAULT_STATE(); }
function save() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch {} }

// Theme (paper = Tomoni's native look, dark = Lumina's palette). Shared key name
// with lumina so the choice feels consistent across the two apps.
const THEMES = ["paper", "dark", "pencil", "eink"];
let THEME = (typeof document !== "undefined" && document.documentElement.getAttribute("data-theme")) || "paper";
function setTheme(x) {
  THEME = THEMES.includes(x) ? x : "paper";
  try { localStorage.setItem("lifeos-theme", THEME); } catch {}
  document.documentElement.setAttribute("data-theme", THEME);
  if (location.hash.replace(/^#\/?/, "") === "settings") renderSettings();
}

/* --------------------------------------------------------------------- SRS */
const DAY = 86400000;
const BOX_DAYS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
const now = () => Date.now();
function srsUpdate(id, correct) {
  const p = S.progress[id] || { box: 0, due: 0, seen: 0, correct: 0, wrong: 0 };
  p.seen++;
  if (correct) { p.correct++; p.box = Math.min(5, (p.box || 0) + 1); }
  else { p.wrong++; p.box = 1; }
  p.due = now() + BOX_DAYS[p.box] * DAY;
  S.progress[id] = p;
}
// Three-grade update for the flip-card review: again resets, good +1 box, easy +2.
function srsGrade(id, grade) {
  const p = S.progress[id] || { box: 0, due: 0, seen: 0, correct: 0, wrong: 0 };
  p.seen++;
  if (grade === "again") { p.wrong++; p.box = 1; }
  else if (grade === "easy") { p.correct++; p.box = Math.min(5, (p.box || 0) + 2); }
  else { p.correct++; p.box = Math.min(5, (p.box || 0) + 1); }
  p.due = now() + BOX_DAYS[p.box] * DAY;
  S.progress[id] = p;
  historyReviewWord(id);
  save();
}
const isDue = (id) => { const p = S.progress[id]; return p && p.due <= now(); };

const todayStr = () => new Date().toISOString().slice(0, 10);
function registerStudyDay() {
  const today = todayStr(); if (S.stats.lastStudied === today) return;
  const y = new Date(Date.now() - DAY).toISOString().slice(0, 10);
  S.stats.streak = S.stats.lastStudied === y ? S.stats.streak + 1 : 1;
  S.stats.lastStudied = today;
}
function addXp(n) { const today = todayStr(); if (S.stats.dailyDate !== today) { S.stats.dailyDate = today; S.stats.dailyXp = 0; } S.stats.xp += n; S.stats.dailyXp += n; }

function historyDay() {
  if (!S.stats.history) S.stats.history = {};
  const d = todayStr();
  if (!S.stats.history[d]) S.stats.history[d] = { added: [], reviewed: [], videoIds: [] };
  return S.stats.history[d];
}
function historyAddWord(wordId) {
  const h = historyDay();
  if (!h.added.includes(wordId)) h.added.push(wordId);
  save();
}
function historyReviewWord(wordId) {
  const h = historyDay();
  if (!h.reviewed.includes(wordId)) h.reviewed.push(wordId);
  save();
}
function historyAddVideo(sourceUri) {
  if (!sourceUri || !window.LifeOSLink) return;
  const p = window.LifeOSLink.parseLuminaUri(sourceUri);
  if (!p || !p.videoId) return;
  const h = historyDay();
  if (!h.videoIds.includes(p.videoId)) { h.videoIds.push(p.videoId); save(); }
}

/* -------------------------------------------------------------- vocab sets */
// Bundled sets = committed in the repo (data/bundled.js → window.BUNDLED_SETS).
// Updating/adding one = commit a file + git push; every user gets it. No DB.
function bundledSets() {
  if (Array.isArray(window.BUNDLED_SETS) && window.BUNDLED_SETS.length) return window.BUNDLED_SETS;
  return [{ id: "minna", name: "Minna no Nihongo N5", words: window.VOCAB_DATA || [] }]; // fallback
}
const bundledById = (id) => bundledSets().find((s) => s.id === id);
const DEFAULT_SET_ID = () => (bundledSets()[0] || {}).id || "minna";
const SETS_KEY = "jl-sets-v1";
let SETSREG = loadSetsReg();
function loadSetsReg() { try { const r = JSON.parse(localStorage.getItem(SETS_KEY)); if (r && r.active) { r.custom ||= []; r.hiddenBundled ||= []; return r; } } catch {} return { active: null, custom: [], hiddenBundled: [] }; }
function saveSetsReg() { try { localStorage.setItem(SETS_KEY, JSON.stringify(SETSREG)); } catch {} }
const activeSetId = () => SETSREG.active || DEFAULT_SET_ID();
function activeSetName() {
  const id = activeSetId();
  return (bundledById(id) || SETSREG.custom.find((s) => s.id === id) || {}).name || "—";
}

/* Custom set payload storage.
 * IndexedDB is blocked/hangs on file:// (double-click), so fall back to
 * localStorage there (and whenever IndexedDB is unavailable). */
const USE_LS = location.protocol === "file:" || !window.indexedDB;
const LS_SET = (k) => "jl-set-" + k;
function idbOpen() { return new Promise((res, rej) => { const r = indexedDB.open("jl", 1); r.onupgradeneeded = () => r.result.createObjectStore("sets"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbPut(k, v) {
  if (USE_LS) { try { localStorage.setItem(LS_SET(k), JSON.stringify(v)); return; } catch (e) { throw new Error("storage full (try smaller images)"); } }
  const d = await idbOpen(); return new Promise((res, rej) => { const tx = d.transaction("sets", "readwrite"); tx.objectStore("sets").put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
}
async function idbGet(k) {
  if (USE_LS) { try { return JSON.parse(localStorage.getItem(LS_SET(k))); } catch { return null; } }
  const d = await idbOpen(); return new Promise((res, rej) => { const tx = d.transaction("sets", "readonly"); const q = tx.objectStore("sets").get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function idbDel(k) {
  if (USE_LS) { localStorage.removeItem(LS_SET(k)); return; }
  const d = await idbOpen(); return new Promise((res, rej) => { const tx = d.transaction("sets", "readwrite"); tx.objectStore("sets").delete(k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
}

/* -------------------------------------------------------------------- data */
let VOCAB = [], BY_LESSON = {}, BY_TAG = {}; const LESSONS = [], TAGS = [];
async function loadVocab() {
  const id = activeSetId();
  const bundled = bundledById(id);
  if (bundled) VOCAB = bundled.words || [];
  else {
    const s = await idbGet(id).catch(() => null);
    if (s && s.words && s.words.length) VOCAB = s.words;
    else { SETSREG.active = DEFAULT_SET_ID(); saveSetsReg(); VOCAB = (bundledById(activeSetId()) || {}).words || []; }
  }
  if (!VOCAB.length) throw new Error("vocab data missing — run: node convert.js");
  BY_LESSON = {}; BY_TAG = {};
  for (const w of VOCAB) {
    (BY_LESSON[w.lesson] ||= []).push(w);
    for (const tag of (w.tags || [])) (BY_TAG[tag] ||= []).push(w);
  }
  LESSONS.length = 0; TAGS.length = 0;
  for (const k of Object.keys(BY_LESSON).map(Number).sort((a, b) => a - b)) LESSONS.push(k);
  for (const tag of Object.keys(BY_TAG).sort()) TAGS.push(tag);
}

/* ---------------------------------------------- lazy libraries (import/export) */
function loadScript(src) { return new Promise((res, rej) => { if ([...document.scripts].some((s) => s.src.includes(src))) return res(); const s = document.createElement("script"); s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error("Cannot load " + src)); document.head.appendChild(s); }); }
let SQLp = null;
async function getSQL() { await loadScript("lib/sql-asm.js"); SQLp ||= window.initSqlJs(); return SQLp; }
async function getZip() { await loadScript("lib/fflate.min.js"); return window.fflate; }

/* ------------------------------------------------------- import helpers */
const stripHtml = (s) => (s == null ? "" : String(s)).replace(/<br\s*\/?>(?!$)/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const PLACEHOLDER = /^(n[\/_ ]?a|none|null|-|—)$/i;
const cleanField = (s) => { const t = stripHtml(s); return PLACEHOLDER.test(t) ? "" : t; };
function lessonFromDeck(name, fallbackMap) {
  if (!name) return fallbackMap.get("") || 0;
  const m = name.match(/lesson[\s\-_]*(\d+)/i) || name.match(/(\d+)\s*課/) || name.match(/(\d{1,3})/);
  if (m) return parseInt(m[1], 10);
  if (!fallbackMap.has(name)) fallbackMap.set(name, fallbackMap.size + 1);
  return fallbackMap.get(name);
}
function mapNote(fields, vals) {
  const find = (names) => { for (const want of names) { const i = fields.findIndex((f) => f.toLowerCase().replace(/[_\s-]/g, "").includes(want)); if (i >= 0 && cleanField(vals[i])) return cleanField(vals[i]); } return ""; };
  // MSK (our deck) special case
  if (fields.includes("Front") && fields.includes("English")) {
    const word = cleanField(vals[fields.indexOf("Front")]);
    if (!word) return null;
    return { word, kanji: cleanField(vals[fields.indexOf("Kanji")] || ""), reading: word, romaji: cleanField(vals[fields.indexOf("Romaji")] || ""), meaning_en: cleanField(vals[fields.indexOf("English")] || ""), picture: null, audio: null, example: { jp: "", en: "", romaji: "", audio: null }, forms: {} };
  }
  // generic
  const word = find(["front", "expression", "word", "vocab", "term", "japanese", "kanji"]) || cleanField(vals[0]);
  if (!word) return null;
  const reading = find(["reading", "kana", "furigana", "yomi", "pronun"]);
  const meaning = find(["meaning", "english", "translation", "definition", "sense", "back", "vietnamese", "nghia"]) || cleanField(vals[1]) || "";
  return { word, kanji: find(["kanji"]), reading: reading || word, romaji: find(["romaji", "roma", "latin"]), meaning_en: meaning, picture: null, audio: null, example: { jp: find(["sentence", "example"]), en: "", romaji: "", audio: null }, forms: {} };
}
async function parseApkgWords(arrayBuffer) {
  const [SQL, zip] = await Promise.all([getSQL(), getZip()]);
  const files = zip.unzipSync(new Uint8Array(arrayBuffer));
  const dbName = files["collection.anki21"] ? "collection.anki21" : (files["collection.anki2"] ? "collection.anki2" : null);
  if (!dbName) throw new Error("Not a valid .apkg (no collection database)");
  const db = new SQL.Database(files[dbName]);
  const col = db.exec("SELECT models, decks FROM col")[0].values[0];
  const models = JSON.parse(col[0]), decks = JSON.parse(col[1]);
  const deckName = {}; for (const d of Object.values(decks)) deckName[d.id] = d.name;
  const modelFields = {}; for (const [mid, m] of Object.entries(models)) modelFields[mid] = m.flds.map((f) => f.name);
  const rows = db.exec("SELECT n.id, n.flds, n.mid, MIN(c.did) FROM notes n JOIN cards c ON c.nid=n.id GROUP BY n.id");
  if (!rows.length) throw new Error("No notes found in deck");
  const fallbackMap = new Map(), words = [];
  for (const [id, flds, mid, did] of rows[0].values) {
    const fields = modelFields[mid] || [];
    const vals = String(flds).split("\x1f");
    const mapped = mapNote(fields, vals);
    if (mapped) words.push({ id, lesson: lessonFromDeck(deckName[did], fallbackMap), ...mapped });
  }
  words.sort((a, b) => a.lesson - b.lesson || a.id - b.id);
  return words;
}
// Parse typed/pasted/CSV rows into words. Columns: word, reading, meaning, kanji, lesson.
// Separator auto-detected (tab, comma, or semicolon). A header row is skipped.
function parseWords(text) {
  const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const words = [];
  const base = Date.now();
  lines.forEach((line, i) => {
    const delim = line.includes("\t") ? "\t" : (line.includes(",") ? "," : ";");
    const cols = line.split(delim).map((c) => c.trim().replace(/^"|"$/g, ""));
    if (i === 0) { const low = cols.map((c) => c.toLowerCase()); if (low.some((c) => ["word", "từ", "reading", "kana", "meaning", "nghĩa", "nghia"].includes(c))) return; }
    const [word, reading, meaning, kanji, lesson, image] = cols;
    if (!word) return;
    words.push({ id: base * 1000 + words.length, lesson: parseInt(lesson, 10) || 1, word, kanji: kanji || "", reading: reading || word, romaji: "", meaning_en: meaning || "", picture: image || null, audio: null, example: { jp: "", en: "", audio: null }, forms: {} });
  });
  return words;
}
async function saveCustomSet(name, words) {
  if (!words.length) throw new Error("No words found");
  const id = "set_" + Date.now();
  await idbPut(id, { id, name: name || "My set", words });
  SETSREG.custom.push({ id, name: name || "My set", count: words.length, lessons: new Set(words.map((w) => w.lesson)).size, createdAt: Date.now() });
  saveSetsReg();
  return { id, count: words.length };
}
async function importSetFromFile(file) {
  const name = file.name.replace(/\.(apkg|json|csv|txt|tsv)$/i, "");
  let words;
  if (/\.json$/i.test(file.name)) {
    const arr = JSON.parse(await file.text());
    words = (Array.isArray(arr) ? arr : arr.words || []).map((w, i) => ({ id: w.id || Date.now() + i, lesson: w.lesson || 1, word: w.word, kanji: w.kanji || "", reading: w.reading || w.word, romaji: w.romaji || "", meaning_en: w.meaning_en || w.meaning || "", picture: null, audio: null, example: w.example || { jp: "", en: "", audio: null }, forms: w.forms || {}, source: w.source || null })).filter((w) => w.word);
  } else if (/\.(csv|txt|tsv)$/i.test(file.name)) {
    words = parseWords(await file.text());
  } else {
    words = await parseApkgWords(await file.arrayBuffer());
  }
  return saveCustomSet(name, words);
}

/* ------------------------------------------------------- export */
function downloadBlob(blob, filename) { const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
function exportJson() { downloadBlob(new Blob([JSON.stringify(VOCAB)], { type: "application/json" }), activeSetName().replace(/\s+/g, "_") + ".json"); }

function sha1hex(str) {
  function rol(n, s) { return (n << s) | (n >>> (32 - s)); }
  const bytes = unescape(encodeURIComponent(str));
  const words = []; for (let i = 0; i < bytes.length; i++) words[i >> 2] |= bytes.charCodeAt(i) << (24 - (i % 4) * 8);
  words[bytes.length >> 2] |= 0x80 << (24 - (bytes.length % 4) * 8);
  words[((bytes.length + 8 >> 6) + 1) * 16 - 1] = bytes.length * 8;
  let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
  for (let i = 0; i < words.length; i += 16) {
    const w = []; for (let j = 0; j < 16; j++) w[j] = words[i + j] | 0;
    for (let j = 16; j < 80; j++) w[j] = rol(w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16], 1);
    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let j = 0; j < 80; j++) {
      let f, k;
      if (j < 20) { f = (b & c) | (~b & d); k = 0x5A827999; }
      else if (j < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
      else if (j < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
      else { f = b ^ c ^ d; k = 0xCA62C1D6; }
      const tmp = (rol(a, 5) + f + e + k + w[j]) | 0; e = d; d = c; c = rol(b, 30); b = a; a = tmp;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
  }
  return [h0, h1, h2, h3, h4].map((n) => (n >>> 0).toString(16).padStart(8, "0")).join("");
}
async function exportApkg() {
  const [SQL, zip] = await Promise.all([getSQL(), getZip()]);
  const db = new SQL.Database();
  db.run(`CREATE TABLE col (id integer primary key,crt integer,mod integer,scm integer,ver integer,dty integer,usn integer,ls integer,conf text,models text,decks text,dconf text,tags text);
    CREATE TABLE notes (id integer primary key,guid text,mid integer,mod integer,usn integer,tags text,flds text,sfld text,csum integer,flags integer,data text);
    CREATE TABLE cards (id integer primary key,nid integer,did integer,ord integer,mod integer,usn integer,type integer,queue integer,due integer,ivl integer,factor integer,reps integer,lapses integer,left integer,odue integer,odid integer,flags integer,data text);
    CREATE TABLE revlog (id integer primary key,cid integer,usn integer,ease integer,ivl integer,lastIvl integer,factor integer,time integer,type integer);
    CREATE TABLE graves (usn integer,oid integer,type integer);`);
  const nowMs = Date.now(), nowS = Math.floor(nowMs / 1000);
  const mid = 1000000001, did = 1000000002;
  const model = { id: String(mid), name: "JL Export", type: 0, mod: nowS, usn: -1, sortf: 0, did, tmpls: [{ name: "Card 1", ord: 0, qfmt: "{{Front}}", afmt: "{{FrontSide}}\n\n<hr id=answer>\n\n{{Back}}", did: null, bqfmt: "", bafmt: "" }], flds: [{ name: "Front", ord: 0, sticky: false, rtl: false, font: "Arial", size: 20 }, { name: "Back", ord: 1, sticky: false, rtl: false, font: "Arial", size: 20 }], css: ".card{font-family:serif;font-size:22px;text-align:center;color:#111;background:#fff}", latexPre: "", latexPost: "", req: [[0, "any", [0]]], tags: [], vers: [] };
  const decks = { "1": { id: 1, name: "Default", mod: nowS, usn: -1, lrnToday: [0, 0], revToday: [0, 0], newToday: [0, 0], timeToday: [0, 0], collapsed: true, browserCollapsed: true, desc: "", dyn: 0, conf: 1, extendNew: 0, extendRev: 0 }, [did]: { id: did, name: activeSetName(), mod: nowS, usn: -1, lrnToday: [0, 0], revToday: [0, 0], newToday: [0, 0], timeToday: [0, 0], collapsed: false, browserCollapsed: false, desc: "", dyn: 0, conf: 1, extendNew: 10, extendRev: 50 } };
  const dconf = { "1": { id: 1, name: "Default", mod: 0, usn: 0, maxTaken: 60, autoplay: true, timer: 0, replayq: true, new: { bury: true, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 7], order: 1, perDay: 20, separate: true }, rev: { bury: true, ease4: 1.3, fuzz: 0.05, ivlFct: 1, maxIvl: 36500, minSpace: 1, perDay: 200 }, lapse: { delays: [10], leechAction: 0, leechFails: 8, minInt: 1, mult: 0 } } };
  const conf = { nextPos: 1, estTimes: true, activeDecks: [did], sortType: "noteFld", timeLim: 0, sortBackwards: false, addToCur: true, curDeck: did, newBury: true, newSpread: 0, dueCounts: true, curModel: String(mid), collapseTime: 1200 };
  db.run("INSERT INTO col VALUES (1,?,?,?,11,0,0,0,?,?,?,?,'')", [nowS, nowMs, nowMs, JSON.stringify(conf), JSON.stringify({ [mid]: model }), JSON.stringify(decks), JSON.stringify(dconf)]);
  const ins = db.prepare("INSERT INTO notes VALUES (?,?,?,?,-1,'',?,?,?,0,'')");
  const insc = db.prepare("INSERT INTO cards VALUES (?,?,?,0,?,-1,0,0,?,0,0,0,0,0,0,0,0,'')");
  let nid = nowMs, cid = nowMs + 500000, pos = 0;
  for (const w of VOCAB) {
    const front = `${w.kanji || w.word}${w.reading && w.reading !== (w.kanji || w.word) ? "<br><small>" + w.reading + "</small>" : ""}`;
    const back = `${w.meaning_en || ""}${w.romaji ? "<br><small>" + w.romaji + "</small>" : ""}`;
    const sfld = stripHtml(front);
    const flds = front + "\x1f" + back;
    const guid = Math.random().toString(36).slice(2, 12);
    const csum = parseInt(sha1hex(sfld).slice(0, 8), 16);
    ins.run([nid, guid, mid, nowS, flds, sfld, csum]);
    insc.run([cid, nid, did, nowS, pos]);
    nid++; cid++; pos++;
  }
  ins.free(); insc.free();
  const data = db.export();
  const apkg = zip.zipSync({ "collection.anki2": data, "media": window.fflate.strToU8("{}") });
  downloadBlob(new Blob([apkg], { type: "application/octet-stream" }), activeSetName().replace(/\s+/g, "_") + ".apkg");
}

/* --------------------------------------------------------------- utilities */
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const esc = (s) => (s == null ? "" : String(s)).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const normalize = (s) => (s || "").toLowerCase().normalize("NFKC").replace(/[\s　.,!?。、ー~'’"\-]/g, "");
// Bundled media is served from /media; custom sets store full URLs or data: URIs.
const picSrc = (p) => (/^(https?:|data:|blob:)/i.test(p || "") ? p : "media/" + p);

/* genkō hero */
function genkoCells(text, sm) { return `<div class="cells">${[...String(text)].map((c) => `<span class="cell${sm ? " sm" : ""}">${esc(c)}</span>`).join("")}</div>`; }
// Only Japanese characters belong in the manuscript squares. Vocab fields
// sometimes carry an English gloss/annotation — pull that out of the cells.
const JP_CHAR = /[぀-ヿ㐀-鿿ｦ-ﾟ々ー〜ヶ0-9０-９]/;
const EDGE_PUNCT = /^[\s（）()[\]{}・:;,.\-–—~～"'’]+|[\s（）()[\]{}・:;,.\-–—~～"'’]+$/g;
function splitJp(s) {
  s = (s || "").trim();
  // Pull parenthetical annotations out of the cells first (English or Japanese).
  const parens = [];
  const base = s.replace(/[（(][^（）()]*[）)]/g, (m) => { parens.push(m.slice(1, -1).trim()); return " "; });
  const hero = [...base].filter((c) => JP_CHAR.test(c)).join("");
  const leftover = base.replace(/[぀-ヿ㐀-鿿ｦ-ﾟ々ー〜ヶ・0-9０-９]/g, "").replace(/\s+/g, " ").trim().replace(EDGE_PUNCT, "");
  const note = [leftover, ...parens].filter(Boolean).join(" · ").replace(EDGE_PUNCT, "").trim();
  return { hero: hero || s, note };
}
function genkoHero({ hero, ruby, annot, rubyHidden, ink, sm, note }) {
  return `<div class="genko${ink ? " inkin" : ""}">
    ${ruby != null && ruby !== "" ? `<div class="ruby${rubyHidden ? " hidden" : ""}">${esc(ruby)}</div>` : `<div class="ruby"></div>`}
    ${genkoCells(hero, sm)}
    ${note ? `<div class="hero-note">${esc(note)}</div>` : ""}
    ${annot != null && annot !== "" ? `<div class="annot">${esc(annot)}</div>` : ""}
  </div>`;
}
// vocab word -> hero (kanji if present else kana, Japanese only) + furigana reading
function wordHero(w, { rubyHidden, ink } = {}) {
  const hasKanji = w.kanji && w.kanji !== w.word;
  const main = splitJp(hasKanji ? w.kanji : w.word);
  const ruby = hasKanji ? splitJp(w.reading).hero : "";
  return genkoHero({ hero: main.hero, ruby, annot: null, rubyHidden, ink, note: main.note });
}
// Inline kanji + furigana for compact spots (answer choices, word lists).
// Kana-only words render plainly; kanji words get a <ruby> so learners can
// always read them.
function rubyJp(w, cls) {
  const hasKanji = w.kanji && w.kanji !== w.word && w.kanji !== w.reading;
  if (!hasKanji) return `<span class="${cls}">${esc(w.kanji || w.word)}</span>`;
  return `<ruby class="${cls}">${esc(splitJp(w.kanji).hero)}<rt>${esc(splitJp(w.reading).hero)}</rt></ruby>`;
}
const choiceJp = (w) => rubyJp(w, "jp");

/* ------------------------------------------------------------------- audio */
let AC = null;
function beep(ok) {
  if (!S.settings.sound) return;
  try {
    AC ||= new (window.AudioContext || window["webkitAudioContext"])();
    const o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
    o.type = "sine"; const t0 = AC.currentTime;
    if (ok) { o.frequency.setValueAtTime(620, t0); o.frequency.setValueAtTime(840, t0 + 0.09); }
    else { o.frequency.setValueAtTime(210, t0); o.frequency.setValueAtTime(150, t0 + 0.12); }
    g.gain.setValueAtTime(0.1, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    o.start(t0); o.stop(t0 + 0.24);
  } catch {}
}
let curAudio = null;
// Return the best Japanese text to speak: prefer reading (hiragana) if it
// contains Japanese characters, then kanji, then word — never romaji.
function jaText(w) {
  const hasJa = (s) => /[぀-ヿ一-鿿]/.test(s || "");
  if (hasJa(w.reading)) return w.reading;
  if (hasJa(w.kanji))   return w.kanji;
  if (hasJa(w.word))    return w.word;
  return w.reading || w.word || ""; // fallback (should not happen for bundled vocab)
}
function playWord(w) {
  try {
    if (curAudio) { curAudio.pause(); curAudio = null; }
    const text = jaText(w);
    if (w.audio) { curAudio = new Audio("media/" + w.audio); curAudio.play().catch(() => speakJa(text)); }
    else speakJa(text);
  } catch { speakJa(jaText(w)); }
}
let jaVoice = null, jaVoices = [];
// Prefer the most natural-sounding Japanese voice available on the device.
function rankVoice(v) {
  const n = (v.name + " " + (v.voiceURI || "")).toLowerCase();
  let s = 0;
  if (/natural|neural|premium|enhanced/.test(n)) s += 12;
  if (/google/.test(n)) s += 7;
  if (/online/.test(n)) s += 5;
  if (/nanami|keita|kyoko|o-?ren|otoya|mizuki|siri/.test(n)) s += 4;
  if (/haruka|ayumi|sayaka|ichiro/.test(n)) s += 2;
  if (v.localService) s += 1;
  return s;
}
function pickBestVoice() {
  if (!("speechSynthesis" in window)) return;
  jaVoices = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith("ja"));
  const chosen = S.settings.voice && jaVoices.find((v) => (v.voiceURI || v.name) === S.settings.voice);
  jaVoice = chosen || jaVoices.slice().sort((a, b) => rankVoice(b) - rankVoice(a))[0] || null;
}
function initVoices() {
  if (!("speechSynthesis" in window)) return;
  pickBestVoice();
  speechSynthesis.onvoiceschanged = pickBestVoice;
}
// Chrome/Safari bug: cancel() right before speak() can leave the engine stuck
// in a "paused" state, so it only ever speaks once. Resume + a tiny defer fixes it.
function speakLocal(text) {
  if (!("speechSynthesis" in window) || !text) return;
  const synth = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP"; u.rate = 0.85; if (jaVoice) u.voice = jaVoice;
  try {
    // Speak immediately while we're still inside the user gesture (desktop
    // browsers block speech started from a deferred/async context). Only when
    // something is already playing do we cancel + briefly defer (Chrome bug).
    if (synth.speaking || synth.pending) {
      synth.cancel();
      setTimeout(() => { try { synth.resume(); synth.speak(u); } catch {} }, 60);
    } else {
      synth.resume(); synth.speak(u);
    }
  } catch {}
}

// Natural neural voice via the Azure proxy Worker (see worker/README.md).
// Falls back to the device voice on any failure, so it never breaks offline.
const ttsCache = new Map(); // "voice|text" -> object URL
async function remoteTTS(text) {
  const base = (S.settings.ttsUrl || "").trim();
  if (!S.settings.ttsOn || !base || !text) return false;
  const voice = S.settings.azVoice || "ja-JP-NanamiNeural";
  const key = voice + "|" + text;
  try {
    let objUrl = ttsCache.get(key);
    if (!objUrl) {
      const u = base + (base.includes("?") ? "&" : "?") + "text=" + encodeURIComponent(text) + "&voice=" + encodeURIComponent(voice);
      const r = await fetch(u);
      if (!r.ok) throw new Error("tts " + r.status);
      const blob = await r.blob();
      if (!blob.size || !/audio|mpeg|octet/.test(blob.type || "audio")) { /* still try */ }
      objUrl = URL.createObjectURL(blob);
      ttsCache.set(key, objUrl);
    }
    try { if (curAudio) curAudio.pause(); } catch {}
    if ("speechSynthesis" in window) try { speechSynthesis.cancel(); } catch {}
    curAudio = new Audio(objUrl);
    await curAudio.play();
    return true;
  } catch (e) { console.warn("remoteTTS failed, using device voice", e); return false; }
}
function speakJa(text) {
  if (!text) return;
  // When the neural proxy is off (default), speak synchronously so it stays
  // inside the click's user-gesture (desktop requirement). Only the remote
  // path (which is inherently async anyway) goes through a promise.
  if (S.settings.ttsOn && (S.settings.ttsUrl || "").trim()) {
    remoteTTS(text).then((ok) => { if (!ok) speakLocal(text); });
  } else {
    speakLocal(text);
  }
}

/* ------------------------------------------------------------------- toast */
let toastT = null;
function toast(msg) { const el = document.getElementById("toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 1800); }

/* ------------------------------------------------------------------ router */
const app = () => document.getElementById("app");
function go(h) { location.hash = h; }
// Contextual back: remember visited routes, return to the previous one (fallback if none).
const NAV = [];
function navTrack() {
  const h = location.hash.replace(/^#/, "") || "/";
  if (NAV[NAV.length - 1] !== h) { NAV.push(h); if (NAV.length > 60) NAV.shift(); }
}
function goBack(fallback = "/") {
  NAV.pop();
  go(NAV[NAV.length - 1] || fallback);
}

function cycleTheme() {
  const next = { paper: "dark", dark: "eink", eink: "pencil", pencil: "paper" };
  setTheme(next[THEME] || "paper");
  const btn = document.getElementById("topbarThemeBtn");
  if (btn) btn.textContent = THEME_ICON[THEME] || "◑";
}
const THEME_ICON = { paper: "☀", dark: "●", eink: "◻", pencil: "✏" };

function route() {
  navTrack();
  const h = location.hash.replace(/^#/, "") || "/";
  let m;
  if ((m = h.match(/^\/lesson\/(-?\d+)$/))) return renderIntro(parseInt(m[1], 10));
  if ((m = h.match(/^\/learn\/(-?\d+)$/))) return renderLearn(parseInt(m[1], 10));
  if ((m = h.match(/^\/quiz\/(-?\d+)$/))) return startQuiz({ type: "lesson", lesson: parseInt(m[1], 10) });
  if ((m = h.match(/^\/tag\/(.+)$/))) return renderTagIntro(decodeURIComponent(m[1]));
  if ((m = h.match(/^\/quiz-tag\/(.+)$/))) return startQuiz({ type: "tag", tag: decodeURIComponent(m[1]) });
  if (h === "/practice") return startQuiz({ type: "practice" });
  if (h === "/numbers") return renderNumbers();
  if (h === "/sets") return renderSets();
  if (h === "/create") return renderCreate();
  if ((m = h.match(/^\/edit\/(.+)$/))) return renderEditSet(m[1]);
  if (h === "/settings") return renderSettings();
  if (h === "/review") return renderReview();
  if (h === "/write") return renderWriteIntro();
  if (h === "/write-session") return WRT ? renderWriteSession() : renderWriteIntro();
  if (h === "/kanji") return renderKanjiHub();
  if (h === "/kanji-lessons") return renderKanjiLessons();
  if ((m = h.match(/^\/kanji-lesson\/(-?\d+)$/))) return renderKanjiLesson(parseInt(m[1], 10));
  if ((m = h.match(/^\/kanji-group\/(.+)$/))) return renderKanjiGroup(decodeURIComponent(m[1]));
  if ((m = h.match(/^\/kanji-detail\/(.+)$/))) return renderKanjiDetail(decodeURIComponent(m[1]));
  if (h === "/journal") return renderJournal();
  if ((m = h.match(/^\/word\/(.+)$/))) return renderVocabDetail(decodeURIComponent(m[1]));
  if ((m = h.match(/^\/word-edit\/(.+)$/))) return renderVocabEdit(decodeURIComponent(m[1]));
  if (h === "/vocab") return renderSets();   // vocab entry = set list first
  if (h === "/lessons") return renderLessons(); // chosen set's lesson path
  return renderHub();
}

/* ----------------------------------------------------------- lesson helpers */
function lessonMastery(no) { const ws = BY_LESSON[no] || []; if (!ws.length) return 0; let s = 0; for (const w of ws) s += Math.min(S.progress[w.id]?.box || 0, 5) / 5; return Math.round((s / ws.length) * 100); }
function lessonDue(no) { return (BY_LESSON[no] || []).filter((w) => isDue(w.id)).length; }
const lkey = (no) => activeSetId() + ":" + no;
function lessonCrown(no) { return S.lessons[lkey(no)]?.crown || 0; }
function allDue() { return VOCAB.filter((w) => isDue(w.id)); }

/* ---------------------------------------------------------- headers */
function hubHeader() {
  const streak = S.stats.streak || 0, xp = S.stats.xp || 0;
  return `<div class="dash"><div class="dash-bar">
      <span class="brand">${ICON.seal}${t("brand")}</span>
      <span class="spacer"></span>
      <span class="stat streak">${ICON.streak}${streak}</span>
      <span class="stat xp">${ICON.xp}${xp}</span>
      <button class="icon-btn" id="settingsBtn" aria-label="settings">${ICON.settings}</button>
    </div></div>`;
}
function bindHub() { const s = document.getElementById("settingsBtn"); if (s) s.onclick = () => go("/settings"); }
// bindBack is kept as a no-op — back routes are now baked into topbarMin's inline onclick.
function bindBack() {}
function topbarMin(title, back = "/") {
  return `<div class="topbar-min"><button class="icon-btn" aria-label="back" onclick="goBack('${back}')">${ICON.back}</button><span class="title">${esc(title)}</span><span class="spacer"></span><button class="icon-btn topbar-theme-btn" aria-label="theme" onclick="cycleTheme()" id="topbarThemeBtn">${THEME_ICON[THEME] || "◑"}</button></div>`;
}

/* -------------------------------------------------------------------- HUB (home) */
function vocabSub() {
  const core = LESSONS.filter((n) => n >= 1);
  if (!core.length) return "";
  const avg = Math.round(core.reduce((s, n) => s + lessonMastery(n), 0) / core.length);
  return `${t("wordsN", VOCAB.length)} · ${avg}%`;
}
// Practice areas on the home hub. Add future areas here — no navbar surgery.
function hubAreas() {
  return [
    { id: "review", kanji: "復", title: t("dashReview"), sub: reviewSub(), route: "/review", enabled: true },
    { id: "journal", kanji: "記", title: t("journal"), sub: journalSub(), route: "/journal", enabled: true },
    { id: "vocab", kanji: "語", title: t("dashVocab"), sub: vocabSub(), route: "/vocab", enabled: true },
    { id: "numbers", kanji: "数", title: t("dashNumbers"), sub: t("numbersSub"), route: "/numbers", enabled: true },
    { id: "kanji", kanji: "字", title: t("areaKanji"), sub: kanjiHubSub(), route: "/kanji", enabled: true },
    { id: "grammar", kanji: "文", title: t("areaGrammar"), sub: t("comingSoon"), enabled: false },
    { id: "listen", kanji: "耳", title: t("areaListen"), sub: t("comingSoon"), enabled: false },
    { id: "talk", kanji: "話", title: t("areaTalk"), sub: t("comingSoon"), enabled: false },
  ];
}
// "Up next" suggestions for the hub: most useful first.
function hubNext() {
  const acts = [];
  const due = reviewQueue().length;
  if (due) acts.push({ ico: "復", title: L3(`Ôn ${due} từ đến hạn`, `Review ${due} due words`, `${due}語を復習`), sub: "", run: () => go("/review") });
  const core = LESSONS.filter((n) => n >= 1);
  const cur = S.lastLesson && BY_LESSON[S.lastLesson] ? S.lastLesson : core.find((n) => lessonMastery(n) < 100) || core[0];
  if (cur != null && BY_LESSON[cur]) {
    const started = !!S.lastLesson;
    acts.push({ ico: "語", title: started ? L3(`Tiếp tục Bài ${cur}`, `Continue Lesson ${cur}`, `第${cur}課を続ける`) : L3(`Bắt đầu Bài ${cur}`, `Start Lesson ${cur}`, `第${cur}課を始める`), sub: `${lessonMastery(cur)}%`, run: () => go("/lesson/" + cur) });
  }
  const kd = dueKanji().length;
  if (kd) acts.push({ ico: "字", title: L3(`Luyện viết ${kd} kanji`, `Practice ${kd} kanji`, `${kd}漢字を練習`), sub: "", run: () => wrtStartDue() });
  return acts;
}
function renderHub() {
  const goal = S.stats.dailyGoal;
  const dx = S.stats.dailyDate === todayStr() ? S.stats.dailyXp : 0;
  const pct = Math.min(100, Math.round((dx / goal) * 100));
  const cards = hubAreas().map((a) => `
    <button class="area${a.enabled ? "" : " soon"}" data-route="${a.route || ""}" data-enabled="${a.enabled}">
      <span class="area-ico">${a.kanji}</span>
      <span class="area-txt"><b>${esc(a.title)}</b><small>${esc(a.sub)}</small></span>
      ${a.enabled ? `<span class="area-arrow">${ICON.next}</span>` : ""}
    </button>`).join("");
  const nx = hubNext();
  const nextHtml = nx.length ? `<button class="next-card" data-nx="0"><span class="next-ico">${nx[0].ico}</span><span class="next-txt"><small>${L3("Tiếp theo", "Up next", "次はこれ")}</small><b>${esc(nx[0].title)}</b>${nx[0].sub ? `<small>${esc(nx[0].sub)}</small>` : ""}</span><span class="area-arrow">${ICON.next}</span></button>
      ${nx.length > 1 ? `<div class="next-chips">${nx.slice(1).map((a, i) => `<button class="next-chip" data-nx="${i + 1}"><span>${a.ico}</span>${esc(a.title)}</button>`).join("")}</div>` : ""}` : "";
  app().innerHTML = `${hubHeader()}
    <div class="view">
      ${nextHtml}
      <div class="goal">
        <div class="ring" style="--p:${pct}"><span class="ring-dot"></span></div>
        <div><div class="g-main">${pct >= 100 ? t("goalDone") : t("dailyGoal")}</div><div class="g-sub">${dx} / ${goal} ${t("xpToday")}</div></div>
      </div>
      <div class="areas">${cards}</div>
    </div>`;
  bindHub();
  app().querySelectorAll("[data-nx]").forEach((b) => b.onclick = () => nx[Number(b.dataset.nx)].run());
  app().querySelectorAll(".area").forEach((b) => b.onclick = () => {
    if (b.dataset.enabled !== "true") { toast(t("comingSoon")); return; }
    if (b.dataset.route) go(b.dataset.route);
  });
}

/* -------------------------------------------------------------- VOCAB (lesson path) */
// Duolingo-style serpentine offsets (−2..2), repeats; scaled by --wave in CSS.
const WAVE_K = [0, 1, 2, 1, 0, -1, -2, -1];
function renderLessons() {
  const dueTotal = allDue().length;
  const lcell = (no, { label }, i) => {
    const crown = lessonCrown(no);
    const due = lessonDue(no);
    const started = !!(BY_LESSON[no] || []).some((w) => S.progress[w.id]);
    const cls = ["lcell"]; if (crown || started) cls.push("done");
    return `<button class="${cls.join(" ")}" data-target="/lesson/${no}" style="--k:${WAVE_K[i % WAVE_K.length]}">
      ${due ? `<span class="due">${due}</span>` : ""}
      <span class="sq">${no}</span>
      <span class="crown">${crown ? Array.from({ length: crown }, () => "<i></i>").join("") : ""}</span>
      <span class="lc-label">${esc(label)}</span>
    </button>`;
  };
  const core = LESSONS.filter((n) => n >= 1);
  let col = core.map((no, i) => lcell(no, { label: `${t("lesson")} ${no}` }, i)).join("");
  if (BY_LESSON[0]?.length) col += lcell(0, { label: t("extra") }, core.length);
  // Header reflects the ACTIVE set + the lessons actually shown (not a fixed label).
  const shownLessons = core.length + (BY_LESSON[0]?.length ? 1 : 0);

  const tagRow = TAGS.map((tag) => {
    const n = BY_TAG[tag].length;
    return `<button class="tag-pill" data-tag="${esc(tag)}">${esc(tag)}<span class="tag-count">${n}</span></button>`;
  }).join("");
  app().innerHTML = `${topbarMin(activeSetName(), "/vocab")}
    <div class="view">
      <button class="btn btn-ink btn-block practice" id="practiceBtn">
        ${ICON.practice}
        <span class="p-txt"><b>${t("practice")}</b><small>${dueTotal ? t("practiceSub", dueTotal) : t("practiceNone")}</small></span>
      </button>
      <div class="section-head">${t("coreLessons", esc(activeSetName()), shownLessons)}</div>
      <div class="lesson-col winding">${col}</div>
      ${TAGS.length ? `<div class="section-head">${t("byTag")}</div><div class="tag-row">${tagRow}</div>` : ""}
    </div>`;
  bindBack("/vocab");
  document.getElementById("practiceBtn").onclick = () => go("/practice");
  app().querySelectorAll("[data-target]").forEach((b) => b.onclick = () => go(b.dataset.target));
  app().querySelectorAll(".tag-pill").forEach((b) => b.onclick = () => go("/tag/" + encodeURIComponent(b.dataset.tag)));
}

/* -------------------------------------------------------------------- SETS */
// Authoring (create / import / export / edit / delete sets) is enabled only
// when running locally; the deployed site is consume-only. Shared sets are
// published by creating them locally and committing them (see sets/README.md).
const AUTHOR_MODE = location.protocol === "file:" || ["localhost", "127.0.0.1", ""].includes(location.hostname);
function renderSets() {
  const rows = [];
  for (const s of bundledSets()) if (!SETSREG.hiddenBundled.includes(s.id)) rows.push({ id: s.id, name: s.name, count: (s.words || []).length, bundled: true });
  rows.push(...SETSREG.custom.map((s) => ({ ...s, bundled: false })));
  const active = activeSetId();
  const canDelete = rows.length > 1; // always keep at least one set
  const anyHidden = SETSREG.hiddenBundled.length > 0;
  const list = rows.map((s) => `
    <div class="set-row ${s.id === active ? "active" : ""}">
      <button class="set-pick" data-id="${s.id}">
        <span class="set-mark">${s.id === active ? ICON.maru : ""}</span>
        <span class="set-info"><b>${esc(s.name)}</b><small>${t("wordsN", s.count)}${s.bundled ? " · " + t("builtin") : ""}${s.id === active ? " · " + t("current") : ""}</small></span>
      </button>
      ${AUTHOR_MODE && !s.bundled ? `<button class="icon-btn set-edit" data-edit="${s.id}" aria-label="edit">${ICON.pencil}</button>` : ""}
      ${AUTHOR_MODE && canDelete ? `<button class="icon-btn set-del" data-del="${s.id}" aria-label="delete">${ICON.trash}</button>` : ""}
    </div>`).join("");
  const authoring = AUTHOR_MODE ? `
      ${anyHidden ? `<button class="btn btn-block mt" id="restoreBtn">${t("restoreBuiltin")}</button>` : ""}
      <input type="file" id="importFile" accept=".apkg,.json,.csv,.txt,.tsv" style="display:none">
      <button class="btn btn-ink btn-block btn-lg mt" id="createBtn">${ICON.plus}${t("createSet")}</button>
      <button class="btn btn-ink-outline btn-block mt" id="importBtn">${ICON.library}${t("importBtn")}</button>
      <div class="grade-row mt">
        <button class="btn btn-ink-outline btn-block" id="expApkg">${ICON.download}${t("exportApkg")}</button>
        <button class="btn btn-ink-outline btn-block" id="expJson">${ICON.download}${t("exportJson")}</button>
      </div>` : "";
  app().innerHTML = `${topbarMin(t("sets"))}
    <div class="view">
      <div class="sub muted" style="margin-bottom:1rem">${t("chooseSet")}</div>
      <div class="set-list">${list}</div>
      ${authoring}
    </div>`;
  bindBack("/");
  app().querySelectorAll(".set-pick").forEach((b) => b.onclick = () => switchSet(b.dataset.id));
  app().querySelectorAll(".set-edit").forEach((b) => b.onclick = (e) => { e.stopPropagation(); go("/edit/" + b.dataset.edit); });
  app().querySelectorAll(".set-del").forEach((b) => b.onclick = async (e) => {
    e.stopPropagation();
    if (!confirm(t("deleteSetConfirm"))) return;
    const id = b.dataset.del;
    if (bundledById(id)) { if (!SETSREG.hiddenBundled.includes(id)) SETSREG.hiddenBundled.push(id); }
    else { await idbDel(id).catch(() => {}); SETSREG.custom = SETSREG.custom.filter((s) => s.id !== id); }
    if (activeSetId() === id) {
      const firstVisibleBundled = bundledSets().find((s) => !SETSREG.hiddenBundled.includes(s.id));
      SETSREG.active = (firstVisibleBundled && firstVisibleBundled.id) || (SETSREG.custom[0] && SETSREG.custom[0].id) || DEFAULT_SET_ID();
    }
    saveSetsReg(); await loadVocab(); renderSets();
  });
  if (!AUTHOR_MODE) return; // deployed site is consume-only
  const restore = document.getElementById("restoreBtn");
  if (restore) restore.onclick = () => { SETSREG.hiddenBundled = []; saveSetsReg(); renderSets(); };
  document.getElementById("createBtn").onclick = () => { resetCreate(); go("/create"); };
  const fileInp = document.getElementById("importFile");
  document.getElementById("importBtn").onclick = () => fileInp.click();
  fileInp.onchange = async () => {
    const f = fileInp.files[0]; if (!f) return;
    app().innerHTML = `<div class="loading">${t("importing")}</div>`;
    try { const r = await importSetFromFile(f); toast(t("imported", r.count)); await switchSet(r.id); }
    catch (e) { console.error(e); renderSets(); toast(t("importFail") + (e.message || e)); }
  };
  document.getElementById("expApkg").onclick = async () => { try { await exportApkg(); } catch (e) { toast(t("importFail") + (e.message || e)); } };
  document.getElementById("expJson").onclick = () => exportJson();
}

/* ------------------------------------------------------------ CREATE SET */
let CREATE = { name: "", words: [], pic: null, lesson: 1 };
function resetCreate() { CREATE = { name: "", words: [], pic: null, lesson: 1 }; }
// Update the image drop-zone in place (so typed fields aren't wiped by a re-render).
function updateCreatePicBox() {
  const el = document.getElementById("fPic"); if (!el) return;
  if (CREATE.pic) { el.classList.add("has"); el.style.backgroundImage = `url('${picSrc(CREATE.pic).replace(/'/g, "%27")}')`; el.innerHTML = ""; }
  else { el.classList.remove("has"); el.style.backgroundImage = ""; el.innerHTML = `${ICON.image}<span>${t("imgDrop")}</span>`; }
}
function renderCreate() {
  if (!AUTHOR_MODE) { go("/sets"); return; }
  const wl = CREATE.words.map((w, i) => `<div class="wl">
    ${w.picture ? `<span class="wl-pic has" style="background-image:url('${esc(picSrc(w.picture)).replace(/'/g, "%27")}')"></span>` : `<span class="wl-pic"></span>`}
    <span class="wl-jp">${esc(w.kanji || w.word)}</span>
    <span class="wl-en">${esc(w.meaning_en)}</span>
    <button class="icon-btn wl-del" data-i="${i}" aria-label="delete">${ICON.trash}</button>
  </div>`).join("");
  app().innerHTML = `${topbarMin(t("createSet"), "/sets")}
    <div class="view">
      <input class="finput" id="setName" type="text" autocomplete="off" placeholder="${t("createName")}" value="${esc(CREATE.name)}">
      <div class="section-head" style="text-align:left;margin:1.2rem 0 .5rem">${t("addWord")}</div>
      <div class="wform">
        <div class="wform-row"><input class="finput" id="fWord" placeholder="${t("fWord")}"><input class="finput" id="fReading" placeholder="${t("fReading")}"></div>
        <input class="finput" id="fMeaning" placeholder="${t("fMeaning")}">
        <div class="wform-row"><input class="finput" id="fKanji" placeholder="${t("fKanji")}"><input class="finput" id="fLesson" type="number" min="1" value="${CREATE.lesson}" placeholder="${t("fLesson")}"></div>
        <button class="wform-drop${CREATE.pic ? " has" : ""}" id="fPic" aria-label="image"${CREATE.pic ? ` style="background-image:url('${esc(picSrc(CREATE.pic)).replace(/'/g, "%27")}')"` : ""}>${CREATE.pic ? "" : `${ICON.image}<span>${t("imgDrop")}</span>`}</button>
        <button class="btn btn-ink btn-block" id="addWordBtn">${ICON.plus}${t("addBtn")}</button>
      </div>
      <div class="section-head" style="text-align:left;margin:1.2rem 0 .4rem">${t("wordsN", CREATE.words.length)}</div>
      <div class="wordlist" id="wlist">${wl}</div>
      <button class="btn btn-ink btn-block btn-lg mt" id="makeBtn">${t("createMake")}</button>
      <details class="mt"><summary class="muted" style="font-size:.85rem">${t("orPaste")}</summary>
        <div class="muted" style="font-size:.76rem;margin:.5rem 0 .3rem">${t("createFormat")}</div>
        <textarea id="setRows" class="set-textarea" style="min-height:120px" spellcheck="false" placeholder="ねこ, ねこ, con mèo, 猫, 1"></textarea>
        <button class="btn btn-ink-outline btn-block mt" id="pasteBtn">${ICON.plus}${t("addBtn")}</button>
      </details>
      <input type="file" id="picInput" accept="image/*" style="display:none">
    </div>`;
  bindBack("/sets");
  const g = (id) => document.getElementById(id);
  g("setName").oninput = (e) => CREATE.name = e.target.value;
  // image for the word being entered (upload or URL) — update button in place
  const picInput = g("picInput");
  g("fPic").onclick = () => {
    const url = prompt(t("imgPrompt"), "");
    if (url === null) return;
    if (url.trim()) { CREATE.pic = url.trim(); updateCreatePicBox(); } else { picInput.click(); }
  };
  picInput.onchange = async () => { const f = picInput.files[0]; if (!f) return; try { CREATE.pic = await fileToDataUrl(f, 400); updateCreatePicBox(); } catch {} };
  g("addWordBtn").onclick = () => {
    const word = g("fWord").value.trim();
    if (!word) { toast(t("fWord")); g("fWord").focus(); return; }
    const lesson = parseInt(g("fLesson").value, 10) || 1;
    CREATE.lesson = lesson;
    CREATE.words.push({ id: Date.now() * 1000 + CREATE.words.length, lesson, word, reading: g("fReading").value.trim() || word, meaning_en: g("fMeaning").value.trim(), kanji: g("fKanji").value.trim(), romaji: "", picture: CREATE.pic || null, audio: null, example: { jp: "", en: "", audio: null }, forms: {} });
    CREATE.pic = null;
    renderCreate(); g("fWord").focus();
  };
  g("pasteBtn").onclick = () => {
    const added = parseWords(g("setRows").value);
    if (!added.length) { toast(t("createEmpty")); return; }
    CREATE.words.push(...added); renderCreate();
  };
  app().querySelectorAll(".wl-del").forEach((b) => b.onclick = () => { CREATE.words.splice(parseInt(b.dataset.i, 10), 1); renderCreate(); });
  g("makeBtn").onclick = async () => {
    if (!CREATE.words.length) { toast(t("createEmpty")); return; }
    const name = (CREATE.name || "").trim() || t("createName");
    app().innerHTML = `<div class="loading">${t("importing")}</div>`;
    try { const r = await saveCustomSet(name, CREATE.words); const cnt = r.count; resetCreate(); toast(t("imported", cnt)); await switchSet(r.id); }
    catch (e) { renderCreate(); toast(t("importFail") + (e.message || e)); }
  };
}

/* ------------------------------------------------------------ EDIT SET (incremental) */
async function renderEditSet(id) {
  if (!AUTHOR_MODE) { go("/sets"); return; }
  const set = await idbGet(id).catch(() => null);
  if (!set || !set.words) { go("/sets"); return; }
  const meta = SETSREG.custom.find((s) => s.id === id) || { name: set.name };
  const wordRow = (w, i) => `<div class="wl" data-wi="${i}">
    <button class="wl-pic${w.picture ? " has" : ""}" data-pi="${i}" aria-label="image"${w.picture ? ` style="background-image:url('${esc(picSrc(w.picture)).replace(/'/g, "%27")}')"` : ""}>${w.picture ? "" : ICON.image}</button>
    <span class="wl-jp">${esc(w.kanji || w.word)}</span>
    <span class="wl-en">${esc(w.meaning_en)}</span>
    <span class="wl-lesson-tag">${t("lesson")} ${w.lesson || 1}</span>
    <button class="icon-btn wl-edit" data-i="${i}" aria-label="edit">${ICON.pencil}</button>
    <button class="icon-btn wl-del" data-i="${i}" aria-label="delete">${ICON.trash}</button>
  </div>
  <div class="wl-editform" id="wef-${i}" style="display:none">
    <div class="wform-row"><input class="finput wef-word" placeholder="${t("fWord")}" value="${esc(w.word)}"><input class="finput wef-reading" placeholder="${t("fReading")}" value="${esc(w.reading || w.word)}"></div>
    <input class="finput wef-meaning" placeholder="${t("fMeaning")}" value="${esc(w.meaning_en)}">
    <div class="wform-row"><input class="finput wef-kanji" placeholder="${t("fKanji")}" value="${esc(w.kanji || "")}"><input class="finput wef-lesson" type="number" min="1" placeholder="${t("fLesson")}" value="${w.lesson || 1}"></div>
    <div class="wform-row"><button class="btn btn-ink wef-save" data-i="${i}">${t("saveWord")}</button><button class="btn btn-ink-outline wef-cancel" data-i="${i}">${t("cancelEdit")}</button></div>
  </div>`;
  app().innerHTML = `${topbarMin(t("editSet"), "/sets")}
    <div class="view">
      <input class="tts-url" id="setName" type="text" autocomplete="off" value="${esc(meta.name || "")}" placeholder="${t("createName")}">
      <div class="muted" style="font-size:.78rem;margin:.9rem 0 .3rem">${t("addWords")} — ${t("createFormat")}</div>
      <textarea id="addRows" class="set-textarea" style="min-height:120px" spellcheck="false" placeholder="みず, みず, water, 水, 1"></textarea>
      <button class="btn btn-ink btn-block mt" id="addBtn">${ICON.plus}${t("addBtn")}</button>
      <div class="section-head" style="text-align:left;margin:1.4rem 0 .4rem">${t("wordsN", set.words.length)} · ${t("imgHint")}</div>
      <div class="wordlist" id="wlist">${set.words.map(wordRow).join("")}</div>
      <input type="file" id="picInput" accept="image/*" style="display:none">
    </div>`;
  bindBack("/sets");
  const persist = async () => {
    meta.count = set.words.length; meta.lessons = new Set(set.words.map((w) => w.lesson)).size;
    const idx = SETSREG.custom.findIndex((s) => s.id === id); if (idx >= 0) SETSREG.custom[idx] = { ...SETSREG.custom[idx], ...meta };
    saveSetsReg(); await idbPut(id, set);
    if (activeSetId() === id) await loadVocab();
  };
  document.getElementById("setName").onchange = async (e) => { meta.name = e.target.value.trim() || meta.name; set.name = meta.name; await persist(); };
  document.getElementById("addBtn").onclick = async () => {
    const added = parseWords(document.getElementById("addRows").value);
    if (!added.length) { toast(t("createEmpty")); return; }
    set.words.push(...added); await persist(); toast(t("imported", added.length)); renderEditSet(id);
  };
  app().querySelectorAll(".wl-del").forEach((b) => b.onclick = async () => {
    set.words.splice(parseInt(b.dataset.i, 10), 1); await persist(); renderEditSet(id);
  });
  // Per-word inline edit.
  app().querySelectorAll(".wl-edit").forEach((b) => b.onclick = () => {
    const i = parseInt(b.dataset.i, 10);
    const form = document.getElementById(`wef-${i}`);
    const isOpen = form.style.display !== "none";
    app().querySelectorAll(".wl-editform").forEach((f) => { f.style.display = "none"; });
    if (!isOpen) { form.style.display = ""; form.querySelector(".wef-word").focus(); }
  });
  app().querySelectorAll(".wef-cancel").forEach((b) => b.onclick = () => {
    document.getElementById(`wef-${parseInt(b.dataset.i, 10)}`).style.display = "none";
  });
  app().querySelectorAll(".wef-save").forEach((b) => b.onclick = async () => {
    const i = parseInt(b.dataset.i, 10);
    const form = document.getElementById(`wef-${i}`);
    const word = form.querySelector(".wef-word").value.trim();
    if (!word) return;
    set.words[i] = { ...set.words[i], word, reading: form.querySelector(".wef-reading").value.trim() || word, meaning_en: form.querySelector(".wef-meaning").value.trim(), kanji: form.querySelector(".wef-kanji").value.trim(), lesson: parseInt(form.querySelector(".wef-lesson").value, 10) || 1 };
    await persist(); renderEditSet(id);
  });
  // Per-word image: tap → paste a URL, or leave empty + OK to upload (downscaled).
  const picInput = document.getElementById("picInput");
  let pendingPic = -1;
  app().querySelectorAll(".wl-pic").forEach((b) => b.onclick = async () => {
    const i = parseInt(b.dataset.pi, 10);
    const url = prompt(t("imgPrompt"), set.words[i].picture && /^https?:/.test(set.words[i].picture) ? set.words[i].picture : "");
    if (url === null) return;                   // cancelled
    if (url.trim()) { set.words[i].picture = url.trim(); await persist(); renderEditSet(id); }
    else { pendingPic = i; picInput.value = ""; picInput.click(); } // empty → upload
  });
  picInput.onchange = async () => {
    const f = picInput.files[0]; if (!f || pendingPic < 0) return;
    try { set.words[pendingPic].picture = await fileToDataUrl(f, 400); await persist(); renderEditSet(id); }
    catch { toast(t("importFail") + "image"); }
  };
}
// Downscale an image file to a small data URL (keeps IndexedDB light).
function fileToDataUrl(file, max) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("img")); };
    img.src = url;
  });
}

// A word may be linked from several videos. Normalize to an array (supports the
// old single `source` and the new `sources` array).
function vocabSources(w) {
  if (w && Array.isArray(w.sources) && w.sources.length) return w.sources;
  return (w && w.source) ? [w.source] : [];
}
// Merge a newly-saved source into a word's source list (dedup/refresh by uri).
function mergeSources(w, src) {
  const list = vocabSources(w).slice();
  if (!src || !src.uri) return list;
  const i = list.findIndex((s) => s.uri === src.uri);
  if (i >= 0) list[i] = src; else list.push(src);
  return list;
}
// Compact back-link shown on a word row: "▶ From N videos" (opens detail).
function sourceLink(w) {
  const srcs = vocabSources(w);
  if (!srcs.length) return "";
  const n = srcs.length;
  const label = n > 1 ? t("fromNVideos", n) : t("fromVideo");
  return `<span class="wl-source" title="${esc(srcs[0].label || "")}">▶ ${esc(label)}</span>`;
}

function fmtDate(ms) {
  if (!ms) return "—";
  if (ms <= now()) return t("reviewTitle"); // due now
  try { return new Date(ms).toLocaleDateString(); } catch { return "—"; }
}
// The review queue = everything due now + a capped batch of never-seen words
// (so freshly-saved vocab is reviewable immediately, Anki-style).
const NEW_PER_SESSION = 20;
function reviewScopeOk(w) { const sc = S.settings.reviewScope; return !sc || sc.includes(w.lesson); }
function reviewQueue() {
  const due = allDue().filter(reviewScopeOk);
  const newCards = VOCAB.filter((w) => !S.progress[w.id] && reviewScopeOk(w)).slice(0, NEW_PER_SESSION);
  return due.concat(newCards);
}
function reviewSub() { const n = reviewQueue().length; return n ? t("dueCount", n) : t("allCaught"); }

function journalSub() {
  const h = S.stats.history || {};
  const days = Object.keys(h).length;
  if (!days) return t("journalEmpty");
  const total = Object.values(h).reduce((s, d) => s + (d.added || []).length, 0);
  return total ? t("wordsAdded", total) : days + "d";
}

/* ============================================================ JOURNAL */
function renderJournal() {
  const history = S.stats.history || {};
  const dates = Object.keys(history).sort((a, b) => b.localeCompare(a)); // newest first

  if (!dates.length) {
    app().innerHTML = `${topbarMin(t("journal"))}
      <div class="view center"><div class="rv-empty">
        <div class="rv-empty-txt">${t("journalEmpty")}</div>
        <div class="muted" style="font-size:.88rem;margin-top:.5rem">Words you save and review will appear here.</div>
      </div></div>`;
    bindBack("/"); return;
  }

  const today = todayStr();
  const yesterday = new Date(Date.now() - DAY).toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10);

  function groupLabel(d) {
    if (d === today) return t("today");
    if (d === yesterday) return t("yesterday");
    if (d >= weekAgo) return t("thisWeek");
    return t("older");
  }
  function fmtDateFull(d) {
    try { return new Date(d + "T00:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); } catch { return d; }
  }

  // Build word lookup across all custom sets (in VOCAB = active set only for now;
  // also check the loaded set). We show word surface forms.
  const wordById = {};
  for (const w of VOCAB) wordById[w.id] = w;

  const sections = {};
  for (const d of dates) {
    const label = groupLabel(d);
    if (!sections[label]) sections[label] = [];
    sections[label].push(d);
  }
  const sectionOrder = [t("today"), t("yesterday"), t("thisWeek"), t("older")].filter((l) => sections[l]);

  const html = sectionOrder.map((label) => {
    const days = sections[label];
    const cards = days.map((d) => {
      const h = history[d];
      const added = (h.added || []).map((id) => wordById[id]).filter(Boolean);
      const nReviewed = (h.reviewed || []).length;
      const videos = h.videoIds || [];

      const wordChips = added.slice(0, 8).map((w) =>
        `<span class="jn-chip" onclick="go('/word/${encodeURIComponent(w.id)}')">${esc(w.kanji || w.word)}</span>`
      ).join("") + (added.length > 8 ? `<span class="jn-chip jn-more">+${added.length - 8}</span>` : "");

      const videoCards = videos.map((vid) => {
        const href = window.LifeOSLink
          ? window.LifeOSLink.luminaUriToHttp("lumina://video/" + encodeURIComponent(vid) + "?t=0")
          : null;
        const thumb = `https://img.youtube.com/vi/${encodeURIComponent(vid)}/mqdefault.jpg`;
        return `<a class="jn-video" ${href ? `href="${esc(href)}" target="_blank" rel="noopener"` : ""}>
          <img src="${esc(thumb)}" alt="" loading="lazy">
          <span class="jn-video-id">${esc(vid)}</span>
        </a>`;
      }).join("");

      return `<div class="jn-day">
        <div class="jn-day-head">
          <span class="jn-date">${fmtDateFull(d)}</span>
          <div class="jn-counts">
            ${added.length ? `<span class="jn-pill add">${t("wordsAdded", added.length)}</span>` : ""}
            ${nReviewed ? `<span class="jn-pill rev">${t("wordsReviewed", nReviewed)}</span>` : ""}
            ${videos.length ? `<span class="jn-pill vid">${t("fromVideos", videos.length)}</span>` : ""}
          </div>
        </div>
        ${wordChips ? `<div class="jn-chips">${wordChips}</div>` : ""}
        ${videoCards ? `<div class="jn-videos">${videoCards}</div>` : ""}
      </div>`;
    }).join("");

    return `<div class="section-head" style="text-align:left">${esc(label)}</div>${cards}`;
  }).join("");

  app().innerHTML = `${topbarMin(t("journal"))}
    <div class="view jn">${html}</div>`;
  bindBack("/");
  app().querySelectorAll(".jn-chip[onclick]").forEach((el) => {
    const fn = new Function(el.getAttribute("onclick"));
    el.removeAttribute("onclick");
    el.onclick = fn.bind(window);
  });
}

/* ------------------------------------------------------- DUE-TODAY REVIEW */
let REVIEW = null;
function reviewScopeHtml() {
  const nos = LESSONS.filter((n) => n >= 1); if (nos.length < 2) return "";
  const sc = S.settings.reviewScope;
  return `<div class="tf-row rv-scope"><button class="tf-all ${!sc ? "tf-active" : ""}" data-scope="all">${L3("Tất cả", "All", "全部")}</button>${nos.map((n) => `<button class="tf-pill ${!sc || sc.includes(n) ? "tf-active" : ""}" data-scope="${n}">L${n}</button>`).join("")}</div>`;
}
function bindReviewScope() {
  const nos = LESSONS.filter((n) => n >= 1);
  app().querySelectorAll("[data-scope]").forEach((b) => b.onclick = () => {
    const v = b.dataset.scope;
    if (v === "all") S.settings.reviewScope = null;
    else {
      const cur = new Set(S.settings.reviewScope || nos); const n = Number(v);
      cur.has(n) ? cur.delete(n) : cur.add(n);
      S.settings.reviewScope = cur.size === nos.length || cur.size === 0 ? null : [...cur].sort((a, b) => a - b);
    }
    save(); REVIEW = null; renderReview();
  });
}
function renderReview() {
  // Fresh queue on entry (or after a finished run).
  if (!REVIEW || REVIEW.i >= REVIEW.queue.length) {
    REVIEW = { queue: shuffle(reviewQueue()), i: 0, done: 0, flipped: false };
  }
  if (!REVIEW.queue.length) {
    app().innerHTML = `${topbarMin(t("reviewTitle"))}
      <div class="view center">${reviewScopeHtml()}<div class="rv-empty">
        <div class="rv-empty-ico">${ICON.maru}</div>
        <div class="rv-empty-txt">${t("nothingDue")}</div>
        <button class="btn btn-ink btn-block btn-lg mt" id="rvHome">OK</button>
      </div></div>`;
    bindBack("/"); document.getElementById("rvHome").onclick = () => go("/"); bindReviewScope();
    return;
  }
  const w = REVIEW.queue[REVIEW.i];
  const remaining = REVIEW.queue.length - REVIEW.i;
  const back = REVIEW.flipped ? `<div class="rv-back">
      <div class="rv-reading">${esc(w.reading || "")}${w.romaji ? ` · ${esc(w.romaji)}` : ""}</div>
      <div class="rv-meaning">${esc(w.meaning_en || "")}</div>
      ${w.example && w.example.jp ? `<div class="rv-ex">${esc(w.example.jp)}</div>` : ""}
      <button class="icon-btn rv-sound" id="rvSound" aria-label="sound">${ICON.sound}</button>
    </div>` : `<div class="rv-hint">${t("tapReveal")}</div>`;
  app().innerHTML = `${topbarMin(t("reviewTitle"))}
    <div class="view review">
      ${REVIEW.i === 0 ? reviewScopeHtml() : ""}
      <div class="rv-top"><span class="rv-remaining">${t("dueCount", remaining)}</span></div>
      <div class="rv-card${REVIEW.flipped ? " flipped" : ""}" id="rvCard">
        ${w.picture ? `<img class="rv-pic" src="${esc(picSrc(w.picture))}" alt="">` : ""}
        ${wordHero(w, { rubyHidden: !REVIEW.flipped, ink: true })}
        ${back}
      </div>
      <div class="rv-foot" id="rvFoot"></div>
    </div>`;
  bindBack("/");
  const foot = document.getElementById("rvFoot");
  const sp = document.getElementById("rvSound"); if (sp) sp.onclick = (e) => { e.stopPropagation(); playWord(w); };
  if (!REVIEW.flipped) {
    foot.innerHTML = `<button class="btn btn-ink btn-block btn-lg" id="showBtn">${t("tapReveal")}</button>`;
    const flip = () => { REVIEW.flipped = true; renderReview(); };
    document.getElementById("rvCard").onclick = flip;
    document.getElementById("showBtn").onclick = flip;
  } else {
    foot.innerHTML = `<div class="rv-grades">
      <button class="btn rv-g rv-again" data-g="again">${t("again")}</button>
      <button class="btn rv-g rv-good" data-g="good">${t("good")}</button>
      <button class="btn rv-g rv-easy" data-g="easy">${t("easy")}</button></div>`;
    foot.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => {
      srsGrade(w.id, b.dataset.g); addXp(b.dataset.g === "again" ? 2 : 10);
      REVIEW.done++; REVIEW.i++; REVIEW.flipped = false;
      if (REVIEW.i >= REVIEW.queue.length) { registerStudyDay(); renderReviewDone(); } else renderReview();
    });
  }
}
function renderReviewDone() {
  const n = REVIEW ? REVIEW.done : 0;
  app().innerHTML = `${topbarMin(t("reviewTitle"))}
    <div class="view center"><div class="rv-empty">
      <div class="rv-empty-ico">${ICON.maru}</div>
      <div class="rv-empty-txt">${t("reviewDone", n)}</div>
      <button class="btn btn-ink btn-block btn-lg mt" id="rvHome">OK</button>
    </div></div>`;
  bindBack("/"); document.getElementById("rvHome").onclick = () => { REVIEW = null; go("/"); };
}

/* ------------------------------------------------------- VOCAB DETAIL */
function fmtClock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

// Search bundled + custom sets for a word matching word/kanji/reading (excluding
// the word's own set so we don't self-reference). Returns an array of matches:
// [{ setName, setId, word, bundled }]
async function findCrossRefs(word, kanji, reading, excludeId) {
  const matches = [];
  const hit = (w) =>
    (w.word && (w.word === word || w.word === kanji || w.word === reading)) ||
    (w.kanji && w.kanji !== "" && (w.kanji === word || w.kanji === kanji)) ||
    (w.reading && w.reading === reading && reading);

  // Bundled sets (always in memory)
  for (const s of bundledSets()) {
    if (s.id === excludeId) continue;
    const found = (s.words || []).find(hit);
    if (found) matches.push({ setName: s.name, setId: s.id, word: found, bundled: true });
  }
  // Custom sets (in IndexedDB)
  for (const meta of SETSREG.custom) {
    if (meta.id === excludeId) continue;
    const set = await idbGet(meta.id).catch(() => null);
    if (!set || !set.words) continue;
    const found = set.words.find(hit);
    if (found) matches.push({ setName: meta.name, setId: meta.id, word: found, bundled: false });
  }
  return matches;
}

// Find which custom set owns a word (by id). Returns { setId, setData, wordIndex }
// or null for bundled/not-found words (bundled words can still be viewed, not edited).
async function findWordSet(wordId) {
  for (const meta of SETSREG.custom) {
    const set = await idbGet(meta.id).catch(() => null);
    if (!set || !set.words) continue;
    const idx = set.words.findIndex((w) => String(w.id) === String(wordId));
    if (idx >= 0) return { setId: meta.id, set, word: set.words[idx], idx };
  }
  return null;
}
function fmtDue(ms) {
  if (!ms) return "—";
  const d = ms - now();
  if (d <= 0) return t("dueNow");
  const days = Math.ceil(d / DAY);
  return "+" + days + "d";
}
function renderVocabDetail(id) {
  const w = VOCAB.find((x) => String(x.id) === String(id));
  if (!w) { go("/lessons"); return; }
  const p = S.progress[w.id] || { box: 0, seen: 0, correct: 0, wrong: 0, due: 0 };
  const acc = (p.correct + p.wrong) ? Math.round((p.correct / (p.correct + p.wrong)) * 100) : null;
  const srcs = vocabSources(w);
  const hasK = w.kanji && w.kanji !== w.word && w.kanji !== w.reading;
  const wordHtml = hasK
    ? `<ruby class="vd-jp">${esc(w.kanji)}<rt>${esc(w.reading || "")}</rt></ruby>`
    : `<span class="vd-jp">${esc(w.word)}</span>`;
  const seg = Array.from({ length: 5 }, (_, i) => `<span class="vd-seg${i < (p.box || 0) ? " on" : ""}"></span>`).join("");
  // Highlight the keyword inside a context sentence (tries exact word/kanji/reading).
  function highlightKeyword(sentence, word, kanji, reading) {
    if (!sentence) return "";
    // Build candidates: kanji form, hiragana/katakana form, plain word — longest first.
    const candidates = [kanji, word, reading].filter(Boolean).sort((a, b) => b.length - a.length);
    for (const kw of candidates) {
      const idx = sentence.indexOf(kw);
      if (idx >= 0) {
        return esc(sentence.slice(0, idx))
          + `<mark>${esc(kw)}</mark>`
          + esc(sentence.slice(idx + kw.length));
      }
    }
    return esc(sentence);
  }

  const srcHtml = srcs.map((s) => {
    const parsed = window.LifeOSLink ? window.LifeOSLink.parseLuminaUri(s.uri) : null;
    const href = window.LifeOSLink ? window.LifeOSLink.luminaUriToHttp(s.uri) : null;
    const vid = parsed && parsed.videoId;
    const thumb = vid ? `https://img.youtube.com/vi/${encodeURIComponent(vid)}/mqdefault.jpg` : null;
    const subHtml = s.context
      ? highlightKeyword(s.context, w.word, w.kanji, w.reading)
      : "";
    const inner = `
      ${thumb ? `<div class="vd-thumb"><img src="${esc(thumb)}" alt="" loading="lazy"><span class="vd-thumb-t">${(s.t != null) ? fmtClock(s.t) : ""}</span></div>` : ""}
      <div class="vd-src-body">
        <div class="vd-src-title">${esc(s.title || s.label || t("fromVideo"))}</div>
        ${subHtml ? `<div class="vd-src-sub">${subHtml}</div>` : ""}
        <span class="vd-src-watch">▶ ${t("watchVideo")}</span>
      </div>`;
    return href
      ? `<a class="vd-src" href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>`
      : `<div class="vd-src">${inner}</div>`;
  }).join("");
  const right = srcs.length ? `<div class="vd-right">
        <div class="section-head" style="text-align:left">${t("sourcesLabel")} · ${srcs.length}</div>
        <div class="vd-srcs">${srcHtml}</div>
      </div>` : "";
  app().innerHTML = `<div class="topbar-min">
    <button class="icon-btn" aria-label="back" onclick="go('/lessons')"><svg class="ico" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
    <span class="title">${esc(w.kanji || w.word)}</span>
    <span class="spacer"></span>
    <button class="icon-btn" id="editBtn" aria-label="edit" title="${esc(t("editWord"))}">${ICON.pencil}</button>
  </div>
  <div class="view vd${srcs.length ? " vd-wide" : ""}">
      <div class="vd-grid">
        <div class="vd-card">
          ${w.picture ? `<img class="vd-pic" src="${esc(picSrc(w.picture))}" alt="">` : ""}
          <div class="vd-word">${wordHtml}</div>
          ${w.romaji ? `<div class="vd-romaji">${esc(w.romaji)}</div>` : ""}
          <button class="icon-btn vd-sound" id="vdSound" aria-label="sound">${ICON.sound}</button>
          <div class="vd-rule"></div>
          <div class="vd-meaning">${esc(w.meaning_en || "")}</div>
          ${w.example && w.example.jp ? `<div class="vd-ex"><div class="vd-ex-jp">${esc(w.example.jp)}</div>${w.example.en ? `<div class="vd-ex-en">${esc(w.example.en)}</div>` : ""}</div>` : ""}
        </div>
        <div class="vd-stats">
          <div class="vd-stat"><span class="vd-v">${p.box || 0}<small>/5</small></span><span class="vd-k">${t("levelLabel")}</span><span class="vd-bar">${seg}</span></div>
          <div class="vd-stat"><span class="vd-v">${p.seen || 0}</span><span class="vd-k">${t("seenLabel")}</span></div>
          <div class="vd-stat"><span class="vd-v">${acc == null ? "—" : acc + "%"}</span><span class="vd-k">${t("accuracyLabel")}</span></div>
          <div class="vd-stat"><span class="vd-v">${esc(fmtDue(p.due))}</span><span class="vd-k">${t("nextReview")}</span></div>
        </div>
        <div id="vd-also-in"></div>
        ${right}
      </div>
    </div>`;
  bindBack("/lessons");
  const sp = document.getElementById("vdSound"); if (sp) sp.onclick = () => playWord(w);
  const eb = document.getElementById("editBtn"); if (eb) eb.onclick = () => go("/word-edit/" + encodeURIComponent(id));

  // Async: find this word in other sets and inject the "Also in" section.
  (async () => {
    const ownerSet = await findWordSet(id);
    const refs = await findCrossRefs(w.word, w.kanji, w.reading, ownerSet && ownerSet.setId);
    if (!refs.length) return;
    const container = document.getElementById("vd-also-in");
    if (!container) return;
    container.innerHTML = `
      <div class="section-head" style="text-align:left;margin-top:1.2rem">${t("alsoIn")}</div>
      <div class="vd-also-list">${refs.map((r) => `
        <button class="vd-also-card" data-sid="${esc(r.setId)}" data-wid="${esc(r.word.id)}">
          <span class="vd-also-set">${esc(r.setName)}</span>
          <span class="vd-also-sep">·</span>
          <span class="vd-also-lesson">${t("lesson")} ${r.word.lesson || 1}</span>
          <span class="vd-also-meaning">${esc(r.word.meaning_en || "")}</span>
          ${ICON.next}
        </button>`).join("")}
      </div>`;
    container.querySelectorAll(".vd-also-card").forEach((btn) => {
      btn.onclick = () => {
        // Switch to that set and open the word's detail page.
        const sid = btn.dataset.sid, wid = btn.dataset.wid;
        SETSREG.active = sid; saveSetsReg();
        loadVocab().then(() => go("/word/" + encodeURIComponent(wid)));
      };
    });
  })();
}

/* --------------------------------------------------------- VOCAB EDIT */
async function renderVocabEdit(id) {
  const found = await findWordSet(id);
  const w = found ? found.word : VOCAB.find((x) => String(x.id) === String(id));
  if (!w) { go("/lessons"); return; }
  const readonly = !found; // bundled sets are view-only
  const srcs = vocabSources(w);

  const srcCards = srcs.map((s, si) => {
    const href = window.LifeOSLink ? window.LifeOSLink.luminaUriToHttp(s.uri) : null;
    const parsed = window.LifeOSLink ? window.LifeOSLink.parseLuminaUri(s.uri) : null;
    const vid = parsed && parsed.videoId;
    const thumb = vid ? `https://img.youtube.com/vi/${encodeURIComponent(vid)}/mqdefault.jpg` : null;
    return `<div class="ve-src" data-si="${si}">
      ${thumb ? `<img class="ve-src-thumb" src="${esc(thumb)}" alt="" loading="lazy">` : ""}
      <div class="ve-src-info">
        <div class="ve-src-title">${esc(s.title || s.label || t("fromVideo"))}</div>
        ${(parsed && parsed.t != null) ? `<div class="ve-src-time">${fmtClock(parsed.t)}</div>` : ""}
        ${s.context ? `<div class="ve-src-ctx">${esc(s.context)}</div>` : ""}
        ${href ? `<a class="ve-src-link" href="${esc(href)}" target="_blank" rel="noopener">▶ ${t("watchVideo")}</a>` : ""}
      </div>
      ${!readonly ? `<button class="icon-btn ve-rm-src" data-si="${si}" title="${esc(t("removeSrc"))}">${ICON.trash}</button>` : ""}
    </div>`;
  }).join("");

  app().innerHTML = `<div class="topbar-min">
    <button class="icon-btn" aria-label="back" onclick="go('/word/' + encodeURIComponent('${id}'))"><svg class="ico" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
    <span class="title">${esc(t("editWord"))}</span>
    <span class="spacer"></span>
    ${!readonly ? `<button class="btn btn-ink" id="veSave" style="font-size:.88rem;padding:.35rem .9rem">${t("saveWord")}</button>` : ""}
  </div>
  <div class="view ve">
    ${readonly ? `<div class="muted" style="font-size:.82rem;margin-bottom:1rem">${t("builtin")} — ${t("cancelEdit")}</div>` : ""}
    <div class="ve-grid">
      <div class="ve-fields">
        <label class="ve-label">${t("fWord")}</label>
        <input id="veWord" class="finput" value="${esc(w.word)}"${readonly ? " disabled" : ""}>
        <label class="ve-label">${t("fKanji")}</label>
        <input id="veKanji" class="finput" value="${esc(w.kanji || "")}"${readonly ? " disabled" : ""}>
        <label class="ve-label">${t("fReading")}</label>
        <input id="veReading" class="finput" value="${esc(w.reading || "")}"${readonly ? " disabled" : ""}>
        <label class="ve-label">${t("fRomaji")}</label>
        <input id="veRomaji" class="finput" value="${esc(w.romaji || "")}"${readonly ? " disabled" : ""}>
        <label class="ve-label">${t("fMeaning")}</label>
        <input id="veMeaning" class="finput" value="${esc(w.meaning_en || "")}"${readonly ? " disabled" : ""}>
        <label class="ve-label">${t("fExample")}</label>
        <input id="veExJp" class="finput" placeholder="日本語の例文" value="${esc(w.example && w.example.jp ? w.example.jp : "")}"${readonly ? " disabled" : ""}>
        <label class="ve-label">${t("fExampleEn")}</label>
        <input id="veExEn" class="finput" placeholder="English translation" value="${esc(w.example && w.example.en ? w.example.en : "")}"${readonly ? " disabled" : ""}>
      </div>
      <div class="ve-sources">
        <div class="section-head" style="text-align:left">${t("sourcesLabel")} · ${srcs.length}</div>
        <div class="ve-src-list" id="veSrcList">
          ${srcCards || `<div class="muted" style="font-size:.88rem">${t("noSources")}</div>`}
        </div>
      </div>
    </div>
  </div>`;

  bindBack("/word/" + encodeURIComponent(id));

  if (readonly) return;

  // Source removal (live, reflected on save)
  const pendingSrcs = srcs.slice();
  const rerender = () => {
    const list = document.getElementById("veSrcList");
    if (!list) return;
    list.innerHTML = pendingSrcs.map((s, si) => {
      const parsed2 = window.LifeOSLink ? window.LifeOSLink.parseLuminaUri(s.uri) : null;
      const vid2 = parsed2 && parsed2.videoId;
      const thumb2 = vid2 ? `https://img.youtube.com/vi/${encodeURIComponent(vid2)}/mqdefault.jpg` : null;
      const href2 = window.LifeOSLink ? window.LifeOSLink.luminaUriToHttp(s.uri) : null;
      return `<div class="ve-src" data-si="${si}">
        ${thumb2 ? `<img class="ve-src-thumb" src="${esc(thumb2)}" alt="" loading="lazy">` : ""}
        <div class="ve-src-info">
          <div class="ve-src-title">${esc(s.title || s.label || t("fromVideo"))}</div>
          ${(parsed2 && parsed2.t != null) ? `<div class="ve-src-time">${fmtClock(parsed2.t)}</div>` : ""}
          ${s.context ? `<div class="ve-src-ctx">${esc(s.context)}</div>` : ""}
          ${href2 ? `<a class="ve-src-link" href="${esc(href2)}" target="_blank" rel="noopener">▶ ${t("watchVideo")}</a>` : ""}
        </div>
        <button class="icon-btn ve-rm-src" data-si="${si}" title="${esc(t("removeSrc"))}">${ICON.trash}</button>
      </div>`;
    }).join("") || `<div class="muted" style="font-size:.88rem">${t("noSources")}</div>`;
    list.querySelectorAll(".ve-rm-src").forEach((b) => b.onclick = () => {
      pendingSrcs.splice(parseInt(b.dataset.si, 10), 1); rerender();
    });
  };
  rerender();

  document.getElementById("veSave").onclick = async () => {
    const updated = {
      ...found.word,
      word: document.getElementById("veWord").value.trim() || found.word.word,
      kanji: document.getElementById("veKanji").value.trim(),
      reading: document.getElementById("veReading").value.trim() || found.word.reading,
      romaji: document.getElementById("veRomaji").value.trim(),
      meaning_en: document.getElementById("veMeaning").value.trim(),
      example: {
        ...(found.word.example || {}),
        jp: document.getElementById("veExJp").value.trim(),
        en: document.getElementById("veExEn").value.trim(),
      },
      sources: pendingSrcs,
      source: pendingSrcs[0] || null,
    };
    found.set.words[found.idx] = updated;
    const meta = SETSREG.custom.find((s) => s.id === found.setId);
    if (meta) { meta.count = found.set.words.length; }
    await idbPut(found.setId, found.set);
    saveSetsReg();
    if (activeSetId() === found.setId) await loadVocab();
    toast(t("savedWord"));
    go("/word/" + encodeURIComponent(id));
  };
}

/* ------------------------------------------------------------ LESSON INTRO */
function renderIntro(no) {
  const ws = BY_LESSON[no] || []; if (!ws.length) { go("/"); return; }
  if (S.lastLesson !== no) { S.lastLesson = no; save(); }
  const title = no === 0 ? t("extra") : `${t("lesson")} ${no}`;
  const list = ws.map((w) => {
    const box = S.progress[w.id]?.box || 0;
    const chips = (w.tags || []).map((g) => `<span class="tag-chip">${esc(g)}</span>`).join("");
    return `<div class="wl wl-tap" data-id="${w.id}">${rubyJp(w, "wl-jp")}<div class="wl-right"><span class="wl-en">${esc(w.meaning_en)}</span>${sourceLink(w)}${chips ? `<div class="wl-tags">${chips}</div>` : ""}</div><span class="wl-box ${box >= 4 ? "b" : ""}"></span></div>`;
  }).join("");

  // Build kanji section — unique CJK characters in this lesson
  const seen = new Set();
  const kanjiItems = [];
  for (const w of ws) {
    for (const ch of (w.kanji || w.word || "")) {
      if (ch >= "\u4e00" && ch <= "\u9fff" && !seen.has(ch)) {
        seen.add(ch);
        const info = kanjiInfo(ch);
        const link = `/kanji-lesson/${no}`;
        const kun = info?.kun?.[0]?.replace(/\..*/,"") || "";
        kanjiItems.push({ ch, info, link, kun });
      }
    }
  }
  const kanjiSection = kanjiItems.length ? `
    <details class="il-kanji-wrap"${kanjiItems.length <= 8 ? " open" : ""}>
      <summary class="section-head il-sum">漢字 Kanji (${kanjiItems.length}) · ${kanjiItems.filter((k) => kanjiLearned(k.ch)).length} ${L3("đã học", "learned", "習得")}</summary>
      <div class="il-kanji-grid">
        ${kanjiItems.map(({ ch, info, link, kun }) => `
          <button class="il-kanji-chip" onclick="go('${link}')">
            <span class="il-kanji-char">${ch}</span>
            <span class="il-kanji-sub">${info ? esc(info.meanings[0]) : "→"}</span>
            ${kun ? `<span class="il-kanji-kun">${esc(kun)}</span>` : ""}
          </button>`).join("")}
      </div>
    </details>` : "";

  app().innerHTML = `${topbarMin(title, "/lessons")}
    <div class="view intro">
      <div class="big">${esc(title)}</div>
      <div class="sub">${t("wordsN", ws.length)} · ${t("learnFirst")}</div>
      <div style="display:flex;gap:.7rem">
        <button class="btn btn-ink btn-block btn-lg" id="learnBtn">${t("learn")}</button>
        <button class="btn btn-ink-outline btn-block btn-lg" id="testBtn">${t("test")}</button>
      </div>
      ${kanjiSection}
      <div class="section-head" style="text-align:left;margin-left:.1rem">${t("reviewWords")}</div>
      <div class="wordlist">${list}</div>
    </div>`;
  bindBack("/");
  app().querySelectorAll(".wl-tap").forEach((el) => el.onclick = () => go("/word/" + encodeURIComponent(el.dataset.id)));
  document.getElementById("learnBtn").onclick = () => go("/learn/" + no);
  document.getElementById("testBtn").onclick = () => go("/quiz/" + no);
}

/* Lesson filter state for tag view — persists across re-renders of same tag */
let TAG_FILTER = { tag: null, on: null }; // on = Set of included lesson numbers, null = all

function saveTagFilter(tag) {
  S.settings.tagFilter = S.settings.tagFilter || {};
  if (TAG_FILTER.on) S.settings.tagFilter[tag] = [...TAG_FILTER.on]; else delete S.settings.tagFilter[tag];
  save();
}
function renderTagIntro(tag, _scrollTop) {
  const all = BY_TAG[tag] || []; if (!all.length) { go("/"); return; }

  // Reset filter when switching to a different tag
  if (TAG_FILTER.tag !== tag) {
    const saved = (S.settings.tagFilter || {})[tag];
    TAG_FILTER = { tag, on: saved ? new Set(saved) : null };
  }

  // Lessons present in this tag, sorted
  const lessonNos = [...new Set(all.map(w => w.lesson))].filter(Boolean).sort((a, b) => a - b);
  const multiLesson = lessonNos.length > 1;

  // Active set (null = all)
  const on = TAG_FILTER.on;
  const ws = on ? all.filter(w => on.has(w.lesson)) : all;

  const list = ws.map((w) => {
    const box = S.progress[w.id]?.box || 0;
    return `<div class="wl wl-tap" data-id="${w.id}">${rubyJp(w, "wl-jp")}<div class="wl-right"><span class="wl-en">${esc(w.meaning_en)}</span><span class="wl-lesson-tag">${t("lesson")} ${w.lesson}</span></div><span class="wl-box ${box >= 4 ? "b" : ""}"></span></div>`;
  }).join("");

  const filterRow = multiLesson ? `
    <div class="tf-row">
      <button class="tf-all ${!on ? "tf-active" : ""}" id="tfAll">All</button>
      ${lessonNos.map(n => {
        const active = on ? on.has(n) : true;
        const cnt = all.filter(w => w.lesson === n).length;
        return `<button class="tf-pill ${active ? "tf-active" : ""}" data-lesson="${n}">L${n}<span class="tf-cnt">${cnt}</span></button>`;
      }).join("")}
    </div>` : "";

  app().innerHTML = `${topbarMin(esc(tag), "/lessons")}
    <div class="view intro">
      <div class="big">${esc(tag)}</div>
      ${filterRow}
      <div class="sub tf-sub">${t("wordsN", ws.length)}${on ? ` · ${on.size} lesson${on.size > 1 ? "s" : ""}` : ""}</div>
      <button class="btn btn-ink btn-block btn-lg" id="testBtn" ${ws.length < 2 ? "disabled" : ""}>${t("test")}</button>
      <div class="section-head" style="text-align:left;margin-left:.1rem">${t("reviewWords")}</div>
      <div class="wordlist">${list}</div>
    </div>`;

  bindBack("/lessons");

  // Restore scroll
  if (_scrollTop) app().parentElement?.scrollTo?.(0, _scrollTop);

  // Word tap
  app().querySelectorAll(".wl-tap").forEach((el) => el.onclick = () => go("/word/" + encodeURIComponent(el.dataset.id)));

  // Test with filtered words
  document.getElementById("testBtn").onclick = () => {
    if (ws.length < 2) return;
    startQuiz({ type: "tag", tag, words: ws });
  };

  if (!multiLesson) return;

  // "All" pill
  document.getElementById("tfAll").onclick = () => {
    TAG_FILTER.on = null; saveTagFilter(tag);
    renderTagIntro(tag, app().scrollTop);
  };

  // Lesson pills — toggle individual lessons
  app().querySelectorAll(".tf-pill").forEach(btn => {
    btn.onclick = () => {
      const n = Number(btn.dataset.lesson);
      const cur = TAG_FILTER.on ? new Set(TAG_FILTER.on) : new Set(lessonNos);
      if (cur.has(n)) { cur.delete(n); } else { cur.add(n); }
      // If all lessons selected, collapse back to null (All)
      TAG_FILTER.on = cur.size === lessonNos.length ? null : cur.size === 0 ? new Set([n]) : cur;
      saveTagFilter(tag);
      renderTagIntro(tag, app().scrollTop);
    };
  });
}

/* ------------------------------------------------------------- LEARN cards */
let LRN = null;
function renderLearn(no) {
  const ws = BY_LESSON[no] || []; if (!ws.length) { go("/"); return; }
  if (S.lastLesson !== no) { S.lastLesson = no; save(); }
  // Learn goes in lesson order (not shuffled) so new words build up predictably;
  // only the test shuffles. The card is navigable back and forth.
  if (!LRN || LRN.no !== no) LRN = { no, order: ws, idx: 0, flipped: false };
  if (LRN.idx >= LRN.order.length) return renderLearnDone(no);
  const w = LRN.order[LRN.idx];
  const pct = Math.round((LRN.idx / LRN.order.length) * 100);
  app().innerHTML = `${topbarMin(`${t("lesson")} ${no}`, `/lesson/${no}`)}
    <div class="session">
      <div class="sess-top"><button class="close-x icon-btn" id="closeX">${ICON.close}</button><div class="progress"><span style="width:${pct}%"></span></div></div>
      <div class="q-area">
        <div class="lfc-wrap" id="lfcWrap">
          <div class="lfc${LRN.flipped ? " flipped" : ""}" id="lfc">
            <div class="lfc-front">
              ${wordHero(w, { rubyHidden: false, ink: true })}
              <div class="lfc-hint">${t("tapReveal")}</div>
            </div>
            <div class="lfc-back">
              ${w.picture ? `<img class="learn-pic" src="${esc(picSrc(w.picture))}" alt="">` : ""}
              <div class="lfc-reading">${esc(w.reading || w.word)}</div>
              <div class="lfc-meaning">${esc(w.meaning_en)}</div>
              ${w.example && w.example.jp ? `<div class="lfc-ex">${esc(w.example.jp)}</div>` : ""}
              <button class="icon-btn lfc-sound" id="spBack" aria-label="sound">${ICON.sound}</button>
            </div>
          </div>
        </div>
        <div class="nt-actions" style="margin-top:1.4rem">
          <button class="btn btn-ink-outline" id="prevBtn"${LRN.idx === 0 ? " disabled" : ""} aria-label="prev">${ICON.back}</button>
          <button class="btn btn-ink-outline" id="sp">${ICON.sound}${t("ntListen")}</button>
          <button class="btn btn-ink" id="nextBtn">${LRN.idx + 1 >= LRN.order.length ? t("startTest") : t("ntNext")} ${ICON.next}</button>
        </div>
        <div class="center muted mt" style="font-size:.8rem">${t("learnProgress", LRN.idx + 1, LRN.order.length)}</div>
      </div>
    </div>`;
  bindBack("/lesson/" + no);
  document.getElementById("closeX").onclick = () => goBack("/lesson/" + no);
  document.getElementById("sp").onclick = () => playWord(w);
  const spBack = document.getElementById("spBack");
  if (spBack) spBack.onclick = (e) => { e.stopPropagation(); playWord(w); };
  document.getElementById("prevBtn").onclick = () => { if (LRN.idx > 0) { LRN.idx--; LRN.flipped = false; renderLearn(no); } };
  document.getElementById("nextBtn").onclick = () => { srsUpdate(w.id, true); LRN.idx++; LRN.flipped = false; save(); renderLearn(no); };

  // Sync card height so the back face (absolutely positioned) never spills over
  // the buttons below. Re-run once the image has loaded — its height is 0 before.
  const syncLfc = () => {
    const lfc = document.getElementById("lfc");
    if (!lfc) return;
    const front = lfc.querySelector(".lfc-front");
    const back = lfc.querySelector(".lfc-back");
    if (front && back) lfc.style.minHeight = Math.max(front.scrollHeight, back.scrollHeight) + "px";
  };
  requestAnimationFrame(syncLfc);
  const lpic = document.querySelector(".learn-pic");
  if (lpic) { if (lpic.complete) syncLfc(); else { lpic.addEventListener("load", syncLfc); lpic.addEventListener("error", syncLfc); } }

  const lfc = document.getElementById("lfc");
  if (lfc) {
    lfc.onclick = (e) => {
      if (e.target.closest(".lfc-sound")) return; // let sound button handle itself
      LRN.flipped = !LRN.flipped;
      lfc.classList.toggle("flipped", LRN.flipped);
      if (LRN.flipped) playWord(w);
    };
  }
  if (LRN.flipped) playWord(w); // in-gesture when triggered by Next
}
function renderLearnDone(no) {
  LRN = null;
  app().innerHTML = `${topbarMin(`${t("lesson")} ${no}`)}
    <div class="view result">
      <div class="enso">${ENSO}</div>
      <div class="big">${t("learnDone")}</div>
      <button class="btn btn-ink btn-block btn-lg" id="testBtn">${t("startTest")}</button>
      <button class="btn btn-block mt" id="homeBtn">${t("backHome")}</button>
    </div>`;
  bindBack("/");
  document.getElementById("testBtn").onclick = () => go("/quiz/" + no);
  document.getElementById("homeBtn").onclick = () => go("/");
}

/* ------------------------------------------------------------ WRITE (kanji drawing practice) */
let WRT = null;
const HAS_KANJI = /[\u4E00-\u9FFF]/;

function writePool() {
  return VOCAB.filter((w) => HAS_KANJI.test(w.kanji || w.word));
}

function strokeOrderUrl(kanji) {
  // Extract first CJK character and build KanjiVG jsDelivr CDN URL
  const m = kanji.match(/[\u4E00-\u9FFF]/);
  if (!m) return null;
  const hex = m[0].codePointAt(0).toString(16).padStart(5, "0");
  return `https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/${hex}.svg`;
}

/* ============================================================ KANJI HUB */

function renderKanjiHub() {
  const data = window.N5_KANJI_DATA || [];
  const groups = window.N5_KANJI_GROUPS || [];
  if (!data.length) {
    document.getElementById("app").innerHTML = `<div class="page-wrap">${topbarMin("漢字 N5","/")}<p style="padding:1rem">Data not loaded.</p></div>`;
    return;
  }
  const byGroup = new Map();
  for (const k of groups) byGroup.set(k.key, []);
  for (const k of data) (byGroup.get(k.group) || byGroup.get("misc")).push(k);

  const rows = groups.map(g => {
    const ks = byGroup.get(g.key) || [];
    if (!ks.length) return "";
    const preview = ks.slice(0, 8).map(k => `<span class="kh-prev-char">${k.char}</span>`).join("");
    return `<button class="kh-group-card" onclick="go('/kanji-group/${encodeURIComponent(g.key)}')">
      <div class="kh-group-top">
        <span class="kh-group-ja">${g.labelJa}</span>
        <span class="kh-group-en">${g.labelEn}</span>
        <span class="kh-group-count">${ks.length}</span>
      </div>
      <div class="kh-group-preview">${preview}</div>
    </button>`;
  }).join("");

  document.getElementById("app").innerHTML = `
    <div class="page-wrap">
      ${topbarMin("漢字", "/")}
      <div class="page-body">
        <button class="kh-lesson-entry" onclick="go('/kanji-lessons')">
          <span class="kh-le-icon">課</span>
          <div class="kh-le-text">
            <div class="kh-le-title">${L3("Theo bài học", "By lesson", "課ごと")}</div>
            <div class="kh-le-sub">${L3("Kanji theo từng bài Minna no Nihongo", "Kanji grouped by Minna no Nihongo lesson", "みんなの日本語の課別")}</div>
          </div>
          <span class="kh-le-arr">›</span>
        </button>
        <div class="kh-divider">N5 Reference</div>
        <p class="kh-intro">${data.length} kanji · JLPT N5</p>
        <div class="kh-grid">${rows}</div>
        <div class="kh-write-link">
          <button class="btn-outline" onclick="go('/write')">✏ 書く練習 (Writing Practice)</button>
        </div>
      </div>
    </div>`;
  bindBack();
}

function renderKanjiGroup(groupKey) {
  const data = window.N5_KANJI_DATA || [];
  const groups = window.N5_KANJI_GROUPS || [];
  const g = groups.find(x => x.key === groupKey);
  const ks = data.filter(k => k.group === groupKey);
  const title = g ? `${g.labelJa} ${g.labelEn}` : groupKey;

  const tiles = ks.map(k => `
    <button class="kg-tile" onclick="go('/kanji-detail/${encodeURIComponent(k.char)}')">
      <span class="kg-tile-char">${k.char}</span>
      <span class="kg-tile-mean">${k.meanings[0]}</span>
      <span class="kg-tile-strokes">${k.strokes}画</span>
    </button>`).join("");

  document.getElementById("app").innerHTML = `
    <div class="page-wrap">
      ${topbarMin(title, "/kanji")}
      <div class="page-body">
        <div class="kg-grid">${tiles}</div>
      </div>
    </div>`;
  bindBack();
}

function renderKanjiDetail(char) {
  const k = kanjiInfo(char);
  if (!k) {
    app().innerHTML = `${topbarMin(char, "/kanji")}<div class="view"><p class="center muted mt">Not found.</p></div>`;
    return;
  }

  // Find vocab examples that contain this kanji
  const examples = VOCAB.filter(w =>
    (w.kanji && w.kanji.includes(char)) || (w.word && w.word.includes(char))
  ).slice(0, 6);

  const exHtml = examples.length ? `
    <div class="kd-section">
      <div class="kd-section-title">例 Examples</div>
      ${examples.map(w => `
        <div class="kd-example" onclick="go('/word/${encodeURIComponent(w.id)}')">
          <span class="kd-ex-word">${w.kanji || w.word}</span>
          <span class="kd-ex-read">${w.reading || w.romaji || ""}</span>
          <span class="kd-ex-mean">${w.meaning_en || ""}</span>
        </div>`).join("")}
    </div>` : "";

  const onHtml = k.on.length ? `<div class="kd-read-row"><span class="kd-read-label">音</span>${k.on.map(r=>`<span class="kd-on">${r}</span>`).join("")}</div>` : "";
  const kunHtml = k.kun.length ? `<div class="kd-read-row"><span class="kd-read-label">訓</span>${k.kun.map(r=>`<span class="kd-kun">${r}</span>`).join("")}</div>` : "";
  const groupKey = k.group;

  document.getElementById("app").innerHTML = `
    <div class="page-wrap">
      ${topbarMin(char, groupKey ? `/kanji-group/${encodeURIComponent(groupKey)}` : "/kanji")}
      <div class="page-body">
        <div class="kd-hero">
          <div class="kd-big-char">${char}</div>
          <div class="kd-meanings">${k.meanings.join(", ")}</div>
          <div class="kd-strokes-label">${k.strokes ? k.strokes + " strokes · " : ""}${kanjiDots(char)}</div>
        </div>
        <div class="kd-readings">
          ${onHtml}
          ${kunHtml}
        </div>
        <div class="kd-section">
          <div class="kd-section-title">筆順 Stroke order</div>
          <div class="kd-stroke-wrap" id="kdGuide">
            <div class="kd-stroke-loading">Loading…</div>
          </div>
        </div>
        ${exHtml}
        <div class="kd-actions">
          <button class="btn-primary" onclick="wrtStartSingle('${esc(char)}')">✏ Practice writing</button>
        </div>
      </div>
    </div>`;
  bindBack();

  // Load KanjiVG stroke order
  const url = strokeOrderUrl(char);
  if (!url) return;
  fetch(url).then(r => r.text()).then(svg => {
    const wrap = document.getElementById("kdGuide");
    if (!wrap) return;
    const parser = new DOMParser();
    const doc = parser.parseFromString(svg, "image/svg+xml");
    const svgEl = doc.querySelector("svg");
    if (!svgEl) return;
    svgEl.querySelector('[id*="StrokeNumbers"]')?.remove();
    svgEl.setAttribute("viewBox","0 0 109 109");
    svgEl.setAttribute("width","100%");
    svgEl.setAttribute("height","100%");
    svgEl.removeAttribute("style");
    // Number each stroke
    const paths = Array.from(svgEl.querySelectorAll('[id*="StrokePaths"] path, path'));
    paths.forEach((p, i) => {
      p.setAttribute("stroke-width","3.5");
      p.setAttribute("stroke","currentColor");
      p.setAttribute("fill","none");
      p.setAttribute("opacity", String(0.25 + (i / Math.max(paths.length - 1, 1)) * 0.75));
    });
    wrap.innerHTML = "";
    wrap.appendChild(document.importNode(svgEl, true));
  }).catch(() => {
    const wrap = document.getElementById("kdGuide");
    if (wrap) wrap.innerHTML = `<span style="opacity:.4;font-size:.85rem">Stroke order unavailable</span>`;
  });
}

/* ---- kanji data lookup + progress ---- */
let _kanjiMap = null;
function kanjiInfo(ch) {
  if (!_kanjiMap) _kanjiMap = new Map((window.N5_KANJI_DATA || []).map((k) => [k.char, { ...k, n5: true }]));
  const hit = _kanjiMap.get(ch); if (hit) return hit;
  const e = (window.KANJI_EXTRA || {})[ch];
  return e ? { char: ch, on: e[0], kun: e[1], meanings: [e[2]], n5: false } : null;
}
const KANJI_IVL = [0, 1, 2, 4, 8, 16];
const dayNum = () => Math.floor(Date.now() / 864e5);
function kanjiBox(ch) { return S.kanji[ch]?.box || 0; }
function kanjiLearned(ch) { return kanjiBox(ch) >= 3; }
function kanjiIsDue(ch) { const r = S.kanji[ch]; return !!r && r.due <= dayNum(); }
function dueKanji() { return Object.keys(S.kanji).filter(kanjiIsDue); }
function kanjiRecord(ch, ok) {
  const r = S.kanji[ch] || { box: 0, ok: 0, bad: 0, due: 0 };
  if (ok) { r.ok++; r.box = Math.min(5, r.box + 1); } else { r.bad++; r.box = Math.max(0, r.box - 1); }
  r.due = dayNum() + KANJI_IVL[r.box];
  S.kanji[ch] = r; save();
}
function kanjiHubSub() {
  const learned = Object.keys(S.kanji).filter(kanjiLearned).length, due = dueKanji().length;
  const base = learned ? L3(`${learned} kanji đã học`, `${learned} kanji learned`, `${learned}漢字習得`) : t("writeSub");
  return due ? `${base} · ${L3(`${due} cần ôn`, `${due} due`, `${due}件復習`)}` : base;
}
function kanjiDots(ch) {
  const b = kanjiBox(ch);
  return `<span class="k-dots" aria-label="${b}/5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= b ? "on" : ""}"></i>`).join("")}</span>`;
}

/* Helper — build a pseudo vocab entry for a bare kanji character */
function kanjiPseudo(char) {
  const info = kanjiInfo(char);
  return {
    id: `__kanji__${char}`,
    word: char, kanji: char,
    reading: info ? (info.kun[0]?.replace(/\..*/, "") || info.on[0] || "") : "",
    meaning_en: info ? info.meanings[0] : char,
  };
}

/* Called from kanji detail "Practice writing" — starts write session for one char */
function wrtStartDue() {
  const pool = dueKanji().slice(0, 10).map(kanjiPseudo);
  if (!pool.length) { toast(L3("Không có kanji cần ôn", "No kanji due", "復習する漢字はありません")); return; }
  WRT = { pool: shuffle(pool), idx: 0, revealed: false, back: "/kanji" };
  go("/write-session");
}
function wrtStartSingle(char, back) {
  const pseudo = kanjiPseudo(char);
  WRT = { pool: [pseudo], idx: 0, revealed: false, back: back || "/kanji" };
  go("/write-session");
}

/* Start write session for all kanji in a lesson */
function wrtStartLesson(no, chars) {
  const pool = chars.map(c => kanjiPseudo(c));
  WRT = { pool: shuffle([...pool]), idx: 0, revealed: false, back: `/kanji-lesson/${no}` };
  go("/write-session");
}

/* ============================================================ KANJI-BY-LESSON */

/* Extract unique kanji from a word list; returns [{char, info, words[]}] */
function lessonKanjiItems(ws) {
  const map = new Map();
  for (const w of ws) {
    for (const ch of (w.kanji || w.word || "")) {
      if (ch < "\u4e00" || ch > "\u9fff") continue;
      if (!map.has(ch)) map.set(ch, { char: ch, info: kanjiInfo(ch), words: [] });
      map.get(ch).words.push(w);
    }
  }
  return [...map.values()];
}

/* /kanji-lessons — overview: all lessons with their kanji count + progress */
function renderKanjiLessons() {
  const lessons = Object.keys(BY_LESSON).map(Number).filter((n) => n > 0).sort((a, b) => a - b);
  const rows = lessons.map((no) => {
    const items = lessonKanjiItems(BY_LESSON[no] || []);
    if (!items.length) return "";
    const learned = items.filter((i) => kanjiLearned(i.char)).length;
    const due = items.filter((i) => kanjiIsDue(i.char)).length;
    const pct = Math.round((learned / items.length) * 100);
    const preview = items.slice(0, 8).map((it) => `<span class="kll-prev${kanjiLearned(it.char) ? " ok" : ""}">${it.char}</span>`).join("");
    return `<button class="kll-row" onclick="go('/kanji-lesson/${no}')">
      <div class="kll-left">
        <span class="kll-no">${t("lesson")} ${no}</span>
        <span class="kll-count">${learned}/${items.length} 漢字${due ? ` · ${due}↻` : ""}</span>
        <span class="kll-bar"><i style="width:${pct}%"></i></span>
      </div>
      <div class="kll-preview">${preview}</div>
    </button>`;
  }).join("");
  app().innerHTML = `${topbarMin("漢字 · " + L3("Theo bài", "By lesson", "課ごと"), "/kanji")}
    <div class="view">${rows || `<p class="center muted mt">${L3("Chưa có kanji.", "No kanji found.", "漢字がありません。")}</p>`}</div>`;
}

/* /kanji-lesson/:no — per-lesson kanji cards with vocab usage */
function renderKanjiLesson(no) {
  const ws = BY_LESSON[no] || [];
  const items = lessonKanjiItems(ws);
  const cards = items.map(({ char, info, words }) => {
    const onHtml = info?.on?.length ? `<div class="kl-read-row"><span class="kl-rl">音</span>${info.on.map((r) => `<span class="kd-on">${r}</span>`).join("")}</div>` : "";
    const kunHtml = info?.kun?.length ? `<div class="kl-read-row"><span class="kl-rl">訓</span>${info.kun.map((r) => `<span class="kd-kun">${r}</span>`).join("")}</div>` : "";
    const meaning = info ? `<div class="kl-meaning">${esc(info.meanings.join(", "))}</div>` : "";
    const seen = new Set();
    const uniq = words.filter((w) => seen.has(w.id) ? false : seen.add(w.id));
    const wordChips = uniq.map((w) => `<button class="kl-word-chip" onclick="go('/word/${encodeURIComponent(w.id)}')">${rubyJp(w, "kl-ruby")}</button>`).join("");
    return `<div class="kl-card">
      <div class="kl-card-head">
        <span class="kl-char">${char}</span>
        <div class="kl-card-info">
          <div class="kl-badges">${info?.n5 ? `<span class="kl-n5-badge">N5</span>` : ""}${kanjiDots(char)}${kanjiIsDue(char) ? `<span class="kl-due">↻</span>` : ""}</div>
          ${onHtml}${kunHtml}${meaning}
        </div>
        <div class="kl-card-actions">
          ${info ? `<button class="kl-detail-btn" onclick="go('/kanji-detail/${encodeURIComponent(char)}')" aria-label="detail">詳</button>` : ""}
          <button class="kl-prac-btn" onclick="wrtStartSingle('${char}','/kanji-lesson/${no}')" aria-label="practice">✏</button>
        </div>
      </div>
      <div class="kl-words">${wordChips}</div>
    </div>`;
  }).join("");
  const learned = items.filter((i) => kanjiLearned(i.char)).length;
  const practiceAll = items.length
    ? `<button class="btn btn-ink btn-block kl-all-btn" onclick="wrtStartLesson(${no},[${items.map((i) => `'${i.char}'`).join(",")}])">✏ ${L3(`Luyện cả ${items.length} kanji`, `Practice all ${items.length} kanji`, `${items.length}漢字をまとめて練習`)}</button>
       <div class="kl-prog">${learned}/${items.length} ${L3("đã học", "learned", "習得")}</div>` : "";
  app().innerHTML = `${topbarMin(`${t("lesson")} ${no} · 漢字`, "/kanji-lessons")}
    <div class="view">${practiceAll}<div class="kl-cards">${cards}</div></div>`;
}

function renderWriteIntro() {
  const pool = writePool();
  if (!pool.length) {
    app().innerHTML = `${topbarMin(t("writeTitle"))}<div class="view"><p class="center muted mt">${esc(t("writeEmpty"))}</p></div>`;
    bindBack("/"); return;
  }
  WRT = null;

  // Group by lesson
  const groups = new Map();
  pool.forEach(w => {
    const key = w.lesson ?? 0;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  });
  const sortedLessons = [...groups.keys()].sort((a, b) => a - b);

  function lessonLabel(n) {
    if (LANG === "ja") return `第${n}課`;
    if (LANG === "en") return `Lesson ${n}`;
    return `Bài ${n}`;
  }

  // Preview kanji tiles (non-interactive, decorative)
  function previewKanji(words) {
    return words.slice(0, 6).map(w => {
      const display = (w.kanji || w.word).match(/[\u4E00-\u9FFF]/g)?.[0] || (w.kanji || w.word)[0];
      return `<span class="wrt-row-kanji">${esc(display)}</span>`;
    }).join("") + (words.length > 6 ? `<span class="wrt-row-more">+${words.length - 6}</span>` : "");
  }

  const rowsHtml = sortedLessons.map(lesson => {
    const words = groups.get(lesson);
    return `<button class="wrt-lesson-row" data-lesson="${lesson}">
      <div class="wrt-row-left">
        <span class="wrt-row-label">${lessonLabel(lesson)}</span>
        <span class="wrt-row-count">${words.length} từ</span>
      </div>
      <div class="wrt-row-preview">${previewKanji(words)}</div>
      <span class="wrt-row-arrow">›</span>
    </button>`;
  }).join("");

  app().innerHTML = `${topbarMin(t("writeTitle"))}
    <div class="view wrt-lesson-list">
      <button class="wrt-lesson-row wrt-lesson-all" data-lesson="all">
        <div class="wrt-row-left">
          <span class="wrt-row-label">${LANG === "ja" ? "全部" : LANG === "en" ? "All lessons" : "Tất cả"}</span>
          <span class="wrt-row-count">${pool.length} từ</span>
        </div>
        <div class="wrt-row-preview">${previewKanji(pool)}</div>
        <span class="wrt-row-arrow">›</span>
      </button>
      <div class="wrt-lesson-divider"></div>
      ${rowsHtml}
    </div>`;

  bindBack("/");

  document.querySelector(".wrt-lesson-list").addEventListener("click", e => {
    const row = e.target.closest(".wrt-lesson-row");
    if (!row) return;
    const lesson = row.dataset.lesson;
    const chosen = lesson === "all" ? pool : groups.get(Number(lesson)) || [];
    WRT = { pool: shuffle([...chosen]), idx: 0, revealed: false, back: "/write" };
    go("/write-session");
  });
}

function renderWriteSession() {
  if (!WRT || WRT.idx >= WRT.pool.length) return renderWriteDone();

  const w = WRT.pool[WRT.idx];
  const target = w.kanji || w.word;
  const pct = Math.round((WRT.idx / WRT.pool.length) * 100);
  const soUrl = strokeOrderUrl(target);
  if (WRT.itemIdx !== WRT.idx) { WRT.itemIdx = WRT.idx; WRT.phase = soUrl ? "watch" : "free"; }

  // Render all states at once; reveal is toggled in-place (canvas preserved)
  app().innerHTML = `${topbarMin(t("writeTitle"), WRT.back || "/write")}
    <div class="session">
      <div class="sess-top">
        <button class="close-x icon-btn" id="closeX">${ICON.close}</button>
        <div class="progress"><span style="width:${pct}%"></span></div>
      </div>
      <div class="q-area wrt-area">

        ${soUrl ? `<div class="wrt-phases" id="wrtPhases">${["watch", "trace", "recall"].map((ph, i) => `<button data-phase="${ph}" class="${WRT.phase === ph ? "on" : ""}"><small>${i + 1}</small>${esc(phaseLabel(ph))}</button>`).join("")}</div>` : ""}

        <!-- Word hint above canvas — full word with furigana + meaning + sound -->
        <div class="wrt-hint-bar">
          <div class="wrt-hint-bar-word">
            <div class="wrt-hint-word">${rubyJp(w, "wrt-ruby")}</div>
            <div class="wrt-hint-meaning">${esc(w.meaning_en)}</div>
          </div>
          <button class="icon-btn" id="wrtSound" title="play">${ICON.sound}</button>
        </div>

        <div class="wrt-canvas-wrap${WRT.phase === "watch" ? " is-watch" : ""}">
          <!-- SVG guide underlay — rendered below canvas, pointer-events:none -->
          <div class="wrt-guide" id="wrtGuide"></div>

          <!-- Drawing canvas — transparent bg so guide shows through -->
          <canvas id="wrtCanvas" class="wrt-canvas"></canvas>

          <!-- Stroke counter badge — bottom-right corner -->
          ${soUrl ? `<div class="wrt-stroke-badge" id="wrtStrokeBadge">
            <span class="wrt-so-label">${esc(t("strokeOrder"))}</span>
            <span class="wrt-so-counter" id="wrtStrokeCounter">…</span>
          </div>` : ""}
        </div>

        <!-- Example sentence — always shown below canvas -->
        ${w.example && w.example.jp ? `<div class="wrt-reveal-ex">${esc(w.example.jp)}</div>` : ""}

        <!-- Clear button always visible; grade buttons appear after all strokes -->
        <div class="wrt-actions hidden" id="wrtActWatch">
          <button class="btn btn-ink-outline btn-block" id="wrtReplay">↻ ${L3("Xem lại", "Replay", "もう一度")}</button>
          <button class="btn btn-ink btn-block" id="wrtToTrace">${esc(phaseLabel("trace"))} →</button>
        </div>
        <div class="wrt-actions${WRT.phase === "watch" ? " hidden" : ""}" id="wrtActPre">
          <button class="btn btn-ink-outline btn-block" id="wrtClear">${esc(t("writeClear"))}</button>
          <button class="btn btn-ink btn-block${soUrl ? " hidden" : ""}" id="wrtShow">${esc(t("writeShow"))}</button>
        </div>

        <!-- Grade buttons — shown after guide completes (or reveal for free-draw) -->
        <div class="wrt-actions hidden" id="wrtActPost">
          <button class="btn btn-block btn-wrt-wrong" id="wrtWrong">${esc(t("writeWrong"))}</button>
          <button class="btn btn-block btn-wrt-correct" id="wrtCorrect">${esc(t("writeCorrect"))}</button>
        </div>

        <div class="center muted" style="font-size:.8rem;margin-top:.5rem">${t("writeProgress", WRT.idx + 1, WRT.pool.length)}</div>
      </div>
    </div>`;

  const wrtBack = WRT.back || "/write";
  bindBack(wrtBack);
  document.getElementById("closeX").onclick = () => {
    wrtClearTimers();
    const c = document.getElementById("wrtCanvas");
    if (c?._wrtRO) { c._wrtRO.disconnect(); delete c._wrtRO; }
    WRT = null; WRT_GUIDE = null; goBack(wrtBack);
  };
  document.getElementById("wrtSound").onclick = () => playWord(w);
  document.getElementById("wrtClear").onclick = () => { wrtClearCanvas(); if (WRT_GUIDE) wrtRedrawCompleted(); };

  // Free-draw mode (no guide available): keep "Show answer" button
  const showBtn = document.getElementById("wrtShow");
  if (showBtn) {
    showBtn.onclick = () => {
      WRT.revealed = true;
      document.getElementById("wrtActPre").classList.add("hidden");
      document.getElementById("wrtActPost").classList.remove("hidden");
      wrtDrawRef(target);
    };
  }

  const grade = (ok) => {
    if (!String(w.id).startsWith("__kanji__")) srsUpdate(w.id, ok);
    const ch = target.match(/[\u4E00-\u9FFF]/)?.[0];
    if (ch) kanjiRecord(ch, ok);
    save(); wrtClearTimers();
    WRT.idx++; WRT.revealed = false; WRT_GUIDE = null; renderWriteSession();
  };
  document.getElementById("wrtWrong").onclick = () => grade(false);
  document.getElementById("wrtCorrect").onclick = () => grade(true);
  document.querySelectorAll("#wrtPhases [data-phase]").forEach((b) => b.onclick = () => wrtSetPhase(b.dataset.phase));
  document.getElementById("wrtReplay").onclick = () => wrtPlayWatch();
  document.getElementById("wrtToTrace").onclick = () => wrtSetPhase("trace");

  WRT_GUIDE = null;
  wrtInitCanvas();
  // Load guide async after canvas is sized; wrtHandleStroke activates once WRT_GUIDE is set
  if (soUrl) wrtLoadGuide(soUrl);
}

/* ---- Writing phases: watch (animated stroke order) → trace (guide) → recall (no guide) ---- */
function phaseLabel(p) {
  const L = { watch: ["Xem", "Watch", "見る"], trace: ["Tô theo", "Trace", "なぞる"], recall: ["Nhớ lại", "Recall", "思い出す"] }[p];
  return LANG === "ja" ? L[2] : LANG === "en" ? L[1] : L[0];
}
function wrtClearTimers() { if (WRT_GUIDE?.timers) { WRT_GUIDE.timers.forEach(clearTimeout); WRT_GUIDE.timers = []; } }
function wrtStyleStroke(el, stroke, width, op) {
  el.setAttribute("fill", "none"); el.setAttribute("stroke-linecap", "round"); el.setAttribute("stroke-linejoin", "round");
  el.setAttribute("stroke", stroke); el.setAttribute("stroke-width", width); el.setAttribute("stroke-opacity", op);
}
function wrtPlayWatch() {
  if (!WRT_GUIDE) return;
  wrtClearTimers();
  const g = WRT_GUIDE, css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue("--canvas-ink").trim() || "#211e19";
  const accent = css.getPropertyValue("--indigo").trim() || "#35426d";
  const eink = document.documentElement.getAttribute("data-theme") === "eink";
  const STEP = eink ? 800 : 700;
  g.strokes.forEach(({ liveEl }) => { if (liveEl) { liveEl.classList.remove("wrt-anim"); wrtStyleStroke(liveEl, ink, 3, "0"); } });
  const counter = document.getElementById("wrtStrokeCounter");
  const settle = (i) => { const el = g.strokes[i]?.liveEl; if (el) { el.classList.remove("wrt-anim"); wrtStyleStroke(el, ink, eink ? 4 : 3, eink ? "0.6" : "0.45"); } };
  g.strokes.forEach(({ liveEl }, i) => {
    g.timers.push(setTimeout(() => {
      if (i > 0) settle(i - 1);
      if (!liveEl) return;
      wrtStyleStroke(liveEl, accent, eink ? 6 : 5, "0.9");
      if (!eink) {
        liveEl.style.setProperty("--stroke-len", `${(liveEl.getTotalLength ? liveEl.getTotalLength() : 400).toFixed(0)}px`);
        void liveEl.getBoundingClientRect();
        liveEl.classList.add("wrt-anim");
      }
      if (counter) counter.textContent = `${i + 1} / ${g.strokes.length}`;
    }, i * STEP));
  });
  g.timers.push(setTimeout(() => { settle(g.strokes.length - 1); if (counter) counter.textContent = "✓"; }, g.strokes.length * STEP));
}
function wrtSetPhase(p) {
  if (!WRT) return;
  WRT.phase = p;
  if (WRT_GUIDE) { wrtClearTimers(); WRT_GUIDE.cur = 0; WRT_GUIDE.completedPts = []; WRT_GUIDE.miss = 0; WRT_GUIDE.hint = false; }
  wrtClearCanvas();
  document.querySelectorAll("#wrtPhases [data-phase]").forEach((b) => b.classList.toggle("on", b.dataset.phase === p));
  document.querySelector(".wrt-canvas-wrap")?.classList.toggle("is-watch", p === "watch");
  const show = (id, v) => document.getElementById(id)?.classList.toggle("hidden", !v);
  show("wrtActWatch", p === "watch"); show("wrtActPre", p !== "watch"); show("wrtActPost", false);
  if (p === "watch") wrtPlayWatch(); else wrtUpdateGuide();
}

// Draw the reference kanji faintly under existing strokes via compositing
function wrtDrawRef(char) {
  const canvas = document.getElementById("wrtCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const size = Math.min(canvas.width, canvas.height) * 0.78;
  ctx.save();
  ctx.globalCompositeOperation = "destination-over"; // draw behind existing strokes
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--indigo").trim() || "#35426d";
  ctx.font = `${size}px var(--mincho, serif)`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(char, canvas.width / 2, canvas.height / 2);
  ctx.restore();
}

/* ---- Stroke guide + auto-comparison state ---- */
let WRT_GUIDE = null; // { strokes:[{refPts, liveEl}], cur, completedPts }

// Convert SVG path d-string to canvas-space point array (KanjiVG viewBox is 109×109)
function svgPathToPoints(d, scale, n = 32) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 109 109");
  svg.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none";
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", d);
  svg.appendChild(p);
  document.body.appendChild(svg);
  const len = p.getTotalLength();
  const pts = [];
  for (let i = 0; i < n; i++) {
    const pt = p.getPointAtLength((i / (n - 1)) * len);
    pts.push([pt.x * scale, pt.y * scale]);
  }
  document.body.removeChild(svg);
  return pts;
}

// Stroke matching via Procrustes analysis + mean distance (same approach as hanzi-writer / curve-matcher)
function wrtResample(pts, n) {
  if (pts.length < 2) return Array(n).fill(pts[0] || [0,0]);
  const dists = [0];
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0]-pts[i-1][0], dy = pts[i][1]-pts[i-1][1];
    dists.push(dists[i-1] + Math.sqrt(dx*dx + dy*dy));
  }
  const total = dists[dists.length-1];
  if (total === 0) return Array(n).fill(pts[0]);
  const result = []; let j = 0;
  for (let i = 0; i < n; i++) {
    const target = (i/(n-1)) * total;
    while (j < dists.length-2 && dists[j+1] < target) j++;
    const t = dists[j+1]===dists[j] ? 0 : (target-dists[j])/(dists[j+1]-dists[j]);
    result.push([pts[j][0]+t*(pts[j+1][0]-pts[j][0]), pts[j][1]+t*(pts[j+1][1]-pts[j][1])]);
  }
  return result;
}

// Procrustes: center + scale to unit RMS, return normalized pts
function wrtProcrustes(pts) {
  const cx = pts.reduce((s,p)=>s+p[0],0)/pts.length;
  const cy = pts.reduce((s,p)=>s+p[1],0)/pts.length;
  const c = pts.map(p=>[p[0]-cx, p[1]-cy]);
  const rms = Math.sqrt(c.reduce((s,p)=>s+p[0]*p[0]+p[1]*p[1],0)/c.length) || 1;
  return c.map(p=>[p[0]/rms, p[1]/rms]);
}

// Similarity score [0,1] using Procrustes + optimal rotation (1 = identical)
function wrtShapeSimilarity(a, b) {
  const N = 50;
  const pa = wrtProcrustes(wrtResample(a, N));
  const pb = wrtProcrustes(wrtResample(b, N));
  // Find optimal rotation angle that minimises distance (closed-form 2-D solution)
  let cross = 0, dot = 0;
  for (let i = 0; i < N; i++) { cross += pa[i][0]*pb[i][1]-pa[i][1]*pb[i][0]; dot += pa[i][0]*pb[i][0]+pa[i][1]*pb[i][1]; }
  const theta = Math.atan2(cross, dot);
  const cos = Math.cos(-theta), sin = Math.sin(-theta);
  const pbR = pb.map(([x,y])=>[x*cos-y*sin, x*sin+y*cos]);
  const mean = pa.reduce((s,p,i)=>s+Math.hypot(p[0]-pbR[i][0],p[1]-pbR[i][1]),0)/N;
  return Math.max(0, 1-mean);
}

async function wrtLoadGuide(url) {
  WRT_GUIDE = null;
  const guideEl = document.getElementById("wrtGuide");
  if (!guideEl) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const svgText = await res.text();
    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    if (doc.documentElement.nodeName === "parsererror") throw new Error();
    const svgEl = doc.documentElement;
    svgEl.querySelector('[id*="StrokeNumbers"]')?.remove();

    const group = svgEl.querySelector('[id*="StrokePaths"]');
    const refPaths = Array.from((group || svgEl).querySelectorAll("path"));
    if (!refPaths.length) throw new Error();

    const canvas = document.getElementById("wrtCanvas");
    if (!canvas) throw new Error();
    // Use offsetWidth (layout size) as the authoritative size for scale calculation.
    // canvas.width may be 0 if the rAF resize hasn't fired yet.
    const displayW = canvas.offsetWidth || canvas.width || 300;
    const scale = displayW / 109;

    // Inject SVG into guide overlay
    svgEl.setAttribute("viewBox", "0 0 109 109");
    svgEl.setAttribute("width", "100%");
    svgEl.setAttribute("height", "100%");
    svgEl.removeAttribute("style");
    guideEl.innerHTML = "";
    guideEl.appendChild(document.importNode(svgEl, true));

    const liveSvg = guideEl.querySelector("svg");
    const liveGroup = liveSvg.querySelector('[id*="StrokePaths"]') || liveSvg;
    const livePaths = Array.from(liveGroup.querySelectorAll("path"));

    WRT_GUIDE = {
      strokes: refPaths.map((p, i) => ({
        refPts: svgPathToPoints(p.getAttribute("d"), scale),
        liveEl: livePaths[i],
      })),
      cur: 0,
      completedPts: [],
      timers: [], miss: 0, hint: false,
    };
    wrtSetPhase(WRT?.phase && WRT.phase !== "free" ? WRT.phase : "trace");
  } catch {
    // No guide (offline / not in KanjiVG) — free draw with self-grading
    WRT_GUIDE = null;
    if (WRT) WRT.phase = "free";
    document.getElementById("wrtPhases")?.classList.add("hidden");
    document.getElementById("wrtShow")?.classList.remove("hidden");
    document.getElementById("wrtActPre")?.classList.remove("hidden");
    document.getElementById("wrtActWatch")?.classList.add("hidden");
    document.querySelector(".wrt-canvas-wrap")?.classList.remove("is-watch");
    const b = document.getElementById("wrtStrokeBadge"); if (b) b.classList.add("hidden");
  }
}

function wrtUpdateGuide() {
  if (!WRT_GUIDE) return;
  const css = getComputedStyle(document.documentElement);
  const ink    = css.getPropertyValue("--canvas-ink").trim() || "#211e19";
  const accent = css.getPropertyValue("--indigo").trim() || "#35426d";
  const eink   = document.documentElement.getAttribute("data-theme") === "eink";

  // E-ink: higher opacity (reflective display, no backlight)
  const OP = eink
    ? { done: "0.35", cur: "0.80", future: "0.20" }
    : { done: "0.14", cur: "0.55", future: "0.07" };

  WRT_GUIDE.strokes.forEach(({liveEl}, i) => {
    if (!liveEl) return;
    liveEl.setAttribute("fill", "none");
    liveEl.setAttribute("stroke-linecap", "round");
    liveEl.setAttribute("stroke-linejoin", "round");
    liveEl.removeAttribute("display");
    liveEl.classList.remove("wrt-anim");

    if (WRT?.phase === "recall" && i >= WRT_GUIDE.cur && !(i === WRT_GUIDE.cur && WRT_GUIDE.hint)) {
      liveEl.setAttribute("stroke-opacity", "0");
      return;
    }
    if (i < WRT_GUIDE.cur) {
      liveEl.setAttribute("stroke", ink);
      liveEl.setAttribute("stroke-width", eink ? "4" : "3");
      liveEl.setAttribute("stroke-opacity", OP.done);
    } else if (i === WRT_GUIDE.cur) {
      liveEl.setAttribute("stroke", accent);
      liveEl.setAttribute("stroke-width", eink ? "6" : "5");
      liveEl.setAttribute("stroke-opacity", OP.cur);
      if (!eink) {
        // Animated draw-in only for non-eink (animation is harmful on e-ink)
        const len = (liveEl.getTotalLength ? liveEl.getTotalLength() : 400).toFixed(0);
        liveEl.style.setProperty("--stroke-len", `${len}px`);
        void liveEl.getBoundingClientRect();
        liveEl.classList.add("wrt-anim");
      }
    } else {
      liveEl.setAttribute("stroke", ink);
      liveEl.setAttribute("stroke-width", eink ? "2" : "2");
      liveEl.setAttribute("stroke-opacity", OP.future);
    }
  });

  const counter = document.getElementById("wrtStrokeCounter");
  if (counter) {
    counter.textContent = WRT_GUIDE.cur < WRT_GUIDE.strokes.length
      ? `${WRT_GUIDE.cur + 1} / ${WRT_GUIDE.strokes.length}`
      : "✓";
  }
}

function wrtHandleStroke(userPts) {
  if (!WRT_GUIDE || WRT_GUIDE.cur >= WRT_GUIDE.strokes.length || WRT?.phase === "watch") return;
  const ref = WRT_GUIDE.strokes[WRT_GUIDE.cur].refPts;
  // Compare both directions (some strokes can be drawn in reverse)
  const score = Math.max(
    wrtShapeSimilarity(userPts, ref),
    wrtShapeSimilarity([...userPts].reverse(), ref)
  );
  const THRESHOLD = 0.72; // matches hanzi-writer default leniency (~0.7–0.8)

  if (score >= THRESHOLD) {
    // Correct — accept stroke, advance
    WRT_GUIDE.completedPts.push(userPts);
    WRT_GUIDE.cur++; WRT_GUIDE.miss = 0; WRT_GUIDE.hint = false;
    wrtFlashFeedback(true);
    wrtUpdateGuide();
    if (WRT_GUIDE.cur >= WRT_GUIDE.strokes.length && WRT.phase === "trace") {
      // Traced it — now the same kanji from memory
      const idx = WRT.idx;
      setTimeout(() => { if (WRT && WRT.idx === idx && WRT.phase === "trace") wrtSetPhase("recall"); }, 700);
    } else if (WRT_GUIDE.cur >= WRT_GUIDE.strokes.length) {
      // All strokes complete — reveal grade buttons
      setTimeout(() => {
        const post = document.getElementById("wrtActPost");
        const pre  = document.getElementById("wrtActPre");
        if (post) post.classList.remove("hidden");
        if (pre)  pre.classList.add("hidden");
      }, 500);
    }
  } else {
    // Wrong — erase this stroke attempt, keep completed strokes
    wrtFlashFeedback(false);
    WRT_GUIDE.miss = (WRT_GUIDE.miss || 0) + 1;
    if (WRT.phase === "recall" && WRT_GUIDE.miss >= 2 && !WRT_GUIDE.hint) { WRT_GUIDE.hint = true; WRT.hinted = true; wrtUpdateGuide(); }
    setTimeout(() => {
      wrtClearCanvas();
      wrtRedrawCompleted();
    }, 350);
  }
}

function wrtFlashFeedback(correct) {
  const wrap = document.querySelector(".wrt-canvas-wrap");
  if (!wrap) return;
  wrap.classList.add(correct ? "wrt-flash-ok" : "wrt-flash-err");
  setTimeout(() => wrap.classList.remove("wrt-flash-ok", "wrt-flash-err"), 480);
}

function wrtRedrawCompleted() {
  if (!WRT_GUIDE?.completedPts.length) return;
  const canvas = document.getElementById("wrtCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--canvas-ink").trim() || "#211e19";
  WRT_GUIDE.completedPts.forEach(pts => {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = ink;
    ctx.stroke();
  });
}

function wrtInitCanvas() {
  const canvas = document.getElementById("wrtCanvas");
  if (!canvas) return;

  const resize = () => {
    // Use offsetWidth/offsetHeight (layout pixels, always available after first frame)
    // rather than getBoundingClientRect which can return 0 before layout is complete.
    const w = canvas.offsetWidth || canvas.parentElement?.offsetWidth || 300;
    const h = canvas.offsetHeight || w;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      wrtClearCanvas();
      if (WRT_GUIDE && WRT?.phase !== "watch") { wrtRedrawCompleted(); wrtUpdateGuide(); }
    }
  };

  // Defer first resize to after the browser has laid out the element.
  requestAnimationFrame(() => {
    resize();
    // Stay in sync if the wrap is ever reflowed (orientation change etc.)
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      canvas._wrtRO = ro; // store so we can disconnect on session teardown
    }
  });

  const ctx = canvas.getContext("2d");
  let drawing = false;
  let currentPts = [];

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return [src.clientX - r.left, src.clientY - r.top];
  }

  function startStroke(e) {
    e.preventDefault();
    drawing = true;
    currentPts = [];
    const [x, y] = pos(e);
    currentPts.push([x, y]);
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  function drawStroke(e) {
    e.preventDefault();
    if (!drawing) return;
    const [x, y] = pos(e);
    currentPts.push([x, y]);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--canvas-ink").trim() || "#211e19";
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  function endStroke(e) {
    e.preventDefault();
    if (!drawing) return;
    drawing = false;
    if (currentPts.length > 1) wrtHandleStroke([...currentPts]);
    currentPts = [];
  }

  canvas.addEventListener("mousedown", startStroke);
  canvas.addEventListener("mousemove", drawStroke);
  canvas.addEventListener("mouseup", endStroke);
  canvas.addEventListener("mouseleave", endStroke);
  canvas.addEventListener("touchstart", startStroke, { passive: false });
  canvas.addEventListener("touchmove", drawStroke, { passive: false });
  canvas.addEventListener("touchend", endStroke, { passive: false });
}

function wrtClearCanvas() {
  const canvas = document.getElementById("wrtCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const grid = getComputedStyle(document.documentElement).getPropertyValue("--canvas-grid").trim() || "#d8d4cc";
  const w = canvas.width, h = canvas.height;
  // Canvas is CSS-transparent — wrap provides the paper background.
  // clearRect makes pixels transparent so the guide SVG underlay shows through.
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(w/2, 0); ctx.lineTo(w/2, h);
  ctx.moveTo(0, h/2); ctx.lineTo(w, h/2);
  ctx.moveTo(0, 0);   ctx.lineTo(w, h);
  ctx.moveTo(w, 0);   ctx.lineTo(0, h);
  ctx.stroke();
  ctx.setLineDash([]);
}

function renderWriteDone() {
  WRT = null;
  app().innerHTML = `${topbarMin(t("writeTitle"), "/write")}
    <div class="view result">
      <div class="enso">${ENSO}</div>
      <div class="big">${esc(t("writeDone"))}</div>
      <button class="btn btn-ink btn-block btn-lg" id="againBtn">${esc(t("retry"))}</button>
      <button class="btn btn-block mt" id="homeBtn">${esc(t("backHome"))}</button>
    </div>`;
  bindBack("/");
  document.getElementById("againBtn").onclick = () => go("/write");
  document.getElementById("homeBtn").onclick = () => go("/");
}

/* -------------------------------------------------------------- QUIZ engine */
const TYPES = ["mcq_meaning", "mcq_word", "listen", "flash"];
let SESS = null;

// Pick n distractors that share at least one tag with w (same word type: verb/adj/noun…).
// Falls back to the full pool if there aren't enough same-type words.
function distractors(w, pool, filter, n) {
  const tags = w.tags || [];
  const sameType = tags.length
    ? pool.filter((x) => filter(x) && (x.tags || []).some((t) => tags.includes(t)))
    : [];
  const candidates = sameType.length >= n ? sameType : pool.filter(filter);
  return sample(candidates, n);
}

function makeQuestion(w, type, pool) {
  const q = { w, type };
  if (type === "mcq_meaning") {
    q.options = shuffle([w, ...distractors(w, pool, (x) => x.id !== w.id && x.meaning_en !== w.meaning_en, 3)]);
    q.answer = w;
  } else if (type === "mcq_word" || type === "listen") {
    q.options = shuffle([w, ...distractors(w, pool, (x) => x.id !== w.id && x.word !== w.word, 3)]);
    q.answer = w;
  }
  return q;
}
function buildQuestions(words, pool, count) {
  const base = shuffle(words), qs = [];
  for (let i = 0; i < count; i++) {
    const w = base[i % base.length];
    let type = TYPES[i % TYPES.length];
    if (type === "listen" && !w.audio && !("speechSynthesis" in window)) type = "mcq_meaning";
    qs.push(makeQuestion(w, type, pool));
  }
  return shuffle(qs);
}
function startQuiz(opts) {
  let words, pool, count;
  if (opts.type === "practice") {
    let due = allDue();
    if (due.length < 8) { const extra = VOCAB.filter((w) => !due.includes(w)).sort((a, b) => (S.progress[a.id]?.box || 0) - (S.progress[b.id]?.box || 0)); due = due.concat(extra.slice(0, 12 - due.length)); }
    words = shuffle(due).slice(0, 12); pool = VOCAB; count = Math.max(6, Math.min(12, words.length));
  } else if (opts.type === "tag") {
    words = opts.words || (BY_TAG[opts.tag] || []); if (!words.length) { go("/"); return; }
    pool = words.length >= 5 ? words : VOCAB; count = Math.min(12, Math.max(6, words.length));
  } else {
    words = BY_LESSON[opts.lesson] || []; if (!words.length) { go("/"); return; }
    pool = words.length >= 5 ? words : VOCAB; count = Math.min(12, Math.max(6, words.length));
  }
  SESS = { opts, queue: buildQuestions(words, pool, count), idx: 0, total: count, correctFirst: 0, hearts: 5, wrongIds: new Set(), seenIds: new Set() };
  renderQuestion();
}
function sessTop() {
  const pct = Math.round((SESS.idx / SESS.total) * 100);
  const hearts = S.settings.strict ? `<span class="hearts">${Array.from({ length: 5 }, (_, i) => `<span class="${i < SESS.hearts ? "" : "lost"}">${ICON.heart}</span>`).join("")}</span>` : "";
  return `<div class="sess-top"><button class="icon-btn" id="closeX" aria-label="close">${ICON.close}</button><div class="progress"><span style="width:${pct}%"></span></div>${hearts}</div>`;
}
function quizBackRoute() { return SESS.opts.type === "practice" ? "/lessons" : SESS.opts.type === "tag" ? "/tag/" + encodeURIComponent(SESS.opts.tag) : "/lesson/" + SESS.opts.lesson; }
function quizTitle() { return SESS.opts.type === "practice" ? t("practice") : SESS.opts.type === "tag" ? SESS.opts.tag : `${t("lesson")} ${SESS.opts.lesson}`; }
function renderQuestion() {
  if (SESS.idx >= SESS.queue.length) return renderResult();
  const q = SESS.queue[SESS.idx], w = q.w;
  let body = "";
  if (q.type === "mcq_meaning") {
    body = `<div class="q-instruction">${t("iMeaning")}</div>
      <div class="q-hero">${w.picture ? `<img class="q-pic" src="${esc(picSrc(w.picture))}" alt="">` : ""}${wordHero(w, { rubyHidden: false, ink: true })}
      <button class="icon-btn q-sound" id="sp" aria-label="sound">${ICON.sound}</button></div>
      <div class="choices">${q.options.map((o, i) => `<button class="choice" data-i="${i}">${esc(o.meaning_en)}</button>`).join("")}</div>`;
  } else if (q.type === "mcq_word") {
    body = `<div class="q-instruction">${t("iWord")}</div>
      <div class="q-hero"><div class="q-meaning">${esc(w.meaning_en)}</div></div>
      <div class="choices">${q.options.map((o, i) => `<button class="choice" data-i="${i}">${o.picture ? `<img class="c-pic" src="${esc(picSrc(o.picture))}" alt="">` : ""}${choiceJp(o)}</button>`).join("")}</div>`;
  } else if (q.type === "listen") {
    body = `<div class="q-instruction">${t("iListen")}</div>
      <div class="q-hero"><button class="icon-btn q-sound" id="sp" aria-label="sound" style="transform:scale(1.8);margin:1.2rem 0 1.6rem">${ICON.sound}</button></div>
      <div class="choices">${q.options.map((o, i) => `<button class="choice" data-i="${i}">${choiceJp(o)}</button>`).join("")}</div>`;
  } else if (q.type === "flash") {
    body = `<div class="q-instruction">${t("iFlip")}</div>
      <div class="fc" id="fc"><div class="fc-face" id="fcFace">
        ${wordHero(w, { rubyHidden: true, ink: true })}
        <div class="fc-hint">${t("tap")}</div>
      </div></div>`;
  }
  app().innerHTML = `${topbarMin(quizTitle(), quizBackRoute())}<div class="session">${sessTop()}<div class="q-area" id="qArea">${body}</div><div id="fbSlot"></div></div>`;
  document.getElementById("closeX").onclick = () => goBack(quizBackRoute());
  const sp = document.getElementById("sp"); if (sp) sp.onclick = () => playWord(w);
  if (q.type === "listen") playWord(w); // in-gesture (triggered by Continue/choice)

  if (["mcq_meaning", "mcq_word", "listen"].includes(q.type)) {
    app().querySelectorAll(".choice").forEach((btn) => btn.onclick = () => gradeMcq(q, parseInt(btn.dataset.i, 10), btn));
  } else if (q.type === "flash") {
    const face = document.getElementById("fcFace"), w2 = w;
    document.getElementById("fc").onclick = () => {
      face.innerHTML = `${w2.picture ? `<img class="q-pic" src="${esc(picSrc(w2.picture))}" alt="" style="width:120px">` : ""}<div class="q-meaning" style="font-size:1.3rem">${esc(w2.meaning_en)}</div><div class="ruby" style="filter:none">${esc(w2.reading)}</div><div class="muted" style="font-size:.9rem">${esc(w2.romaji)}</div>${watchInContextHtml(w2)}`;
    };
    showFooter(`<div class="grade-row"><button class="btn btn-block" id="againBtn">${ICON.batsu}${t("again")}</button><button class="btn btn-ink btn-block" id="goodBtn">${ICON.maru}${t("good")}</button></div>`);
    document.getElementById("againBtn").onclick = () => gradeSelf(q, false);
    document.getElementById("goodBtn").onclick = () => gradeSelf(q, true);
  }
}
function showFooter(html) { document.getElementById("fbSlot").innerHTML = html; }
function recordAnswer(q, correct) {
  const first = !SESS.seenIds.has(q.w.id); SESS.seenIds.add(q.w.id);
  srsUpdate(q.w.id, correct);
  if (correct) { if (first && !SESS.wrongIds.has(q.w.id)) SESS.correctFirst++; addXp(10); }
  else { SESS.wrongIds.add(q.w.id); if (S.settings.strict) SESS.hearts--; SESS.queue.push(makeQuestion(q.w, "mcq_meaning", SESS.opts.type === "practice" ? VOCAB : SESS.opts.type === "tag" ? (BY_TAG[SESS.opts.tag] || VOCAB) : (BY_LESSON[SESS.opts.lesson] || VOCAB))); SESS.total++; }
  beep(correct);
}
function showMark(ok) { const a = document.getElementById("qArea"); if (a) a.insertAdjacentHTML("beforeend", ok ? maruMark() : batsuMark()); }
// A "▶ Watch in context" link back to the lumina video moment a word came from.
function watchInContextHtml(w) {
  const s = w && w.source;
  if (!s || !s.uri || !window.LifeOSLink) return "";
  const href = window.LifeOSLink.luminaUriToHttp(s.uri);
  if (!href) return "";
  return `<a class="watch-ctx" href="${esc(href)}" target="_blank" rel="noopener" title="${esc(s.label || "")}">▶ ${t("watchCtx")}</a>`;
}
// answerHtml is already HTML (callers build it with esc()/rubyJp() as needed).
function feedback(correct, answerHtml) {
  showMark(correct);
  const cls = correct ? "ok" : "no";
  const head = `${correct ? ICON.maru : ICON.batsu}${correct ? t("correct") : t("wrong")}`;
  const ans = correct ? "" : `<div class="fb-ans">${t("answerWas")} <b>${answerHtml}</b></div>`;
  const ctx = watchInContextHtml(SESS.queue[SESS.idx] && SESS.queue[SESS.idx].w);
  showFooter(`<div class="feedback ${cls}"><div class="fb-head">${head}</div>${ans}<button class="btn ${correct ? "btn-ink" : "btn-ink-outline"} btn-block btn-lg" id="contBtn">${t("cont")}</button>${ctx}</div>`);
  const c = document.getElementById("contBtn"); c.focus(); c.onclick = () => { SESS.idx++; renderQuestion(); };
}
function gradeMcq(q, i, btn) {
  const correct = q.options[i].id === q.answer.id;
  app().querySelectorAll(".choice").forEach((b, j) => { b.classList.add("disabled"); if (q.options[j].id === q.answer.id) b.classList.add("correct"); });
  if (!correct) btn.classList.add("wrong");
  recordAnswer(q, correct);
  const ans = q.type === "mcq_meaning" ? esc(q.answer.meaning_en) : rubyJp(q.answer, "fb-jp");
  feedback(correct, ans);
}

function gradeSelf(q, good) { recordAnswer(q, good); SESS.idx++; renderQuestion(); }
function renderResult() {
  registerStudyDay();
  const denom = Math.max(1, Math.min(SESS.total, SESS.queue.length));
  const acc = Math.round((SESS.correctFirst / denom) * 100);
  const xpEarned = SESS.correctFirst * 10 + 20; addXp(20);
  if (SESS.opts.type === "lesson") {
    const L = (S.lessons[lkey(SESS.opts.lesson)] ||= { crown: 0, bestAccuracy: 0, passed: false });
    if (acc >= 60) { L.passed = true; L.crown = Math.min(3, (L.crown || 0) + 1); }
    L.bestAccuracy = Math.max(L.bestAccuracy || 0, acc);
  }
  save();
  const pass = acc >= 60;
  app().innerHTML = `${topbarMin("")}
    <div class="view result">
      <div class="enso">${ENSO}</div>
      <div class="big">${pass ? t("resPass") : t("resFail")}</div>
      <div class="result-stats">
        <div class="rstat xp"><div class="rv">+${xpEarned}</div><div class="rl">${t("xp")}</div></div>
        <div class="rstat acc"><div class="rv">${acc}%</div><div class="rl">${t("accuracy")}</div></div>
        <div class="rstat"><div class="rv">${SESS.seenIds.size}</div><div class="rl">${t("words")}</div></div>
      </div>
      <button class="btn btn-ink btn-block btn-lg" id="homeBtn">${t("backHome")}</button>
      <button class="btn btn-block mt" id="retryBtn">${t("retry")}</button>
    </div>`;
  document.getElementById("backBtn")?.addEventListener("click", () => go("/"));
  document.getElementById("homeBtn").onclick = () => go("/");
  document.getElementById("retryBtn").onclick = () => startQuiz(SESS.opts);
}

/* ------------------------------------------------- Reading-rules guide (slides) */
const NT_GUIDE = [
  { title: { vi: "Số 1–10", en: "Numbers 1–10", ja: "数字 1〜10" },
    note: { vi: "Vài số có 2 cách đọc.", en: "Some numbers have two readings.", ja: "一部は読み方が2通り。" },
    rows: [
      { n: "1", kanji: "一", yomi: "いち" }, { n: "2", kanji: "二", yomi: "に" }, { n: "3", kanji: "三", yomi: "さん" },
      { n: "4", kanji: "四", yomi: "よん", tag: "two", alt: "し" }, { n: "5", kanji: "五", yomi: "ご" },
      { n: "6", kanji: "六", yomi: "ろく" }, { n: "7", kanji: "七", yomi: "なな", tag: "two", alt: "しち" },
      { n: "8", kanji: "八", yomi: "はち" }, { n: "9", kanji: "九", yomi: "きゅう", tag: "two", alt: "く" }, { n: "10", kanji: "十", yomi: "じゅう" },
    ] },
  { title: { vi: "Hàng trăm (百)", en: "Hundreds (百)", ja: "百の位" },
    note: { vi: "Biến âm ở 300, 600, 800.", en: "Sound changes at 300, 600, 800.", ja: "300・600・800で音便。" },
    rows: [
      { n: "100", kanji: "百", yomi: "ひゃく" }, { n: "300", kanji: "三百", yomi: "さんびゃく", tag: "change" },
      { n: "600", kanji: "六百", yomi: "ろっぴゃく", tag: "change" }, { n: "800", kanji: "八百", yomi: "はっぴゃく", tag: "change" },
      { n: "400", kanji: "四百", yomi: "よんひゃく" },
    ] },
  { title: { vi: "Nghìn (千) & Vạn (万)", en: "Thousands (千) & 万", ja: "千・万" },
    note: { vi: "Biến âm ở 3000, 8000. 万 luôn giữ 一.", en: "Changes at 3000, 8000. 万 always keeps 一.", ja: "3000・8000で音便。万は一あり。" },
    rows: [
      { n: "1,000", kanji: "千", yomi: "せん" }, { n: "3,000", kanji: "三千", yomi: "さんぜん", tag: "change" },
      { n: "8,000", kanji: "八千", yomi: "はっせん", tag: "change" },
      { n: "10,000", kanji: "一万", yomi: "いちまん", tag: "keep1" }, { n: "30,000", kanji: "三万", yomi: "さんまん" },
    ] },
  { title: { vi: "Quy tắc 一 (bỏ / giữ)", en: "The 一 rule", ja: "一のルール" },
    note: { vi: "Bỏ 一 trước 十/百/千; nhưng 万 giữ 一.", en: "Drop 一 before 十/百/千; keep it for 万.", ja: "十・百・千は一を省く。万は残す。" },
    rows: [
      { n: "10", kanji: "十", yomi: "じゅう", tag: "drop1" }, { n: "100", kanji: "百", yomi: "ひゃく", tag: "drop1" },
      { n: "1,000", kanji: "千", yomi: "せん", tag: "drop1" }, { n: "10,000", kanji: "一万", yomi: "いちまん", tag: "keep1" },
    ] },
  { title: { vi: "Giờ (時)", en: "Hours (時)", ja: "時" },
    note: { vi: "Phần lớn +じ, trừ 3 ngoại lệ.", en: "Mostly +じ, except three.", ja: "基本は+じ、例外3つ。" },
    rows: [
      { n: "1:00", kanji: "一時", yomi: "いちじ" }, { n: "4:00", kanji: "四時", yomi: "よじ", tag: "irregular" },
      { n: "7:00", kanji: "七時", yomi: "しちじ", tag: "irregular" }, { n: "9:00", kanji: "九時", yomi: "くじ", tag: "irregular" },
    ] },
  { title: { vi: "Phút (分): ふん / ぷん", en: "Minutes (分): fun / pun", ja: "分：ふん・ぷん" },
    note: { vi: "1,3,4,6,8,10 → ぷん. 2,5,7,9 → ふん.", en: "1,3,4,6,8,10 → pun. 2,5,7,9 → fun.", ja: "1,3,4,6,8,10は「ぷん」。2,5,7,9は「ふん」。" },
    rows: [
      { n: "1", kanji: "一分", yomi: "いっぷん", tag: "change" }, { n: "3", kanji: "三分", yomi: "さんぷん", tag: "change" },
      { n: "6", kanji: "六分", yomi: "ろっぷん", tag: "change" }, { n: "10", kanji: "十分", yomi: "じゅっぷん", tag: "change" },
      { n: "5", kanji: "五分", yomi: "ごふん" }, { n: "30", kanji: "三十分", yomi: "さんじゅっぷん" },
    ] },
  { title: { vi: "0 phút & tiền tệ", en: "O'clock & money", ja: "ちょうど・通貨" },
    note: { vi: "0 phút = ちょうど. 円: 4円 biến âm. ドル/ドン không đổi.", en: "0 min = ちょうど. 円: 4円 changes. Dollar/dong don't.", ja: "0分はちょうど。円は4円で音便。ドル・ドンは不変。" },
    rows: [
      { n: "4:00", kanji: "四時ちょうど", yomi: "よじちょうど" }, { n: "¥4", kanji: "四円", yomi: "よえん", tag: "change" },
      { n: "¥1,000", kanji: "千円", yomi: "せんえん" }, { n: "$5", kanji: "五ドル", yomi: "ごドル" }, { n: "₫500", kanji: "五百ドン", yomi: "ごひゃくドン" },
    ] },
  { title: { vi: "Mẹo: っ + hàng ぱ", en: "Tip: っ + p-sounds", ja: "コツ：促音＋ぱ行" },
    note: { vi: "Số 1,6,8,10 gặp 百/分… thường thêm っ và đổi sang ぱ行 (ぴゃ/ぷん).", en: "1,6,8,10 before 百/分… often add っ and shift to p-sounds.", ja: "1,6,8,10＋百/分…は促音化＋半濁音になりやすい。" },
    rows: [
      { n: "1分", kanji: "一分", yomi: "いっぷん", tag: "change" }, { n: "600", kanji: "六百", yomi: "ろっぴゃく", tag: "change" },
      { n: "800", kanji: "八百", yomi: "はっぴゃく", tag: "change" }, { n: "10分", kanji: "十分", yomi: "じゅっぷん", tag: "change" },
    ] },
];
let GUIDE_I = 0;
function openGuide() { GUIDE_I = 0; renderGuideOverlay(); }
function closeGuide() { const ov = document.getElementById("guideOv"); if (ov) ov.remove(); }
function renderGuideOverlay() {
  let ov = document.getElementById("guideOv");
  if (!ov) { ov = document.createElement("div"); ov.id = "guideOv"; ov.className = "guide-ov"; document.body.appendChild(ov); }
  const L = I18N[LANG] ? LANG : "en";
  const tr = (o) => o[L] || o.en;
  const s = NT_GUIDE[GUIDE_I];
  const row = (r) => `<div class="g-row">
    <span class="g-n">${esc(r.n)}</span>
    <span class="g-k">${esc(r.kanji)}</span>
    <span class="g-r"><span>${esc(r.yomi)}${r.alt ? " <em>/ " + esc(r.alt) + "</em>" : ""}</span><small>${esc(toRomaji(r.yomi))}</small></span>
    ${r.tag ? `<span class="g-tag ${r.tag}">${esc(t("tag_" + r.tag))}</span>` : ""}
  </div>`;
  ov.innerHTML = `<div class="guide-card">
    <div class="guide-head"><b>${esc(tr(s.title))}</b><button class="icon-btn" id="gClose" aria-label="close">${ICON.close}</button></div>
    <div class="guide-body">
      <div class="guide-note">${esc(tr(s.note))}</div>
      <div class="guide-rows">${s.rows.map(row).join("")}</div>
    </div>
    <div class="guide-foot">
      <button class="icon-btn" id="gPrev" ${GUIDE_I === 0 ? "disabled" : ""} aria-label="prev">${ICON.back}</button>
      <span class="guide-dots">${NT_GUIDE.map((_, i) => `<i class="${i === GUIDE_I ? "on" : ""}"></i>`).join("")}</span>
      <button class="icon-btn" id="gNext" ${GUIDE_I === NT_GUIDE.length - 1 ? "disabled" : ""} aria-label="next">${ICON.next}</button>
    </div>
  </div>`;
  ov.onclick = (e) => { if (e.target === ov) closeGuide(); };
  document.getElementById("gClose").onclick = closeGuide;
  document.getElementById("gPrev").onclick = () => { if (GUIDE_I > 0) { GUIDE_I--; renderGuideOverlay(); } };
  document.getElementById("gNext").onclick = () => { if (GUIDE_I < NT_GUIDE.length - 1) { GUIDE_I++; renderGuideOverlay(); } };
}

/* --------------------------------------------------------- NUMBERS trainer */
const NT = { mode: "number", range: 99999, cur: "yen", style: "both", revealed: false, item: null, practice: false, answered: false, correct: false, userInput: "" };
function ntRand(lo, hi) { return Math.floor(Math.random() * (hi - lo + 1)) + lo; }
function ntGen() {
  if (NT.mode === "time") NT.item = timeToReading(ntRand(1, 12), ntRand(0, 59));
  else if (NT.mode === "currency") NT.item = currencyToReading(ntRand(1, NT.range), NT.cur);
  else { const n = ntRand(1, NT.range); NT.item = { numeral: n.toLocaleString("en-US"), kanji: numberToKanji(n), yomi: numberToYomi(n) }; }
  NT.revealed = false; NT.answered = false; NT.correct = false;
  ntRenderBody(true); ntRenderActions();
  if (NT.practice) speakJa(NT.item.yomi); // in-gesture when triggered by Next/tab click
}
// The number/time is the hero; the written form is secondary and hidden.
function ntWritingHtml() {
  const c = NT.item;
  if (NT.style === "kana") return genkoHero({ hero: c.yomi, ruby: "", annot: null, sm: true });
  if (NT.style === "kanji") return genkoHero({ hero: c.kanji, ruby: "", annot: null, sm: true });
  return genkoHero({ hero: c.kanji, ruby: c.yomi, annot: null, sm: true }); // furigana above kanji
}
function ntRenderBody(ink) {
  const card = document.getElementById("ntCard");
  const c = NT.item;
  if (!NT.practice) {
    // READ mode: numeral hero, writing hidden until tap
    card.innerHTML = `
      <div class="q-instruction">${t("ntReadAloud")}</div>
      <div class="nt-big${ink ? " inkin" : ""}">${esc(c.numeral)}</div>
      <div class="nt-writing${NT.revealed ? "" : " hidden"}">${ntWritingHtml()}</div>
      <div class="fc-hint" style="margin-top:.7rem">${NT.revealed ? "&nbsp;" : t("tap")}</div>`;
    card.style.cursor = "pointer";
    card.onclick = () => { NT.revealed = !NT.revealed; ntRenderBody(false); };
  } else {
    // LISTEN mode: hear the reading, type the number, then it grades
    card.style.cursor = "default"; card.onclick = null;
    if (!NT.answered) {
      const ph = NT.mode === "time" ? "4:25" : (NT.mode === "currency" ? "1000" : "12345");
      card.innerHTML = `
        <div class="q-instruction">${t("ntListenFill")}</div>
        <button class="speak-big" id="ntReplay" aria-label="replay">${ICON.sound}</button>
        <input class="type-input" id="ntInput" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}">`;
      const inp = document.getElementById("ntInput"); inp.focus();
      // Numbers only (time also allows ":"); strip anything else as you type.
      const strip = NT.mode === "time" ? /[^0-9:]/g : /[^0-9]/g;
      inp.addEventListener("input", () => { const cleaned = inp.value.replace(strip, ""); if (cleaned !== inp.value) inp.value = cleaned; });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") ntCheck(); });
      document.getElementById("ntReplay").onclick = () => speakJa(c.yomi);
    } else {
      card.innerHTML = `
        <div class="q-instruction">${NT.correct ? t("correct") : t("wrong")}</div>
        <div class="nt-markbox">${NT.correct ? maruMark() : batsuMark()}</div>
        <div class="nt-yours ${NT.correct ? "ok" : "no"}">${t("youTyped")}: <b>${esc(NT.userInput || "—")}</b></div>
        <div class="nt-answer-label">${t("answerLabel")}</div>
        <div class="nt-big">${esc(c.numeral)}</div>
        <div class="nt-writing">${ntWritingHtml()}</div>`;
    }
  }
}
function ntCheck() {
  const inp = document.getElementById("ntInput"); if (!inp) return;
  const raw = (inp.value || "").trim();
  const got = raw.replace(/[^0-9]/g, "");
  if (!got) return;
  NT.userInput = raw;
  const want = NT.item.numeral.replace(/[^0-9]/g, "");
  NT.correct = got === want;
  NT.answered = true;
  beep(NT.correct);
  ntRenderBody(false); ntRenderActions();
}
function ntRenderActions() {
  const a = document.getElementById("ntActions");
  if (!NT.practice) {
    a.innerHTML = `<button class="btn btn-ink-outline" id="ntListen">${ICON.sound}${t("ntListen")}</button><button class="btn btn-ink" id="ntNext">${t("ntNext")} ${ICON.next}</button>`;
    document.getElementById("ntListen").onclick = () => speakJa(NT.item.yomi);
    document.getElementById("ntNext").onclick = ntGen;
  } else if (!NT.answered) {
    a.innerHTML = `<button class="btn btn-ink-outline" id="ntListen">${ICON.sound}${t("ntListen")}</button><button class="btn btn-ink" id="ntCheck">${t("check")}</button>`;
    document.getElementById("ntListen").onclick = () => speakJa(NT.item.yomi);
    document.getElementById("ntCheck").onclick = ntCheck;
  } else {
    a.innerHTML = `<button class="btn btn-ink btn-block" id="ntNext">${t("ntNext")} ${ICON.next}</button>`;
    document.getElementById("ntNext").onclick = ntGen;
  }
}
function renderNumbers() {
  const tab = (m, label) => `<button class="tab ${NT.mode === m ? "active" : ""}" data-m="${m}" style="font-size:1rem">${label}</button>`;
  app().innerHTML = `${topbarMin(t("dashNumbers"))}
    <div class="view">
      <div class="tabs" style="justify-content:center;border:none;margin-bottom:.7rem">
        ${tab("number", t("ntNumber"))}${tab("time", t("ntTime"))}${tab("currency", t("ntCurrency"))}
      </div>
      <div class="nt-bar">
        <div class="seg nt-mode">
          <button data-p="0" class="${!NT.practice ? "active" : ""}">${t("ntRead")}</button>
          <button data-p="1" class="${NT.practice ? "active" : ""}">${t("ntListenMode")}</button>
        </div>
        <button class="guide-btn" id="ntGuide">${ICON.info}${t("guideTitle")}</button>
      </div>
      <div class="fc" id="ntCard" style="max-width:420px"></div>
      <div class="nt-actions" id="ntActions"></div>
      <div class="nt-opts">
        <span id="ntRangeWrap">${t("ntRange")}
          <select id="ntRange"><option value="99">1–99</option><option value="999">1–999</option><option value="9999">1–9,999</option><option value="99999">1–99,999</option><option value="999999">1–999,999</option></select>
        </span>
        <span id="ntCurWrap" style="display:none">${t("ntCur")}
          <select id="ntCur"><option value="yen">¥ JPY</option><option value="dollar">$ USD</option><option value="dong">₫ VND</option></select>
        </span>
        <span id="ntStyleWrap">${t("ntWriting")}
          <select id="ntStyle"><option value="both">${t("ntBoth")}</option><option value="kanji">${t("ntKanji")}</option><option value="kana">${t("ntKana")}</option></select>
        </span>
      </div>
    </div>`;
  bindBack("/");
  document.getElementById("ntGuide").onclick = openGuide;
  document.getElementById("ntRangeWrap").style.display = NT.mode === "time" ? "none" : "";
  document.getElementById("ntCurWrap").style.display = NT.mode === "currency" ? "" : "none";
  app().querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { NT.mode = b.dataset.m; renderNumbers(); });
  app().querySelectorAll("[data-p]").forEach((b) => b.onclick = () => { NT.practice = b.dataset.p === "1"; renderNumbers(); });
  const rg = document.getElementById("ntRange"); rg.value = String(NT.range); rg.onchange = (e) => { NT.range = parseInt(e.target.value, 10); ntGen(); };
  const cu = document.getElementById("ntCur"); cu.value = NT.cur; cu.onchange = (e) => { NT.cur = e.target.value; ntGen(); };
  const st = document.getElementById("ntStyle"); st.value = NT.style; st.onchange = (e) => { NT.style = e.target.value; if (!NT.practice || NT.answered) ntRenderBody(false); };
  ntGen();
}

/* ------------------------------------------------------------------ SETTINGS */
const AZ_VOICES = [
  { id: "ja-JP-NanamiNeural", name: "Nanami ♀" }, { id: "ja-JP-KeitaNeural", name: "Keita ♂" },
  { id: "ja-JP-AoiNeural", name: "Aoi ♀" }, { id: "ja-JP-DaichiNeural", name: "Daichi ♂" },
  { id: "ja-JP-MayuNeural", name: "Mayu ♀" }, { id: "ja-JP-NaokiNeural", name: "Naoki ♂" },
  { id: "ja-JP-ShioriNeural", name: "Shiori ♀" },
];
function renderSettings() {
  const langSeg = Object.keys(I18N).map((l) => `<button class="${LANG === l ? "active" : ""}" data-lang="${l}">${I18N[l]._name}</button>`).join("");
  app().innerHTML = `${topbarMin(t("settings"))}
    <div class="view">
      <div class="rows">
        <div class="row"><div class="r-label">${t("language")}</div><div class="seg" id="langSeg">${langSeg}</div></div>
        <div class="row"><div class="r-label">${t("theme")}</div><div class="seg" id="themeSeg">
          <button class="${THEME === "paper" ? "active" : ""}" data-theme="paper">${t("themePaper")}</button>
          <button class="${THEME === "dark" ? "active" : ""}" data-theme="dark">${t("themeDark")}</button>
          <button class="${THEME === "pencil" ? "active" : ""}" data-theme="pencil">${t("themePencil")}</button>
          <button class="${THEME === "eink" ? "active" : ""}" data-theme="eink">${t("themeEink")}</button>
        </div></div>
        ${jaVoices.length ? `<div class="row"><div><div class="r-label">${t("voiceLabel")}</div><div class="r-sub">${t("voiceSub")}</div></div>
          <select class="voice-sel" id="voiceSel"><option value="">${t("voiceAuto")}</option>${jaVoices.map((v) => `<option value="${esc(v.voiceURI || v.name)}" ${(S.settings.voice === (v.voiceURI || v.name)) ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select></div>` : ""}
        <div class="row"><div><div class="r-label">${t("strict")}</div><div class="r-sub">${t("strictSub")}</div></div><button class="switch ${S.settings.strict ? "on" : ""}" id="strictSw"></button></div>
        <div class="row"><div><div class="r-label">${t("sound")}</div><div class="r-sub">${t("soundSub")}</div></div><button class="switch ${S.settings.sound ? "on" : ""}" id="soundSw"></button></div>
        <div class="row"><div><div class="r-label">${t("ttsNeural")}</div><div class="r-sub">${t("ttsNeuralSub")}</div></div><button class="switch ${S.settings.ttsOn ? "on" : ""}" id="ttsSw"></button></div>
        ${S.settings.ttsOn ? `<div class="tts-config">
          <input class="tts-url" id="ttsUrl" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://…workers.dev" value="${esc(S.settings.ttsUrl || "")}">
          <div class="tts-row">
            <select class="voice-sel" id="azVoice">${AZ_VOICES.map((v) => `<option value="${v.id}" ${S.settings.azVoice === v.id ? "selected" : ""}>${v.name}</option>`).join("")}</select>
            <button class="btn btn-ink-outline" id="ttsTest">${ICON.sound}${t("ttsTest")}</button>
          </div>
          <div class="muted" style="font-size:.74rem;margin-top:.5rem">${t("ttsHelp")}</div>
        </div>` : ""}
        <div class="row"><div><div class="r-label">${t("reset")}</div><div class="r-sub">${t("resetSub")}</div></div><button class="btn btn-ink-outline" id="resetBtn">${ICON.practice}</button></div>
      </div>
      <div class="center muted mt" style="font-size:.78rem">${VOCAB.length} ${t("words")} · ${LESSONS.filter((n) => n >= 1).length} ${t("lesson")}</div>
    </div>`;
  bindBack("/");
  document.getElementById("langSeg").querySelectorAll("button").forEach((b) => b.onclick = () => { LANG = b.dataset.lang; S.settings.lang = LANG; save(); document.documentElement.lang = LANG === "ja" ? "ja" : LANG; renderSettings(); });
  document.getElementById("themeSeg").querySelectorAll("button").forEach((b) => b.onclick = () => setTheme(b.dataset.theme));
  const vs = document.getElementById("voiceSel");
  if (vs) vs.onchange = () => { S.settings.voice = vs.value || null; save(); pickBestVoice(); speakJa("はじめまして。よろしくおねがいします。"); };
  const sw1 = document.getElementById("strictSw"); sw1.onclick = () => { S.settings.strict = !S.settings.strict; save(); sw1.classList.toggle("on"); };
  const sw2 = document.getElementById("soundSw"); sw2.onclick = () => { S.settings.sound = !S.settings.sound; save(); sw2.classList.toggle("on"); };
  const tsw = document.getElementById("ttsSw"); tsw.onclick = () => { S.settings.ttsOn = !S.settings.ttsOn; save(); renderSettings(); };
  const tUrl = document.getElementById("ttsUrl");
  if (tUrl) tUrl.oninput = () => { S.settings.ttsUrl = tUrl.value.trim(); ttsCache.clear(); save(); };
  const az = document.getElementById("azVoice");
  if (az) az.onchange = () => { S.settings.azVoice = az.value; ttsCache.clear(); save(); };
  const tTest = document.getElementById("ttsTest");
  if (tTest) tTest.onclick = async () => { const ok = await remoteTTS("こんにちは。よんひゃくにじゅうごえん。"); toast(ok ? t("ttsOk") : t("ttsErr")); if (!ok) speakLocal("こんにちは"); };
  document.getElementById("resetBtn").onclick = () => { if (confirm(t("resetConfirm"))) { S = DEFAULT_STATE(); LANG = "vi"; S.settings.lang = "vi"; save(); go("/"); } };
}

/* ---------------------------------------------------------------------- boot */
async function boot() {
  LANG = S.settings.lang || "vi";
  document.documentElement.lang = LANG === "ja" ? "ja" : LANG;
  initVoices();
  // Keep-alive: recover speechSynthesis if the engine gets stuck paused (Chrome bug).
  if ("speechSynthesis" in window) {
    setInterval(() => { try { const s = window.speechSynthesis; if (s.paused && s.speaking) s.resume(); } catch {} }, 4000);
    document.addEventListener("visibilitychange", () => { try { if (!document.hidden) window.speechSynthesis.resume(); } catch {} });
  }
  // Paste an image from the clipboard (⌘/Ctrl+V) while creating a set.
  document.addEventListener("paste", async (e) => {
    if ((location.hash.replace(/^#/, "")) !== "/create") return;
    const items = e.clipboardData && e.clipboardData.items; if (!items) return;
    const it = [...items].find((x) => x.type && x.type.startsWith("image/")); if (!it) return;
    const f = it.getAsFile(); if (!f) return;
    e.preventDefault();
    try { CREATE.pic = await fileToDataUrl(f, 400); updateCreatePicBox(); toast(t("imgAdded")); } catch {}
  });
  app().innerHTML = `<div class="loading">${t("loading")}</div>`;
  try { await loadVocab(); } catch (e) { app().innerHTML = `<div class="loading">⚠ ${esc(String(e))}</div>`; return; }
  window.addEventListener("hashchange", route);
  // Handoff from lumina: #add= (save) or #del= (delete), then route.
  const incoming = window.LifeOSLink && window.LifeOSLink.parseTomoniImportHash(location.hash);
  const delRequest = !incoming && window.LifeOSLink && window.LifeOSLink.parseTomoniDeleteHash(location.hash);
  if (incoming || delRequest) {
    history.replaceState(null, "", location.pathname + location.search);
    const req = incoming || delRequest;
    const nonce = req._n; delete req._n;
    const ack = { app: "tomoni", type: "ack", op: incoming ? "add" : "del", n: nonce, word: req.word, ok: true };
    try {
      if (incoming) { const r = await addVocabFromLink(incoming); ack.ok = !!r; ack.dup = !!(r && r.dup); }
      else ack.removed = await deleteVocabFromLink(delRequest);
    } catch (e) { ack.ok = false; ack.error = String(e.message || e); toast("Failed: " + (e.message || e)); route(); }
    // When loaded in lumina's hidden iframe, confirm the result back to it.
    try {
      if (window.parent && window.parent !== window) {
        let target = "*"; try { if (document.referrer) target = new URL(document.referrer).origin; } catch {}
        window.parent.postMessage(ack, target);
      }
    } catch {}
  } else {
    route();
  }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    if (AUTHOR_MODE) {
      // Local dev: don't cache — and tear down any stale SW so new code always loads.
      navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
      if (window.caches) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {});
    } else {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }
}
// Re-load the active set's words, then navigate home.
async function switchSet(id) { SETSREG.active = id; saveSetsReg(); await loadVocab(); go("/lessons"); }

// Add a vocab entry handed off from lumina (deep-link #add=...). Accumulates in
// a dedicated "From Lumina" set. If the word is already there, its details and
// back-link are refreshed in place instead of adding a duplicate.
async function addVocabFromLink(entry) {
  if (!entry || !entry.word) return null;
  const SET_NAME = "From Lumina";
  const meta = SETSREG.custom.find((s) => s.name === SET_NAME);
  const sameWord = (w) => w.word === entry.word && (w.kanji || "") === (entry.kanji || "");
  const src = entry.source || null;
  const fresh = { ...entry, sources: src ? [src] : [] };
  let setId, wordId, dup = false;
  if (meta) {
    const set = (await idbGet(meta.id).catch(() => null)) || { id: meta.id, name: SET_NAME, words: [] };
    const existing = set.words.find(sameWord);
    if (existing) {
      existing.sources = mergeSources(existing, src);
      delete existing.source;
      if (!existing.reading && entry.reading) existing.reading = entry.reading;
      if (!existing.meaning_en && entry.meaning_en) existing.meaning_en = entry.meaning_en;
      if ((!existing.example || !existing.example.jp) && entry.example && entry.example.jp) existing.example = entry.example;
      dup = true;
      wordId = existing.id;
    } else {
      const newWord = { id: Date.now() * 1000 + set.words.length, ...fresh };
      set.words.push(newWord);
      wordId = newWord.id;
    }
    await idbPut(meta.id, set);
    meta.count = set.words.length;
    meta.lessons = new Set(set.words.map((w) => w.lesson)).size;
    saveSetsReg();
    setId = meta.id;
  } else {
    const newId = Date.now() * 1000;
    const r = await saveCustomSet(SET_NAME, [{ id: newId, ...fresh }]);
    setId = r.id;
    wordId = newId;
  }
  SETSREG.active = setId; saveSetsReg(); await loadVocab();
  historyAddWord(wordId);
  const srcUri = (entry.source || (entry.sources && entry.sources[0])) && (entry.source || entry.sources[0]).uri;
  if (srcUri) historyAddVideo(srcUri);
  toast((dup ? "Already saved: " : "Saved: ") + entry.word);
  go("/word/" + encodeURIComponent(wordId));
  return { dup, wordId };
}

// Remove a word handed off from lumina (#del=...). Searches all custom sets
// and removes every entry matching word+kanji so there are no orphaned copies.
async function deleteVocabFromLink(req) {
  if (!req || !req.word) return 0;
  const sameWord = (w) => w.word === req.word && (w.kanji || "") === (req.kanji || "");
  let removed = 0;
  for (const meta of SETSREG.custom) {
    const set = await idbGet(meta.id).catch(() => null);
    if (!set || !set.words) continue;
    const before = set.words.length;
    set.words = set.words.filter((w) => !sameWord(w));
    if (set.words.length !== before) {
      removed += before - set.words.length;
      meta.count = set.words.length;
      meta.lessons = new Set(set.words.map((w) => w.lesson)).size;
      await idbPut(meta.id, set);
    }
  }
  if (removed) {
    saveSetsReg();
    if (SETSREG.custom.find((s) => s.id === activeSetId())) await loadVocab();
    toast("Removed: " + req.word);
  }
  go("/");
  return removed;
}
boot();
