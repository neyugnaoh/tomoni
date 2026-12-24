/* Minimal DOM stub + loader so app.js can run under plain Node (no browser,
 * no deps). Used by tools/smoke.js and tools/test-handoff.js.
 *   const { load } = require("./_harness");
 *   const h = load({ hash: "#/", parent: { postMessage(m, o) {} } });
 *   h.run("renderHub()"); h.html()  // -> text of #app
 */
const fs = require("fs"), vm = require("vm"), path = require("path");
const ROOT = path.join(__dirname, "..");

function load({ hash = "#/", parent } = {}) {
  const els = {};
  const mkEl = (id) => ({
    id, innerHTML: "", textContent: "", style: {}, dataset: {}, onclick: null, offsetWidth: 300, offsetHeight: 300,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {},
    setAttribute() {}, getAttribute() { return null; }, appendChild() {}, remove() {},
    getContext() { return new Proxy({}, { get: () => () => {} }); },
    getBoundingClientRect() { return { width: 300, height: 300, left: 0, top: 0 }; },
  });
  const doc = {
    getElementById: (id) => els[id] || (els[id] = mkEl(id)),
    createElement: () => mkEl("x"), createElementNS: () => mkEl("x"),
    documentElement: { getAttribute() { return "paper"; }, setAttribute() {}, style: {} },
    body: mkEl("body"), head: mkEl("head"), referrer: "", querySelector: () => null, querySelectorAll: () => [], addEventListener() {},
  };
  const store = {};
  const ctx = {
    console, document: doc, localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => (store[k] = v), removeItem() {} },
    location: { hash, pathname: "/", search: "", protocol: "http:", hostname: "localhost", host: "localhost:8000", origin: "http://localhost:8000" },
    navigator: { language: "en", userAgent: "node", serviceWorker: { getRegistrations: () => Promise.resolve([]), register: () => Promise.resolve({}) } },
    addEventListener() {}, requestAnimationFrame: () => 0, setTimeout: () => 0, clearTimeout() {}, setInterval() { return 0; }, clearInterval() {}, queueMicrotask,
    getComputedStyle: () => ({ getPropertyValue: () => "" }), fetch: () => Promise.reject(new Error("no network in tests")),
    history: { pushState() {}, replaceState() {} }, matchMedia: () => ({ matches: false, addEventListener() {} }),
    speechSynthesis: { getVoices: () => [], addEventListener() {}, onvoiceschanged: null, cancel() {}, speak() {} },
    SpeechSynthesisUtterance: function () {}, Audio: function () {}, AudioContext: undefined, indexedDB: undefined, DOMParser: function () {}, ResizeObserver: undefined,
    Date, Math, JSON, Set, Map, Promise, URL, encodeURIComponent, decodeURIComponent, TextEncoder, TextDecoder, atob, btoa, structuredClone, Intl, Uint8Array, ArrayBuffer,
  };
  if (parent) ctx.parent = parent;
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  if (!parent) ctx.parent = ctx; // not embedded
  vm.createContext(ctx);

  // Same load order as index.html (shell scripts only).
  for (const f of ["reading.js", "lib/lifeos-config.js", "lib/lifeos-link.js", "data/vocab.js", "data/bundled.js", "data/n5-kanji.js", "data/kanji-extra.js", "data/exercises.js", "app.js"]) {
    try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); }
    catch (e) { throw new Error(`failed to load ${f}: ${e.message.split("\n")[0]}`); }
  }
  return {
    ctx, els,
    run: (code) => vm.runInContext(code, ctx),
    html: () => (els.app ? els.app.innerHTML : ""),
    text: () => (els.app ? els.app.innerHTML : "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    tick: async () => { await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r)); },
  };
}
module.exports = { load, ROOT };
