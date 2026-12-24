#!/usr/bin/env node
/* Smoke test: renders every main view against a stubbed DOM and checks for the
 * expected markup. Catches ReferenceErrors / missing ids after refactors.
 *   node tools/smoke.js      (exit code 1 on any failure)
 * Not a substitute for clicking through the app in a browser. */
const { load } = require("./_harness");
const h = load();
let fails = 0;
const report = (ok, name, extra = "") => { if (!ok) fails++; console.log(ok ? "ok  " : "FAIL", name, extra); };
const view = (name, code, expect = []) => {
  try {
    h.run(code);
    const html = h.html(), missing = expect.filter((x) => !html.includes(x));
    report(!missing.length, name, missing.length ? "missing: " + missing.join(", ") : "");
  } catch (e) { report(false, name, e.message); }
};
const check = (name, code, pred) => {
  try { const out = h.run(code); report(pred(out), name, String(out).slice(0, 80)); }
  catch (e) { report(false, name, e.message); }
};

(async () => {
  await h.tick();
  check("verb lemma links Minna and Lumina forms", "wordKey({word:'\u958b\u3051\u308b',reading:'\u3042\u3051\u308b'})===wordKey(VOCAB.find(w=>w.word==='\u3042\u3051\u307e\u3059'))", (v) => v === true);
  check("examples: furigana markup renders and stale furi is ignored", "exHtml({jp:'\u98df\u3079\u308b',furi:'\u98df[\u305f]\u3079\u308b'}).includes('<rt>')&&!exHtml({jp:'\u98f2\u3080',furi:'\u98df[\u305f]\u3079\u308b'}).includes('<rt>')", (v) => v === true);
  check("examples: all furigana renders, no stray brackets", "BUNDLED_SETS.flatMap(s=>s.words).filter(w=>w.example&&w.example.furi&&/[\\[\\]]/.test(exHtml(w.example))).length", (n) => n === 0);
  view("search page", "SEARCH.q='';renderSearch()", ["srQ"]);
  check("search: kana, kanji, conjugations, romaji and Vietnamese with/without tones", "['いれます','入れます','入れて','いれました','ireru','iremasu','bo vao'].filter(q=>!searchWords(q).some(r=>r.w.word==='いれます'))", (v) => v.length === 0);
  check("search: exact word ranks first, unknown query is empty", "[searchWords('benkyou')[0].w.word, searchWords('neko')[0].w.word, searchWords('qqqzzz').length]", (v) => v[0] === "べんきょうします" && v[1] === "ねこ" && v[2] === 0);
  view("search results", "SEARCH.q='入れて';renderSearch();document.getElementById('srOut')&&searchResultsHtml(SEARCH.q)", ["srQ"]);
  check("search result shows matched form and outside links", "searchResultsHtml('入れて')", (h) => h.includes("て形") && h.includes("jisho.org"));
  check("vocab loaded", 'typeof VOCAB !== "undefined" && VOCAB.length', (n) => n > 500);
  view("hub", "renderHub()", ["next-card", "Kanji", "hub-hero", "hf-card", "hh-tile"]);
  view("side nav", "renderSideNav('/books');document.getElementById('sidenav').innerHTML", []);
  check("side nav active item", "[sideNavActive('/'),sideNavActive('/book/x/lesson/1'),sideNavActive('/kanji-group/a'),sideNavActive('/write'),sideNavActive('/settings')]", (r) => r.join() === "home,books,kanji,kanji,settings");
  view("home button in topbar", "renderLessons()", ["topbar-home-btn"]);
  view("lessons", "renderLessons()", ["lcell"]);
  view("intro", "renderIntro(1)", ["ltabs", "goBack"]);
  view("kanji hub", "renderKanjiHub()", ["kh-group-card"]);
  view("kanji by lesson", "renderKanjiLessons()", ["kll-row", "kll-bar"]);
  view("kanji lesson (N5)", "renderKanjiLesson(3)", ["kl-card", "k-dots"]);
  view("kanji lesson (non-N5)", "renderKanjiLesson(7)", ["kl-card"]);
  view("kanji detail N5", "renderKanjiDetail('日')", ["kd-big-char"]);
  view("kanji detail extra", "renderKanjiDetail('教')", ["kd-big-char", "teach"]);
  view("tag intro", "renderTagIntro(TAGS[0])", ["tf-row"]);
  view("review", "renderReview()", ["rv-scope"]);
  view("quiz", "startQuiz({type:'lesson',lesson:1})", ["goBack", "session"]);
  check("learn card front shows the picture", "(()=>{LRN=null;renderLearn(1);LRN.idx=LRN.order.findIndex(x=>x.picture);renderLearn(1);const h=document.getElementById('app')?app().innerHTML:'';const f=h.split('lfc-back')[0];return f.includes('learn-pic')})()", (v) => v === true);
  view("learn card", "LRN=null;renderLearn(1)", ["lfc-front", "lfc-back"]);
  // renderWriteIntro uses querySelector on real DOM nodes, which the stub can't fake.
  view("write session (kanji)", "WRT={pool:[kanjiPseudo('日')],idx:0,revealed:false,back:'/kanji'};renderWriteSession()", ["wrtPhases", "wrtActWatch", "is-watch"]);
  view("write session (word)", "WRT={pool:[VOCAB.find(w=>/[\\u4e00-\\u9fff]/.test(w.kanji||w.word))],idx:0,revealed:false};renderWriteSession()", ["wrtPhases"]);
  check("kanji progress", "kanjiRecord('日',true);kanjiRecord('日',true);kanjiRecord('日',true);kanjiLearned('日')", (v) => !!v);
  check("nav stack", "NAV.length=0;location.hash='#/a';navTrack();location.hash='#/b';navTrack();goBack('/x');location.hash", (v) => typeof v === "string");
  check("every vocab kanji has info", "(()=>{const m=new Set();for(const w of VOCAB)for(const c of (w.kanji||w.word||''))if(c>='\\u4e00'&&c<='\\u9fff'&&!kanjiInfo(c))m.add(c);return [...m].join('')})()", (v) => v === "");
  check("images exist on disk", "VOCAB.filter(w=>w.picture&&!/^(https?:|data:)/.test(w.picture)).map(w=>w.picture)", (list) => {
    const fs = require("fs"), path = require("path");
    const missing = [...new Set(list)].filter((p) => !fs.existsSync(path.join(__dirname, "..", "media", p)));
    if (missing.length) console.log("     missing files:", missing.slice(0, 5).join(", "));
    return missing.length === 0;
  });
  // sets/*.json is the source of truth for bundled sets; data/bundled.js is generated from it.
  // convert.js needs the .apkg, so in practice both get hand-edited — make drift fail loudly.
  check("bundled.js matches sets/*.json", "BUNDLED_SETS.map(s=>({name:s.name,words:s.words}))", (bundled) => {
    const fs = require("fs"), path = require("path");
    const keys = ["lesson", "word", "kanji", "reading", "meaning_en", "picture"];
    let bad = 0;
    for (const set of bundled) {
      const file = path.join(__dirname, "..", "sets", set.name + ".json");
      if (!fs.existsSync(file)) continue; // e.g. sets built straight from the .apkg
      const src = JSON.parse(fs.readFileSync(file, "utf8"));
      if (src.length !== set.words.length) { console.log(`     ${set.name}: ${src.length} in json vs ${set.words.length} bundled`); bad++; continue; }
      src.forEach((w, i) => { for (const k of keys) if ((w[k] ?? null) !== (set.words[i][k] ?? null) && (w[k] || set.words[i][k])) { if (bad++ < 5) console.log(`     ${set.name}[${i}].${k}: json=${JSON.stringify(w[k])} bundled=${JSON.stringify(set.words[i][k])}`); } });
    }
    return bad === 0;
  });
  // Books / URL scheme (see "books" section in app.js)
  check("book urls (active set is a book)", "[U.lessons(),U.lesson(14),U.learn(14),U.quiz(14),U.kanji(14)]", (u) => JSON.stringify(u) === JSON.stringify(["/book/minna-no-nihongo-shokyu-1", "/book/minna-no-nihongo-shokyu-1/lesson/14", "/book/minna-no-nihongo-shokyu-1/lesson/14/learn", "/book/minna-no-nihongo-shokyu-1/lesson/14/quiz", "/book/minna-no-nihongo-shokyu-1/lesson/14/kanji"]));
  check("legacy urls redirect", "['/lessons','/lesson/14','/learn/14','/quiz/14','/kanji-lesson/14','/vocab','/kanji-lessons','/word/5','/tag/x','/kanji'].map(legacyToBook)", (r) => JSON.stringify(r) === JSON.stringify(["/book/minna-no-nihongo-shokyu-1", "/book/minna-no-nihongo-shokyu-1/lesson/14", "/book/minna-no-nihongo-shokyu-1/lesson/14/learn", "/book/minna-no-nihongo-shokyu-1/lesson/14/quiz", "/book/minna-no-nihongo-shokyu-1/lesson/14/kanji", "/books", "/book/minna-no-nihongo-shokyu-1/kanji", null, null, null]));
  check("legacy urls kept for custom sets", "(()=>{const a=SETSREG.active;SETSREG.active='custom-x';const r=[U.lesson(3),U.lessons(),legacyToBook('/lesson/3'),legacyToBook('/vocab')];SETSREG.active=a;return r})()", (r) => JSON.stringify(r) === JSON.stringify(["/lesson/3", "/lessons", null, "/books"]));
  check("every book points at a bundled set", "BOOKS.every(b=>!!bundledById(b.setId))", (v) => v === true);
  view("book home", "routeBook('minna-no-nihongo-shokyu-1','')", ["lcell", "/book/minna-no-nihongo-shokyu-1/lesson/"]);
  view("book lesson", "routeBook('minna-no-nihongo-shokyu-1','/lesson/14')", ["ltab on", "wordlist"]);
  view("book kanji lesson", "routeBook('minna-no-nihongo-shokyu-1','/lesson/3/kanji')", ["kl-card", "ltabs"]);
  view("book kanji overview", "routeBook('minna-no-nihongo-shokyu-1','/kanji')", ["kll-row"]);
  view("book exercises tab (none)", "routeBook('minna-no-nihongo-shokyu-1','/lesson/3/exercises')", ["soon", "ltab on", "exImportBtn"]);
  view("book exercises tab", "routeBook('minna-no-nihongo-shokyu-1','/lesson/1/exercises')", ["ex-row", "/lesson/1/exercise/l01-mondai-1", "exImportBtn"]);
  view("exercise player", "routeBook('minna-no-nihongo-shokyu-1','/lesson/1/exercise/l01-mondai-1')", ["exAudio", "exRate()", "exDone("]);
  check("exercise manifest sane", "EXERCISES.map(e=>[e.id,e.lesson,e.file,e.duration])", (l) => l.length > 0 && l.every(([id, lesson, file, d]) => id.startsWith("l" + String(lesson).padStart(2, "0")) && /\.m4a$/.test(file) && d > 0));
  check("exercise progress toggles", "(()=>{exDone('l01-mondai-1');const a=S.exercises['l01-mondai-1'].done;exDone('l01-mondai-1');return [a,S.exercises['l01-mondai-1'].done]})()", (r) => r[0] === true && r[1] === false);
  view("book grammar tab", "routeBook('minna-no-nihongo-shokyu-1','/lesson/3/grammar')", ["gOpenBtn", "41"]);
  view("book grammar tab (no notes)", "routeBook('minna-no-nihongo-shokyu-1','/lesson/30/grammar')", ["soon"]);
  check("grammar page map", "(()=>{const g=BOOKS[0].grammar;return [g.page(1),g.page(5),g.page(8),g.page(25)]})()", (r) => r.join() === "29,53,71,173");
  view("books list", "renderSets()", ["book-card", "/book/minna-no-nihongo-shokyu-1"]);
  view("unknown book -> hub", "routeBook('nope','')", ["next-card"]);
  // Audit fixes
  check("tag filter: pills inactive when 'All'", "TAG_FILTER={tag:null,on:null};LRN=null;renderTagIntro(TAGS.find(t=>new Set(BY_TAG[t].map(w=>w.lesson)).size>1));document.getElementById('app').innerHTML", (html) => /tf-all tf-active/.test(html) && !/tf-pill tf-active/.test(html));
  check("exercise player has prev/next", "(()=>{routeBook('minna-no-nihongo-shokyu-1','/lesson/1/exercise/l01-mondai-2');return document.getElementById('app').innerHTML})()", (html) => html.includes("l01-mondai-1") && html.includes("l01-mondai-3"));
  // Anki-style test (default) vs multiple-choice (separate route)
  h.run("function ag(g){AK.flipped=true;ankiGrade(g)}");   // grading needs a flipped card
  view("anki card (front)", "startAnki({type:'lesson',lesson:1})", ["akCard", "akShow"]);
  view("anki card (back)", "startAnki({type:'lesson',lesson:1});renderAnki()", ["rv-reveal", "rv-stack", "data-g=\"again\"", "data-g=\"hard\"", "data-g=\"good\"", "data-g=\"easy\""]);
  check("anki: Again re-queues the card 2 later, needs 2 Goods", "(()=>{startAnki({type:'lesson',lesson:1});const id=AK.queue[0].w.id,n=AK.queue.length;ag('again');const pos=AK.queue.findIndex(c=>c.w.id===id);const c=AK.queue[pos];return [n,AK.queue.length,pos,c.need,AK.graduated]})()", (r) => r[0] === r[1] && r[2] === 2 && r[3] === 2 && r[4] === 0);
  check("anki: Hard re-queues 5 later without graduating", "(()=>{startAnki({type:'lesson',lesson:1});const id=AK.queue[0].w.id;ag('hard');return [AK.queue.findIndex(c=>c.w.id===id),AK.graduated]})()", (r) => r[0] === 5 && r[1] === 0);
  check("anki: Easy graduates at once and writes SRS", "(()=>{startAnki({type:'lesson',lesson:1});const id=AK.queue[0].w.id;delete S.progress[id];ag('easy');return [AK.graduated,S.progress[id].box]})()", (r) => r[0] === 1 && r[1] === 2);
  check("anki: Good on a fresh card graduates (box 1)", "(()=>{startAnki({type:'lesson',lesson:1});const id=AK.queue[0].w.id;delete S.progress[id];ag('good');return [AK.graduated,S.progress[id].box]})()", (r) => r[0] === 1 && r[1] === 1);
  check("anki: lapsed card ends as 'again' (box 1) after 2 Goods", "(()=>{startAnki({type:'lesson',lesson:1});const c=AK.queue[0],id=c.w.id;S.progress[id]={box:4,due:0,seen:0,correct:0,wrong:0};ag('again');for(let i=0;i<60&&AK.queue.some(q=>q.w.id===id);i++){const front=AK.queue[0];ag(front.w.id===id?'good':'easy')}return [S.progress[id].box,AK.grades.again,AK.queue.some(q=>q.w.id===id)]})()", (r) => r[0] === 1 && r[1] === 1 && r[2] === false);
  check("anki: whole session terminates", "(()=>{startAnki({type:'lesson',lesson:1});let n=0;while(AK.queue.length&&n++<500)ag(n<25?(n%3===0?'again':n%3===1?'good':'hard'):'good');return AK.queue.length})()", (r) => r === 0);
  check("reveal is in place (no re-render, grading locked until flipped)", "(()=>{startAnki({type:'lesson',lesson:1});const n=AK.queue.length;AK.flipped=false;ankiGrade('good');return [AK.queue.length===n,AK.grades.good]})()", (r) => r[0] === true && r[1] === 0);
  check("furigana veil does not use display:none", "flipCardHtml(VOCAB.find(w=>w.kanji&&w.kanji!==w.word),'x')", (html) => !html.includes('ruby hidden'));
  check("card front options", "(()=>{const k=VOCAB.find(w=>w.kanji&&w.kanji!==w.word&&w.picture)||VOCAB.find(w=>w.kanji&&w.kanji!==w.word);const f=(cf)=>frontHeroHtml(k,cf);return {kanji:f({kanji:true,image:false,kana:false}),both:f({kanji:true,image:false,kana:true}),kana:f({kanji:false,image:false,kana:true}),img:f({kanji:false,image:true,kana:false}),kw:k.kanji,rd:k.reading}})()", (r) => { const kc = [...r.kw].find((c) => c >= "\u4e00" && c <= "\u9fff"); return r.kanji.includes("no-ruby") && r.kanji.includes(kc) && !r.both.includes("no-ruby") && !r.kana.includes(kc) && r.kana.includes(r.rd[0]) && r.img === '<div class="rv-hero-front"></div>'; });
  check("kana-only word still shows something in kanji-only mode", "frontHeroHtml(VOCAB.find(w=>!(w.kanji&&w.kanji!==w.word)),{kanji:true,image:false,kana:false})", (h) => h.includes("cell"));
  check("front chips keep at least one option", "(()=>{S.settings.cardFront={kanji:true,image:false,kana:false};startAnki({type:'lesson',lesson:1});const r=document.getElementById('app');bindFrontChips({querySelectorAll:()=>[{dataset:{front:'kanji'},set onclick(f){f()}}]},()=>{});return cardFront().kanji})()", (v) => v === true);
  check("review lesson filter narrows the queue", "(()=>{S.progress={};S.settings.reviewScope=null;REVIEW=null;const all=reviewQueue().length;toggleReviewScope('1');const only1=reviewQueue().every(w=>w.lesson===1)&&reviewQueue().length>0&&reviewQueue().length<=all;const sc=JSON.stringify(S.settings.reviewScope);toggleReviewScope('2');const two=JSON.stringify(S.settings.reviewScope);toggleReviewScope('all');return [only1,sc,two,S.settings.reviewScope]})()", (r) => r[0] === true && r[1] === "[1]" && r[2] === "[1,2]" && r[3] === null);
  view("review renders scope chips and binds them", "renderReview()", ["rv-scope", "data-scope"]);
  view("word without meaning offers to add one", "(()=>{const w={id:'zz1',word:'曖昧',kanji:'',reading:'',meaning_en:''};VOCAB.push(w);renderVocabDetail('zz1');VOCAB.pop()})()", ["vd-add-meaning", "word-edit"]);
  check("conjugateVerb: godan/ichidan/suru/adj", "JSON.stringify([conjugateVerb('飲む',1).te, conjugateVerb('行く',1).ta, conjugateVerb('食べる',2).nai, conjugateVerb('勉強する',3).masu, conjugateVerb('来る',3).te, conjugateVerb('高い','i-adj').ta, conjugateVerb('いい','i-adj').nai])", (v) => v === JSON.stringify(["飲んで", "行った", "食べない", "勉強します", "来て", "高かった", "よくない"]));
  view("word detail shows forms + the form seen in the video", "(()=>{const w={id:'zz2',word:'食べる',kanji:'',reading:'たべる',meaning_en:'to eat',forms:conjugateVerb('食べる',2),sources:[{app:'lumina',uri:'lumina://video/abc?t=9',label:'x',context:'昨日ケーキを食べました。',form:'食べました',formLabel:'ます形(過去)',t:9}]};VOCAB.push(w);renderVocabDetail('zz2');VOCAB.pop()})()", ["vd-forms", "食べない", "vd-src-form", "ます形(過去)"]);
  const GL = "ALLW=[{id:'zzc1',lesson:0,word:'ゆめ',kanji:'夢',reading:'ゆめ',meaning_en:'dream',tags:[]},{id:'zzc2',lesson:0,word:'ひと',kanji:'人',reading:'ひと',meaning_en:'person',tags:[]}];WORD_SET=new Map([['zzc1',{kind:'custom',setName:'From Lumina'}],['zzc2',{kind:'custom',setName:'From Lumina'}]]);S.progress={};S.settings.reviewSource=null;S.settings.reviewScope=null;S.progress.zzc1={box:1,due:0,seen:1,correct:1,wrong:0};";
  check("review queue includes due words from other sets", GL + "const r=reviewQueue().some(w=>w.id==='zzc1');ALLW=[];WORD_SET=new Map();S.progress={};return r".replace(/^/, "(()=>{").concat("})()"), (v) => v === true);
  check("review source filter (book hides Lumina words)", "(()=>{" + GL + "S.settings.reviewSource='book';const a=reviewQueue().some(w=>w.id==='zzc1');S.settings.reviewSource='custom';const b=reviewQueue().some(w=>w.id==='zzc1');S.settings.reviewSource=null;ALLW=[];WORD_SET=new Map();S.progress={};return [a,b].join()})()", (v) => v === "false,true");
  check("same word in two sets: grade once, schedule shared; queue shows one card", "(()=>{ALLW=[{id:'zzt1',lesson:0,word:'ゆめ',kanji:'夢',reading:'ゆめ',meaning_en:'dream',tags:[]}];WORD_SET=new Map([['zzt1',{kind:'custom',setName:'x'}]]);const twin=VOCAB[0];ALLW.push({...twin,id:'zzt2',lesson:0});ALLW[1].word=ALLW[0].word;ALLW[1].kanji=ALLW[0].kanji;S.progress={};S.progress.zzt1={box:1,due:0,seen:1,correct:1,wrong:0};S.progress.zzt2={box:1,due:0,seen:1,correct:1,wrong:0};const n=reviewQueue().filter(w=>w.word==='ゆめ').length;srsGrade('zzt1','easy');const shared=S.progress.zzt2.box===S.progress.zzt1.box&&S.progress.zzt2.last==='easy';ALLW=[];WORD_SET=new Map();S.progress={};return n+','+shared})()", (v) => v === "1,true");
  view("learned words page", "(()=>{" + GL + "S.progress.zzc1.last='hard';renderLearned();ALLW=[];WORD_SET=new Map();S.progress={}})()", ["ln-row", "ln-hard", "夢"]);
  check("backup merge: no duplicates, newest progress, sources unioned, idempotent", `(()=>{
const L={state:{...DEFAULT_STATE(),progress:{a:{box:2,due:5,seen:2,lastAt:100}}},registry:{active:null,custom:[{id:'s1',name:'From Lumina'}],hiddenBundled:[]},sets:{s1:{id:'s1',name:'From Lumina',words:[{id:'w1',word:'ゆめ',kanji:'夢',lesson:0,sources:[{uri:'u1'}],reading:'',meaning_en:''}]}}};
const B={format:'tomoni-backup',version:1,state:{...DEFAULT_STATE(),progress:{w9:{box:4,due:9,seen:5,lastAt:200},a:{box:1,due:1,seen:1,lastAt:50}},kanji:{日:{box:3,ok:4,bad:0,due:1}}},registry:{active:null,custom:[{id:'s1',name:'From Lumina'}],hiddenBundled:[]},sets:{s1:{id:'s1',name:'From Lumina',words:[{id:'w9',word:'ゆめ',kanji:'夢',lesson:0,sources:[{uri:'u2'}],meaning_en:'dream'},{id:'w10',word:'ひと',kanji:'人',lesson:0},{id:'w11',word:'ひと',kanji:'人',lesson:0}]}}};
const r1=mergeBackup(L,B); const ws=r1.sets.s1.words;
const r2=mergeBackup({state:r1.state,registry:r1.registry,sets:r1.sets},B);
return JSON.stringify([ws.length, vocabSources(ws[0]).length, ws[0].meaning_en, r1.state.progress.w1.box, r1.state.progress.a.box, !!r1.state.progress.w9, r1.state.kanji['日']!=null, r1.report.newWords, r2.report.newWords+r2.report.progress+r2.report.updatedWords+r2.report.dupMerged, r2.sets.s1.words.length, validateBackup(B), validateBackup({format:'x'})!=null]);
})()`, (v) => v === JSON.stringify([2, 2, "dream", 4, 2, false, true, 1, 0, 2, null, true]));
  view("settings shows backup & restore", "renderSettings()", ["bkExport", "bkImport", "bkDup"]);
  view("anki result", "renderAnkiDone()", ["retryBtn", "choiceBtn"]);
  view("lesson page offers both tests", "renderIntro(1)", ["testBtn", "choiceBtn"]);
  view("choice test still works", "routeBook('minna-no-nihongo-shokyu-1','/lesson/1/choice')", ["session", "qArea"]);
  check("quiz/choice urls", "[U.quiz(3),U.choice(3),legacyToBook('/choice/3')]", (r) => r[0].endsWith("/lesson/3/quiz") && r[1].endsWith("/lesson/3/choice") && r[2].endsWith("/lesson/3/choice"));
  console.log(fails ? `\n${fails} FAILED` : "\nall passed");
  process.exit(fails ? 1 : 0);
})();
