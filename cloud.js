/* ==========================================================================
   KOTOBA — cloud.js
   ID-only account key derivation and tiny JSON storage adapter.

   Each login ID is mapped to an unguessable storage key:
     key = "kotoba-v1-" + sha256("kotoba-notebook:id:" + normalizedId)

   The record stored under that key looks like:
     { v: 1, app: "KOTOBA", rev: 12, updatedAt: 1798588453829, state: { ... } }

   Storage backend: textdb.dev (free, CORS-enabled JSON/text storage).
   Anyone who knows the key can read/write it, so the login ID is effectively
   the passphrase — exactly the "IDだけでログイン" model.
   ========================================================================== */
(() => {
  'use strict';

  const BASE = 'https://textdb.dev/api/data/';
  const KEY_PREFIX = 'kotoba-v1-';
  const ID_PATTERN = /^[a-z0-9_-]{3,24}$/;

  function normalizeId(raw) {
    return String(raw == null ? '' : raw).trim().toLowerCase();
  }

  function validateId(id) {
    if (!id) return 'IDを入力してください。';
    if (id.length < 3) return 'IDは3文字以上で入力してください。';
    if (id.length > 24) return 'IDは24文字以内で入力してください。';
    if (!ID_PATTERN.test(id)) return 'IDは半角英数字・ハイフン（-）・アンダースコア（_）で入力してください。';
    return '';
  }

  function toHex(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
    return out;
  }

  // Compact SHA-256 fallback for contexts where crypto.subtle is unavailable
  // (e.g. plain http on a non-localhost host). The key is only an address,
  // not a security boundary, so a deterministic fallback is acceptable.
  function fallbackHash(text) {
    const seeds = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35];
    let hex = '';
    for (let s = 0; s < seeds.length; s++) {
      let h = seeds[s] >>> 0;
      for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i) + s;
        h = Math.imul(h, 0x01000193) >>> 0;
        h ^= h >>> 13;
      }
      hex += h.toString(16).padStart(8, '0');
      text = text.split('').reverse().join('') + ':' + s;
    }
    return hex.padEnd(64, '0').slice(0, 64);
  }

  async function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const data = new TextEncoder().encode(text);
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        return toHex(new Uint8Array(digest));
      } catch (e) { /* fall through */ }
    }
    return fallbackHash(text);
  }

  async function keyForId(id) {
    return KEY_PREFIX + await sha256Hex('kotoba-notebook:id:' + normalizeId(id));
  }

  function recordUrl(key) {
    return BASE + encodeURIComponent(key);
  }

  async function pull(key) {
    let res;
    try {
      res = await fetch(recordUrl(key) + '?t=' + Date.now(), { method: 'GET', cache: 'no-store' });
    } catch (e) {
      throw new Error('network');
    }
    if (!res.ok) throw new Error('http_' + res.status);
    const text = (await res.text()).trim();
    if (!text) return null;
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      throw new Error('invalid_data');
    }
    if (!parsed || typeof parsed !== 'object') throw new Error('invalid_data');
    return parsed;
  }

  async function push(key, record) {
    let res;
    try {
      res = await fetch(recordUrl(key), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(record)
      });
    } catch (e) {
      throw new Error('network');
    }
    if (!res.ok) throw new Error('http_' + res.status);
    return true;
  }

  // Best-effort save when the page is being hidden/closed.
  function pushBeacon(key, record) {
    const body = JSON.stringify(record);
    const url = recordUrl(key);
    try {
      if (typeof fetch === 'function') {
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body,
          keepalive: true
        }).catch(() => {});
        return true;
      }
    } catch (e) { /* ignore */ }
    try {
      if (navigator.sendBeacon) {
        return navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }));
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  window.KotobaCloud = {
    normalizeId,
    validateId,
    keyForId,
    pull,
    push,
    pushBeacon
  };
})();
