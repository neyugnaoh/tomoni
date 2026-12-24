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

  // not embedded (parent === window): must not post anywhere
  const solo = load({ hash: hashOf(Link.buildTomoniImportUrl(entry, "http://x", "N3")) });
  solo.ctx.postMessage = () => { fails++; console.log("FAIL posted while not embedded"); };
  await solo.tick();
  console.log(fails ? `\n${fails} FAILED` : "\nall passed");
  process.exit(fails ? 1 : 0);
})();
