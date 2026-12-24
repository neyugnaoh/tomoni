// GENERATED from shared/link.js by shared/sync.sh — do not edit directly.
/*
 * LifeOS link contract — the ONE definition of how lumina and Tomoni link.
 *
 * Isomorphic plain JS so both sides can use it:
 *   - lumina (Next.js / TS)  : `import LifeOSLink from '@shared/link'`
 *   - Tomoni (static PWA)    : loaded via <script>, exposed as `window.LifeOSLink`
 *
 * Source of truth lives here. Tomoni deploys standalone, so it ships a COPY at
 * japanese-learner/lib/lifeos-link.js — run `shared/sync.sh` after editing this
 * file to refresh that copy. Do not edit the copy directly.
 */
(function (factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.LifeOSLink = api;
})(function () {
  'use strict';

  // ---- host config (overridable) ------------------------------------------
  // lumina:// and tomoni:// are stable, host-independent URIs. To open one in a
  // browser we resolve it against a concrete host. Override via:
  //   - globalThis.LIFEOS_CONFIG = { luminaHost, tomoniHost }   (browser)
  //   - NEXT_PUBLIC_LUMINA_HOST / NEXT_PUBLIC_TOMONI_HOST        (lumina env)
  var ENV = (typeof process !== 'undefined' && process.env) ? process.env : {};

  // Environment-appropriate hosts, resolved at call time from WHERE the code is
  // actually running. This guarantees no mixed environment: a page served from
  // localhost links to the local peer, a deployed page links to the deployed
  // peer — you can never accidentally wire local → prod. These dev ports match
  // dev.sh. Explicit overrides still win (globalThis.LIFEOS_CONFIG or
  // NEXT_PUBLIC_LUMINA_HOST / NEXT_PUBLIC_TOMONI_HOST) for anything unusual.
  var HOSTS = {
    localLumina: 'http://localhost:3005',
    localTomoni: 'http://localhost:8000',
    prodLumina: 'https://lumina.itshoang.com', // ← set to your deployed Lumina URL
    prodTomoni: 'https://tomoni.itshoang.com',
  };

  function isLocalEnv() {
    var h = (typeof location !== 'undefined' && location.hostname) ? location.hostname : '';
    return h === '' || h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || /\.local$/.test(h);
  }
  function overrideHost(key) {
    var o = (typeof globalThis !== 'undefined' && globalThis.LIFEOS_CONFIG) || {};
    return o[key];
  }
  function luminaHost() {
    return overrideHost('luminaHost') || ENV.NEXT_PUBLIC_LUMINA_HOST ||
      (isLocalEnv() ? HOSTS.localLumina : HOSTS.prodLumina);
  }
  function tomoniHost() {
    return overrideHost('tomoniHost') || ENV.NEXT_PUBLIC_TOMONI_HOST ||
      (isLocalEnv() ? HOSTS.localTomoni : HOSTS.prodTomoni);
  }

  // Back-compat surface: CONFIG.luminaHost / CONFIG.tomoniHost resolve lazily,
  // so existing callers (host || CONFIG.tomoniHost) pick up the right env.
  var CONFIG = {
    HOSTS: HOSTS,
    get luminaHost() { return luminaHost(); },
    get tomoniHost() { return tomoniHost(); },
  };

  // ---- unicode-safe base64url (works in browser + Node) -------------------
  function b64urlEncode(str) {
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(str, 'utf8').toString('base64')
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    var utf8 = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (_, h) {
      return String.fromCharCode(parseInt(h, 16));
    });
    return btoa(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(b64) {
    b64 = b64.replace(/-/g, '+').replace(/_/g, '/');
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    var bin = atob(b64);
    var pct = Array.prototype.map.call(bin, function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join('');
    return decodeURIComponent(pct);
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  // ---- URI scheme: lumina://video/<videoId>?t=<seconds> -------------------
  function buildLuminaUri(videoId, t) {
    return 'lumina://video/' + encodeURIComponent(videoId) + '?t=' + (Math.max(0, Math.floor(Number(t) || 0)));
  }
  function parseLuminaUri(uri) {
    var m = /^lumina:\/\/video\/([^?]+)(?:\?t=(\d+))?/.exec(String(uri || ''));
    if (!m) return null;
    return { videoId: decodeURIComponent(m[1]), t: m[2] ? parseInt(m[2], 10) : 0 };
  }
  function luminaUriToHttp(uri, host) {
    var p = parseLuminaUri(uri);
    if (!p) return null;
    return (host || CONFIG.luminaHost).replace(/\/+$/, '') + '/v/' + encodeURIComponent(p.videoId) + '?t=' + p.t;
  }

  // ---- URI scheme: tomoni://vocab/<id> ------------------------------------
  function buildTomoniUri(id) {
    return 'tomoni://vocab/' + encodeURIComponent(id);
  }
  function parseTomoniUri(uri) {
    var m = /^tomoni:\/\/vocab\/(.+)$/.exec(String(uri || ''));
    return m ? { id: decodeURIComponent(m[1]) } : null;
  }

  // ---- the `source` back-link shape ---------------------------------------
  function buildLuminaSource(opts) {
    var src = {
      app: 'lumina',
      uri: buildLuminaUri(opts.videoId, opts.t),
      label: (opts.videoTitle || opts.videoId) + ' @ ' + fmtTime(opts.t),
      title: opts.videoTitle || opts.videoId,
      t: Math.max(0, Math.floor(Number(opts.t) || 0)),
      context: opts.exampleJp || '', // the transcript line the word appeared in
    };
    // Optional: the inflected form actually seen in the video (e.g. 食べました) + its label.
    if (opts.seenForm) src.form = opts.seenForm;
    if (opts.formLabel) src.formLabel = opts.formLabel;
    return src;
  }

  // Build a Tomoni vocab entry (minus id — Tomoni mints its own) from a
  // lumina moment. Shape matches japanese-learner's vocab model.
  function buildVocabFromLumina(opts) {
    var entry = {
      lesson: 0,
      word: opts.word,
      kanji: opts.kanji || '',
      reading: opts.reading || opts.word,
      romaji: opts.romaji || '',
      meaning_en: opts.meaning_en || '',
      tags: opts.tags || ['lumina'],
      picture: null,
      audio: null,
      example: { jp: opts.exampleJp || '', en: opts.exampleEn || '', romaji: '', audio: null },
      forms: {},
      source: buildLuminaSource(opts),
    };
    // Optional: verb group (1/2/3) so Tomoni can build the conjugation table.
    if (opts.group) entry.group = opts.group;
    if (opts.pos) entry.pos = opts.pos;
    return entry;
  }

  // ---- handoff: deep-link URL (no backend, ~1 click, cross-machine) --------
  // lumina builds  <tomoniHost>/#add=<base64url(entry)>  ; Tomoni reads it on load.
  // Optional `nonce` (`_n`) is echoed back by Tomoni in its postMessage ack, so
  // lumina can tell which save a confirmation belongs to.
  function buildTomoniImportUrl(entry, host, nonce) {
    var payload = nonce ? Object.assign({}, entry, { _n: nonce }) : entry;
    return (host || CONFIG.tomoniHost).replace(/\/+$/, '') + '/#add=' + b64urlEncode(JSON.stringify(payload));
  }
  // Returns the decoded entry if `hash` is a Tomoni import hash, else null.
  function parseTomoniImportHash(hash) {
    var h = String(hash || '').replace(/^#/, '');
    if (h.indexOf('add=') !== 0) return null;
    try { return JSON.parse(b64urlDecode(h.slice(4))); } catch (e) { return null; }
  }

  // Delete request: lumina tells Tomoni to remove a word by word+kanji identity.
  // Identified by word + kanji (not by Tomoni's internal id which Lumina doesn't know).
  function buildTomoniDeleteUrl(word, kanji, host, nonce) {
    var body = { word: word, kanji: kanji || '' };
    if (nonce) body._n = nonce;
    var payload = JSON.stringify(body);
    return (host || CONFIG.tomoniHost).replace(/\/+$/, '') + '/#del=' + b64urlEncode(payload);
  }
  function parseTomoniDeleteHash(hash) {
    var h = String(hash || '').replace(/^#/, '');
    if (h.indexOf('del=') !== 0) return null;
    try { return JSON.parse(b64urlDecode(h.slice(4))); } catch (e) { return null; }
  }

  return {
    CONFIG: CONFIG,
    fmtTime: fmtTime,
    buildLuminaUri: buildLuminaUri,
    parseLuminaUri: parseLuminaUri,
    luminaUriToHttp: luminaUriToHttp,
    buildTomoniUri: buildTomoniUri,
    parseTomoniUri: parseTomoniUri,
    buildLuminaSource: buildLuminaSource,
    buildVocabFromLumina: buildVocabFromLumina,
    buildTomoniImportUrl: buildTomoniImportUrl,
    parseTomoniImportHash: parseTomoniImportHash,
    buildTomoniDeleteUrl: buildTomoniDeleteUrl,
    parseTomoniDeleteHash: parseTomoniDeleteHash,
  };
});
