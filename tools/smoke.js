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
  view("hub", "renderHub()", ["next-card", "Kanji"]);
  view("lessons", "renderLessons()", ["lcell"]);
  view("intro", "renderIntro(1)", ["il-kanji-wrap", "goBack"]);
  view("kanji hub", "renderKanjiHub()", ["kh-lesson-entry"]);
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
  console.log(fails ? `\n${fails} FAILED` : "\nall passed");
  process.exit(fails ? 1 : 0);
})();
