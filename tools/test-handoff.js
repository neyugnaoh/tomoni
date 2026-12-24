#!/usr/bin/env node
/* Tests the lumina → Tomoni handoff (#add= / #del=) and the postMessage ack
 * Tomoni sends back to the embedding page. See shared/README.md.
 *   node tools/test-handoff.js */
const { load } = require("./_harness");
const Link = require("../lib/lifeos-link.js");
let fails = 0;
const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fails++; console.log(ok ? "ok  " : "FAIL", name, ok ? "" : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`); };

async function boot(hash) {
  const posted = [];
  const h = load({ hash, parent: { postMessage: (m, o) => posted.push([m, o]) } });
  await h.tick();
  await h.tick();
  return { h, posted };
}
const entry = Link.buildVocabFromLumina({ word: "試験", reading: "しけん", meaning_en: "exam", videoId: "abc", t: 5, videoTitle: "T" });
const hashOf = (url) => "#" + url.split("#")[1];

(async () => {
  // add: new word → ack ok, dup false, nonce echoed
  let r = await boot(hashOf(Link.buildTomoniImportUrl(entry, "http://x", "N1")));
  eq("add acked once", r.posted.length, 1);
  const a = r.posted[0] && r.posted[0][0];
  eq("add ack", a && { app: a.app, type: a.type, op: a.op, n: a.n, ok: a.ok, dup: a.dup }, { app: "tomoni", type: "ack", op: "add", n: "N1", ok: true, dup: false });

  // no nonce → still acks (n undefined), old callers keep working
  r = await boot(hashOf(Link.buildTomoniImportUrl(entry, "http://x")));
  eq("add without nonce still acks", r.posted.length, 1);

  // del: ack carries op=del
  r = await boot(hashOf(Link.buildTomoniDeleteUrl("試験", "", "http://x", "N2")));
  const d = r.posted[0] && r.posted[0][0];
  eq("del ack", d && { op: d.op, n: d.n, ok: d.ok }, { op: "del", n: "N2", ok: true });

  // verb: dictionary form + group → Tomoni builds the forms table; the seen form rides on the source
  const verb = Link.buildVocabFromLumina({ word: "食べる", reading: "たべる", meaning_en: "to eat", videoId: "abc", t: 9, videoTitle: "T", exampleJp: "昨日ケーキを食べました。", seenForm: "食べました", formLabel: "ます形(過去)", group: 2, pos: "verb" });
  eq("verb entry carries group + seen form", [verb.group, verb.source.form, verb.source.formLabel], [2, "食べました", "ます形(過去)"]);
  r = await boot(hashOf(Link.buildTomoniImportUrl(verb, "http://x", "N4")));
  const saved = await r.h.run("(async()=>{const set=await idbGet(SETSREG.custom.find(s=>s.name==='From Lumina').id);return set.words.find(w=>w.word==='食べる')})()");
  eq("verb forms generated on import", saved && [saved.forms.te, saved.forms.nai, saved.sources[0].form], ["食べて", "食べない", "食べました"]);

  // a word the book already has: linked as another source, shares the key, and the ack says where
  const known = Link.buildVocabFromLumina({ word: "入れる", reading: "いれる", meaning_en: "to put in", videoId: "abc", t: 3, videoTitle: "T", group: 2, pos: "verb" });
  r = await boot(hashOf(Link.buildTomoniImportUrl(known, "http://x", "K1")));
  const ka = r.posted[0] && r.posted[0][0];
  eq("known word: ack says where it already is", !!(ka && /16/.test(ka.known || "")), true);
  eq("known word: sources gathered in one place", await r.h.run("(()=>{const w=allWords().find(x=>x.word==='入れる');return [sourcesOf(w).length, sourcesHtml(w).includes('/lesson/16')]})()"), [2, true]);
  // kana only: one candidate links itself; unlink sticks
  const kana = Link.buildVocabFromLumina({ word: "ねこ", reading: "ねこ", meaning_en: "cat", videoId: "abc", t: 4, videoTitle: "T" });
  r = await boot(hashOf(Link.buildTomoniImportUrl(kana, "http://x", "K2")));
  eq("kana-only word with one candidate is linked, and can be unlinked", await r.h.run("(async()=>{const mine=()=>allWords().find(x=>x.word==='ねこ'&&wordKind(x)==='custom');const a=sourcesOf(mine()).length;await setSameAs(mine().id,'');return [a, sourcesOf(mine()).length, relatedTo(mine()).length]})()"), [2, 1, 1]);
  // several candidates: never merged silently
  eq("ambiguous kana is not auto-linked", await r.h.run("(()=>{const rec={id:'q',word:'はし',reading:'はし'};linkToKnown(rec,[{id:'a',word:'はし',kanji:'橋',reading:'はし'},{id:'b',word:'はし',kanji:'箸',reading:'はし'}]);return rec.sameAs||null})()"), null);

  // backup → restore: round-trips the Lumina set, and merging the same file twice never duplicates
  r = await boot(hashOf(Link.buildTomoniImportUrl(verb, "http://x", "N5")));
  const bkOut = await r.h.run("(async()=>{const b=JSON.parse(JSON.stringify(await buildBackup()));S.progress.keepme={box:3,due:1,seen:1,lastAt:1};const w1=(await idbGet(b.registry.custom[0].id)).words.length;await applyRestore(b,'merge');await applyRestore(b,'merge');const st=await idbGet(SETSREG.custom[0].id);return JSON.stringify([b.format,b.version,w1,st.words.length,SETSREG.custom.length,!!S.progress.keepme])})()");
  eq("backup merge twice keeps one copy", JSON.parse(bkOut || "[]"), ["tomoni-backup", 1, 1, 1, 1, true]);
  const rep = await r.h.run("(async()=>{const b=JSON.parse(JSON.stringify(await buildBackup()));await applyRestore(b,'replace');const st=await idbGet(SETSREG.custom[0].id);return st.words[0].forms.te})()");
  eq("backup replace restores the words with their forms", rep, "食べて");

  // embed mode: status for a video's words, then a graded event from the embedded review
  r = await boot("#/embed/status/vidE1");
  await r.h.run("ALLW=[{id:'ze1',lesson:0,word:'ゆめ',kanji:'夢',reading:'ゆめ',meaning_en:'dream',tags:[],sources:[{app:'lumina',uri:'lumina://video/vidE1?t=5',label:'x'}]}];WORD_SET=new Map([['ze1',{kind:'custom',setName:'From Lumina'}]]);S.progress.ze1={box:1,due:0,seen:1,correct:0,wrong:1,last:'hard'};renderEmbedStatus('vidE1')");
  const st = r.posted.map((x) => x[0]).filter((m) => m.type === "status").pop();
  eq("embed status lists the video's words", st && [st.videoId, st.words.length, st.words[0].word, st.words[0].level], ["vidE1", 1, "ゆめ", "hard"]);
  await r.h.run("location.hash='#/embed/review/vidE1';route()");
  eq("embed review turns embed mode on", await r.h.run("EMBED && REVIEW.queue.length"), 1);
  await r.h.run("srsGrade(REVIEW.queue[0].id,'good');postToParent({type:'graded',grade:'good',...wordStatus(REVIEW.queue[0])})");
  const gr = r.posted.map((x) => x[0]).filter((m) => m.type === "graded").pop();
  eq("embed graded event", gr && [gr.word, gr.grade, gr.level], ["ゆめ", "good", "mid"]);

  // not embedded (parent === window): must not post anywhere
  const solo = load({ hash: hashOf(Link.buildTomoniImportUrl(entry, "http://x", "N3")) });
  solo.ctx.postMessage = () => { fails++; console.log("FAIL posted while not embedded"); };
  await solo.tick();
  console.log(fails ? `\n${fails} FAILED` : "\nall passed");
  process.exit(fails ? 1 : 0);
})();
