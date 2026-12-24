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
  console.log(fails ? `\n${fails} FAILED` : "\nall passed");
  process.exit(fails ? 1 : 0);
})();
