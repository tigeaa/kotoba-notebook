(() => {
  'use strict';

  /* ========================================================================
     Constants
     ======================================================================== */
  const STORAGE_KEY = 'kotoba.state.v1';
  const SESSION_KEY = 'kotoba.session.v1';
  const SYNC_KEY = 'kotoba.sync.v1';
  const SYNC_LABELS = {
    off: '',
    idle: 'クラウド同期',
    synced: '同期済み',
    pending: '同期待ち…',
    syncing: '同期中…',
    error: '同期エラー',
    offline: 'オフライン'
  };
  const THEMES = [
    { id: 'tangerine', name: 'タンジェリン' },
    { id: 'ocean', name: 'オーシャン' },
    { id: 'matcha', name: 'マッチャ' },
    { id: 'sakura', name: 'サクラ' },
    { id: 'grape', name: 'グレープ' },
    { id: 'lemon', name: 'レモン' }
  ];
  const THEME_IDS = THEMES.map(t => t.id);
  const CATEGORIES = ['英単語', '英会話', '旅行', 'ビジネス', '資格試験', 'その他'];
  const POS_OPTIONS = ['名詞', '動詞', '形容詞', '副詞', '熟語', 'フレーズ', 'その他'];
  const MODE_META = {
    quiz: { label: '4択', icon: 'grid', desc: '選択肢から選ぶ' },
    card: { label: 'カード', icon: 'cards', desc: 'めくって確認' },
    typing: { label: 'タイピング', icon: 'keyboard', desc: '入力して定着' }
  };
  const SCOPE_META = {
    all: { label: 'すべて', desc: '収録されているすべての単語から出題します。' },
    weak: { label: '苦手だけ', desc: '正答率が低い単語や、直近で間違えた単語だけを出題します。' },
    wrong: { label: '間違えた単語だけ', desc: '直近の学習で間違えた単語だけを出題します。' }
  };
  const CONFETTI_COLORS = ['#F5820B', '#FFB35E', '#4E8DF5', '#63BE3B', '#F26D9C', '#8B6BE8', '#F5B300'];

  /* ========================================================================
     Icons
     ======================================================================== */
  const ICONS = {
    book: '<path d="M2 4.5h6.5A3.5 3.5 0 0 1 12 8v11.5a3 3 0 0 0-3-3H2z"/><path d="M22 4.5h-6.5A3.5 3.5 0 0 0 12 8v11.5a3 3 0 0 1 3-3h7z"/>',
    chart: '<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.3-4.3"/>',
    star: '<path d="m12 2.6 2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.44 6.2 20.5l1.1-6.47L2.6 9.45l6.5-.95L12 2.6Z"/>',
    'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    play: '<path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.5-7.2a.8.8 0 0 0 0-1.4L8.2 4.1A.8.8 0 0 0 7 4.8Z" fill="currentColor" stroke="none"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    thumb: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.1 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5.76.76 1.23 1.52 1.41 2.5"/>',
    rotate: '<path d="M3 4v6h6"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L3 10"/>',
    cards: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    keyboard: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M10 13h4M8 16h8"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    cloud: '<path d="M17.5 19H7a5 5 0 0 1-.9-9.92A6 6 0 0 1 17.7 10.1 4.5 4.5 0 0 1 17.5 19Z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'
  };

  function icon(name, size = 20, cls = '') {
    return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  }

  const MASCOT_SVG = `<svg class="book-mascot" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
    <ellipse cx="64" cy="60" rx="46" ry="36" fill="var(--mascot)"/>
    <path d="M64 27c0-11 8-19 19-19-1 10-7 18-19 19Z" fill="#6FBF5E"/>
    <path d="M40 51c4-4 10-4 14 0" stroke="#3B2A1B" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M75 51c4-4 10-4 14 0" stroke="#3B2A1B" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="33" cy="64" r="8" fill="#FF8E8E" opacity=".7"/>
    <circle cx="95" cy="64" r="8" fill="#FF8E8E" opacity=".7"/>
    <path d="M58 63c3 4 8 4 11 0" stroke="#3B2A1B" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </svg>`;

  /* ========================================================================
     Utilities
     ======================================================================== */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function uid(prefix = 'id') {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return `${prefix}-${window.crypto.randomUUID()}`;
      }
    } catch (e) { /* ignore */ }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function normSearch(value) {
    return String(value ?? '').normalize('NFKC').toLowerCase();
  }

  function normalizeAnswer(value) {
    return String(value ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function dateKey(date) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function formatClock(date) {
    const d = new Date(date);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function formatSessionDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const now = new Date();
    const today = dateKey(now);
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const key = dateKey(d);
    if (key === today) return `今日 ${formatClock(d)}`;
    if (key === dateKey(yesterday)) return `昨日 ${formatClock(d)}`;
    return `${d.getMonth() + 1}/${d.getDate()} ${formatClock(d)}`;
  }

  /* ========================================================================
     Seed data
     ======================================================================== */
  function makeStats() {
    return { seen: 0, correct: 0, streak: 0, lastResult: null, lastAt: null };
  }

  function makeWord(term, meaning, pos) {
    return { id: uid('w'), term, meaning, pos: pos || '', stats: makeStats(), createdAt: Date.now() };
  }

  function makeSeedWord(id, term, meaning, pos) {
    return { id, term, meaning, pos: pos || '', stats: makeStats(), createdAt: Date.now() };
  }

  function seedGroups() {
    return [
      {
        id: 'seed-everyday',
        title: '毎日使う英単語',
        description: '日常会話でよく使う、基本の英単語をぎゅっと集めました。',
        category: '英会話',
        theme: 'tangerine',
        favorite: true,
        createdAt: Date.now() - 3000,
        words: [
          makeSeedWord('seed-w-hobby', 'hobby', '趣味', '名詞'),
          makeSeedWord('seed-w-decide', 'decide', '決める', '動詞'),
          makeSeedWord('seed-w-borrow', 'borrow', '借りる', '動詞'),
          makeSeedWord('seed-w-ordinary', 'ordinary', '普通の', '形容詞'),
          makeSeedWord('seed-w-improve', 'improve', '改善する', '動詞'),
          makeSeedWord('seed-w-neighbor', 'neighbor', '隣人', '名詞'),
          makeSeedWord('seed-w-curious', 'curious', '好奇心旺盛な', '形容詞'),
          makeSeedWord('seed-w-suggest', 'suggest', '提案する', '動詞'),
          makeSeedWord('seed-w-reliable', 'reliable', '信頼できる', '形容詞'),
          makeSeedWord('seed-w-schedule', 'schedule', '予定', '名詞'),
          makeSeedWord('seed-w-prepare', 'prepare', '準備する', '動詞'),
          makeSeedWord('seed-w-gradually', 'gradually', '少しずつ', '副詞')
        ]
      },
      {
        id: 'seed-toeic',
        title: 'TOEIC 頻出ワード',
        description: 'ビジネスシーンで出会う頻出単語。スキマ時間にサクッと確認。',
        category: 'ビジネス',
        theme: 'ocean',
        favorite: false,
        createdAt: Date.now() - 2000,
        words: [
          makeSeedWord('seed-w-negotiate', 'negotiate', '交渉する', '動詞'),
          makeSeedWord('seed-w-revenue', 'revenue', '収益', '名詞'),
          makeSeedWord('seed-w-deadline', 'deadline', '締め切り', '名詞'),
          makeSeedWord('seed-w-confirm', 'confirm', '確認する', '動詞'),
          makeSeedWord('seed-w-shipment', 'shipment', '発送', '名詞'),
          makeSeedWord('seed-w-efficient', 'efficient', '効率的な', '形容詞'),
          makeSeedWord('seed-w-contract', 'contract', '契約', '名詞'),
          makeSeedWord('seed-w-available', 'available', '利用できる', '形容詞'),
          makeSeedWord('seed-w-inventory', 'inventory', '在庫', '名詞'),
          makeSeedWord('seed-w-propose', 'propose', '提案する', '動詞')
        ]
      },
      {
        id: 'seed-travel',
        title: '旅先で使えるひとこと',
        description: '空港・ホテル・カフェでそのまま使えるフレーズ集。',
        category: '旅行',
        theme: 'matcha',
        favorite: true,
        createdAt: Date.now() - 1000,
        words: [
          makeSeedWord('seed-w-passport', 'passport', '旅券', '名詞'),
          makeSeedWord('seed-w-reservation', 'reservation', '予約', '名詞'),
          makeSeedWord('seed-w-luggage', 'luggage', '手荷物', '名詞'),
          makeSeedWord('seed-w-aisle-seat', 'aisle seat', '通路側の席', '名詞'),
          makeSeedWord('seed-w-check-in', 'check in', 'チェックインする', '動詞'),
          makeSeedWord('seed-w-recommend', 'recommend', 'おすすめする', '動詞'),
          makeSeedWord('seed-w-receipt', 'receipt', 'レシート', '名詞'),
          makeSeedWord('seed-w-destination', 'destination', '目的地', '名詞')
        ]
      }
    ];
  }

  function createInitialState() {
    return { groups: seedGroups(), lastGroupId: null, sessions: [] };
  }

  /* ========================================================================
     State normalization & persistence
     ======================================================================== */
  function normalizeWordStats(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const seen = Math.max(0, Math.floor(Number(src.seen) || 0));
    const correct = Math.min(seen, Math.max(0, Math.floor(Number(src.correct) || 0)));
    const wrong = seen - correct;
    let lastResult = src.lastResult === 'correct' || src.lastResult === 'wrong' ? src.lastResult : null;
    if (!lastResult && seen > 0) {
      // 旧データには直近の結果がないため、全問不正解・全問正解の場合だけ補完する
      if (correct === 0) lastResult = 'wrong';
      else if (wrong === 0) lastResult = 'correct';
    }
    let streak;
    if (src.streak !== undefined && src.streak !== null && Number.isFinite(Number(src.streak))) {
      streak = Math.max(0, Math.floor(Number(src.streak)));
    } else if (lastResult === 'correct') {
      streak = wrong === 0 ? correct : 1;
    } else {
      streak = 0;
    }
    if (streak > correct) streak = correct;
    const lastAt = Number.isFinite(Number(src.lastAt)) && Number(src.lastAt) > 0 ? Number(src.lastAt) : null;
    return { seen, correct, streak, lastResult, lastAt };
  }

  function wordStats(word) {
    return normalizeWordStats(word && word.stats);
  }

  // 直近の解答が不正解だった単語（「出来なかった単語」）
  function isWrongWord(word) {
    const st = wordStats(word);
    return st.seen > 0 && st.lastResult === 'wrong';
  }

  // 苦手な単語: 直近で間違えた、または正答率が60%未満の単語
  function isWeakWord(word) {
    const st = wordStats(word);
    if (st.seen === 0) return false;
    return st.lastResult === 'wrong' || (st.correct / st.seen) < 0.6;
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.groups)) return null;

    const groups = raw.groups.map(g => {
      if (!g || typeof g !== 'object') return null;
      const title = String(g.title ?? '').trim().slice(0, 30) || '無題の単語帳';
      const words = Array.isArray(g.words) ? g.words.map(w => {
        if (!w || typeof w !== 'object') return null;
        const term = String(w.term ?? '').trim().slice(0, 80);
        const meaning = String(w.meaning ?? '').trim().slice(0, 160);
        if (!term || !meaning) return null;
        return {
          id: typeof w.id === 'string' && w.id ? w.id : uid('w'),
          term,
          meaning,
          pos: typeof w.pos === 'string' ? w.pos.slice(0, 20) : '',
          stats: normalizeWordStats(w.stats),
          createdAt: Number(w.createdAt) || Date.now()
        };
      }).filter(Boolean) : [];
      return {
        id: typeof g.id === 'string' && g.id ? g.id : uid('g'),
        title,
        description: String(g.description ?? '').trim().slice(0, 80),
        category: String(g.category ?? 'その他').trim().slice(0, 20) || 'その他',
        theme: THEME_IDS.includes(g.theme) ? g.theme : 'tangerine',
        favorite: !!g.favorite,
        words,
        createdAt: Number(g.createdAt) || Date.now()
      };
    }).filter(Boolean);

    const usedGroupIds = new Set();
    const usedWordIds = new Set();
    groups.forEach(g => {
      if (usedGroupIds.has(g.id)) g.id = uid('g');
      usedGroupIds.add(g.id);
      g.words.forEach(w => {
        if (usedWordIds.has(w.id)) w.id = uid('w');
        usedWordIds.add(w.id);
      });
    });

    const sessions = Array.isArray(raw.sessions) ? raw.sessions.map(s => {
      if (!s || typeof s !== 'object') return null;
      const total = Math.max(0, Math.floor(Number(s.total) || 0));
      if (!total) return null;
      const correct = Math.min(total, Math.max(0, Math.floor(Number(s.correct) || 0)));
      const date = new Date(s.date);
      return {
        id: typeof s.id === 'string' && s.id ? s.id : uid('s'),
        groupId: typeof s.groupId === 'string' ? s.groupId : '',
        groupTitle: String(s.groupTitle ?? '単語帳').slice(0, 60),
        mode: MODE_META[s.mode] ? s.mode : 'quiz',
        scope: s.scope === 'weak' || s.scope === 'wrong' ? s.scope : 'all',
        correct,
        total,
        score: Math.round((correct / total) * 100),
        date: Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
      };
    }).filter(Boolean).slice(0, 100) : [];

    const lastGroupId = typeof raw.lastGroupId === 'string' && groups.some(g => g.id === raw.lastGroupId)
      ? raw.lastGroupId
      : null;

    return { groups, lastGroupId, sessions };
  }

  let storageWarned = false;

  function readLocalStateRaw() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return normalizeState(JSON.parse(raw));
    } catch (e) {
      return null;
    }
  }

  function loadState() {
    return readLocalStateRaw() || createInitialState();
  }

  function writeLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      if (!storageWarned) {
        storageWarned = true;
        toast('ブラウザにデータを保存できませんでした', 'error');
      }
      return false;
    }
  }

  function saveState() {
    writeLocalState();
    if (session) schedulePush();
  }

  /* ========================================================================
     Account (ID login) & cloud sync
     ======================================================================== */
  const cloud = window.KotobaCloud;

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (s && typeof s.id === 'string' && s.id && typeof s.key === 'string' && s.key) {
        return { id: s.id, key: s.key };
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  let session = loadSession();
  let booted = false;
  let bootFailed = false;
  let initialSyncing = false;
  let bootLocalTouched = false;
  const sync = {
    status: session ? 'idle' : 'off',
    rev: 0,
    updatedAt: 0,
    lastSyncedAt: 0,
    dirty: false,
    changeSeq: 0,
    pushing: false,
    timer: null,
    retryTimer: null,
    errorToastShown: false,
    authBusy: false
  };

  function saveSession() {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* ignore */ }
  }

  function saveSyncMeta() {
    try {
      if (!session) { localStorage.removeItem(SYNC_KEY); return; }
      localStorage.setItem(SYNC_KEY, JSON.stringify({
        key: session.key,
        rev: sync.rev,
        updatedAt: sync.updatedAt,
        lastSyncedAt: sync.lastSyncedAt,
        dirty: sync.dirty
      }));
    } catch (e) { /* ignore */ }
  }

  function loadSyncMeta() {
    if (!session) return;
    try {
      const raw = localStorage.getItem(SYNC_KEY);
      if (!raw) return;
      const m = JSON.parse(raw);
      if (m && m.key === session.key) {
        sync.rev = Math.max(0, Math.floor(Number(m.rev) || 0));
        sync.updatedAt = Math.max(0, Number(m.updatedAt) || 0);
        sync.lastSyncedAt = Math.max(0, Number(m.lastSyncedAt) || 0);
        sync.dirty = !!m.dirty;
      }
    } catch (e) { /* ignore */ }
  }

  function syncDetailText() {
    if (sync.status === 'error') return 'クラウドと同期できませんでした。通信環境を確認して、もう一度お試しください。変更はこの端末に保存されています。';
    if (sync.status === 'offline') return 'オフラインのため、変更はこの端末に保存されています。オンラインになると自動で同期します。';
    return '';
  }

  function updateSyncUI() {
    const label = SYNC_LABELS[sync.status] || '';
    $$('[data-sync-pill]').forEach(el => {
      el.className = `sync-pill is-${sync.status}`;
      el.innerHTML = `<span class="sync-dot" aria-hidden="true"></span><span>${esc(label)}</span>`;
      if (el.tagName === 'BUTTON') el.setAttribute('aria-label', `クラウド同期：${label}。マイページで詳細を確認`);
    });
    $$('[data-sync-time]').forEach(el => {
      el.textContent = sync.lastSyncedAt
        ? `最終同期 ${formatSessionDate(new Date(sync.lastSyncedAt).toISOString())}`
        : (session ? 'まだ同期していません' : '');
    });
    $$('[data-sync-detail]').forEach(el => {
      const text = syncDetailText();
      el.textContent = text;
      el.hidden = !text;
    });
  }

  function setSyncStatus(status) {
    sync.status = status;
    updateSyncUI();
    if (status === 'error') {
      if (session && !sync.errorToastShown) {
        sync.errorToastShown = true;
        toast('クラウドと同期できませんでした。通信環境を確認してください', 'error');
      }
    } else if (status === 'synced') {
      sync.errorToastShown = false;
    }
  }

  function schedulePush() {
    if (!session) return;
    sync.dirty = true;
    sync.changeSeq += 1;
    saveSyncMeta();
    if (sync.status !== 'syncing') setSyncStatus('pending');
    clearTimeout(sync.timer);
    sync.timer = setTimeout(() => {
      sync.timer = null;
      pushNow().catch(() => {});
    }, 650);
  }

  function scheduleRetry(ms) {
    clearTimeout(sync.retryTimer);
    sync.retryTimer = setTimeout(() => {
      if (!session) return;
      if (sync.dirty) pushNow().catch(() => {});
      else pullNow().catch(() => {});
    }, ms);
  }

  async function pushNow() {
    if (!session) return false;
    if (sync.pushing) return false;
    clearTimeout(sync.timer);
    sync.timer = null;
    if (!navigator.onLine) {
      setSyncStatus('offline');
      scheduleRetry(6000);
      return false;
    }
    sync.pushing = true;
    const seq = sync.changeSeq;
    setSyncStatus('syncing');
    const record = { v: 1, app: 'KOTOBA', rev: sync.rev + 1, updatedAt: Date.now(), state };
    try {
      await cloud.push(session.key, record);
      sync.rev = record.rev;
      sync.updatedAt = record.updatedAt;
      sync.lastSyncedAt = Date.now();
      sync.pushing = false;
      if (sync.changeSeq === seq) {
        sync.dirty = false;
        saveSyncMeta();
        setSyncStatus('synced');
      } else {
        sync.dirty = true;
        saveSyncMeta();
        schedulePush();
      }
      return true;
    } catch (err) {
      sync.pushing = false;
      sync.dirty = true;
      saveSyncMeta();
      setSyncStatus('error');
      scheduleRetry(8000);
      return false;
    }
  }

  async function pullNow(opts = {}) {
    if (!session) return { ok: false };
    if (sync.pushing) return { ok: false, skipped: true };
    if (sync.dirty || sync.timer) {
      const ok = await pushNow();
      if (!ok || !opts.force) return { ok, pushed: true };
    }
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return { ok: false };
    }
    if (!opts.force && (ui.study || ui.modal)) return { ok: false, skipped: true };
    const showBusy = !!opts.force || !!opts.manual;
    if (showBusy) setSyncStatus('syncing');
    try {
      const remote = await cloud.pull(session.key);
      if (remote && remote.state && Number(remote.updatedAt) > sync.updatedAt) {
        const normalized = normalizeState(remote.state);
        if (normalized) {
          state = normalized;
          writeLocalState();
          sync.rev = Math.max(0, Math.floor(Number(remote.rev) || 0));
          sync.updatedAt = Math.max(0, Number(remote.updatedAt) || 0);
          sync.lastSyncedAt = Date.now();
          sync.dirty = false;
          sync.errorToastShown = false;
          saveSyncMeta();
          sync.status = 'synced';
          updateSyncUI();
          refreshCurrentView();
          return { ok: true, adopted: true };
        }
      }
      if (!remote && !opts.noCreate) {
        const ok = await pushNow();
        return { ok, adopted: false };
      }
      sync.lastSyncedAt = Date.now();
      sync.errorToastShown = false;
      saveSyncMeta();
      setSyncStatus('synced');
      return { ok: true, adopted: false };
    } catch (err) {
      setSyncStatus('error');
      scheduleRetry(8000);
      return { ok: false };
    }
  }

  function flushOnLeave() {
    if (!session || !sync.dirty || sync.pushing) return;
    try {
      cloud.pushBeacon(session.key, { v: 1, app: 'KOTOBA', rev: sync.rev + 1, updatedAt: Date.now(), state });
    } catch (e) { /* ignore */ }
  }

  function refreshCurrentView() {
    if (!session || !booted) return;
    const r = ui.route;
    if (!r || r.name === '__init__' || r.name === 'study') return;
    if (r.name === 'group') {
      if (getGroup(r.id)) renderGroup(r.id);
      else renderRoute();
      return;
    }
    if (r.name === 'stats') { renderStats(); return; }
    if (r.name === 'profile') { renderProfile(); return; }
    renderHome();
  }

  /* ---------- Login screen ---------- */
  function setAuthMode(on) {
    document.body.classList.toggle('auth-mode', on);
  }

  function renderLogin() {
    document.title = 'ログイン | KOTOBA';
    setAuthMode(true);
    document.body.classList.remove('study-mode');
    fabEl.classList.add('is-hidden');
    $$('[data-nav]').forEach(a => {
      a.classList.remove('is-active');
      a.removeAttribute('aria-current');
    });

    const guest = readLocalStateRaw();
    const guestGroups = guest ? guest.groups.length : 0;
    const guestWords = guest ? guest.groups.reduce((n, g) => n + g.words.length, 0) : 0;
    const migrateNote = guest ? `<p class="login-migrate">${icon('info', 15)}<span>${guestGroups > 0
      ? `この端末の単語帳（${guestGroups}冊・${guestWords}語）は、はじめてログインするIDに引き継がれます。`
      : 'この端末のデータは、はじめてログインするIDに引き継がれます。'}</span></p>` : '';

    appEl.innerHTML = `<section class="view login-view" aria-labelledby="login-title">
      <div class="login-shell">
        <div class="login-visual" aria-hidden="true">
          <div class="login-books">
            <div class="book theme-ocean lb1"><span class="book-title">English</span>${MASCOT_SVG}</div>
            <div class="book theme-tangerine lb2"><span class="book-title">My Words</span>${MASCOT_SVG}</div>
            <div class="book theme-sakura lb3"><span class="book-title">Travel</span>${MASCOT_SVG}</div>
          </div>
          <div class="login-visual-copy">
            <p class="eyebrow">KOTOBA — ことばの手帖</p>
            <p class="login-quote">覚えたい言葉を、<br>自分だけの一冊に。</p>
            <p class="login-quote-sub">IDひとつで、どの端末からでも同じ単語帳を。</p>
          </div>
        </div>

        <div class="login-card">
          <div class="login-brand">
            <span class="brand-mark">K</span>
            <span class="brand-text"><strong>KOTOBA</strong><small>単語帳</small></span>
          </div>
          <p class="eyebrow">WELCOME</p>
          <h1 id="login-title">IDでログイン</h1>
          <p class="login-lead">IDを設定するだけで、どの端末からでも同じ単語帳を使えます。パスワードは不要です。</p>

          <form id="login-form" novalidate>
            <div class="field login-field" id="login-id-field">
              <label for="login-id">ログインID <small>3〜24文字</small></label>
              <div class="login-input-wrap">
                <span class="login-input-ico" aria-hidden="true">${icon('user', 18)}</span>
                <input class="input" id="login-id" name="login-id" type="text" inputmode="latin" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="24" placeholder="例：kotoba-hanako" aria-describedby="login-id-hint login-id-error" enterkeyhint="go">
              </div>
              <p class="login-hint" id="login-id-hint">半角英数字・ハイフン・アンダースコア。大文字・小文字は区別しません。</p>
              <p class="field-error" id="login-id-error" role="alert"></p>
            </div>
            <p class="login-form-error" id="login-error" role="alert" hidden></p>
            <button type="submit" class="btn btn-primary btn-lg btn-block login-submit" id="login-submit">ログインする</button>
          </form>

          <ul class="login-notes">
            <li>${icon('check', 15)}<span>はじめてのIDは、そのまま新規登録になります。</span></li>
            <li>${icon('check', 15)}<span>すでに使っているIDなら、保存されている単語帳がそのまま読み込まれます。</span></li>
            <li>${icon('info', 15)}<span>IDは合言葉です。他人に教えると単語帳を見られてしまうので、推測されにくいIDにしてください。</span></li>
          </ul>
          ${migrateNote}
        </div>
      </div>
    </section>`;

    const input = document.getElementById('login-id');
    if (input) window.requestAnimationFrame(() => input.focus({ preventScroll: true }));
  }

  function setLoginBusy(busy) {
    sync.authBusy = busy;
    const form = document.getElementById('login-form');
    if (!form) return;
    const btn = form.querySelector('#login-submit');
    const input = form.querySelector('#login-id');
    if (btn) {
      btn.disabled = busy;
      btn.classList.toggle('is-loading', busy);
      btn.textContent = busy ? '確認中…' : 'ログインする';
    }
    if (input) input.disabled = busy;
  }

  function showLoginFormError(message) {
    const el = document.getElementById('login-error');
    if (!el) return;
    el.textContent = message;
    el.hidden = !message;
  }

  function confirmAsync(opts) {
    return new Promise(resolve => {
      let settled = false;
      const done = value => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      openConfirm({
        ...opts,
        onConfirm: () => done(true),
        onCancel: () => done(false)
      });
    });
  }

  async function submitLogin(form) {
    if (sync.authBusy) return;
    const input = form.querySelector('#login-id');
    const id = cloud.normalizeId(input ? input.value : '');
    const invalid = cloud.validateId(id);
    if (invalid) {
      setFieldError('login-id-field', 'login-id-error', invalid);
      if (input) input.focus();
      return;
    }
    if (input) clearFieldError(input);
    showLoginFormError('');
    setLoginBusy(true);

    let key;
    let remote;
    try {
      key = await cloud.keyForId(id);
      remote = await cloud.pull(key);
    } catch (e) {
      setLoginBusy(false);
      showLoginFormError('ログインできませんでした。通信環境を確認して、もう一度お試しください。');
      return;
    }

    const guest = readLocalStateRaw();
    let remoteState = null;
    if (remote && remote.state) {
      remoteState = normalizeState(remote.state);
      if (!remoteState) {
        setLoginBusy(false);
        showLoginFormError('このIDのデータを読み込めませんでした。IDを確認して、もう一度お試しください。');
        return;
      }
    }

    if (remoteState && guest) {
      setLoginBusy(false);
      const proceed = await confirmAsync({
        title: 'この端末のデータを置き換えますか？',
        message: `ID「${id}」にはすでに単語帳があります。ログインすると、この端末にある単語帳（${guest.groups.length}冊）はIDのデータに置き換わります。`,
        confirmLabel: 'ログインして置き換える',
        cancelLabel: 'キャンセル',
        danger: false,
        iconName: 'cloud'
      });
      if (!proceed) return;
      setLoginBusy(true);
    }

    await finishLogin(id, key, remoteState, remote, guest);
  }

  async function finishLogin(id, key, remoteState, remoteRecord, guest) {
    const isNew = !remoteState;
    let migrated = false;
    let nextState;
    if (isNew) {
      if (guest) {
        nextState = guest;
        migrated = guest.groups.length > 0;
      } else {
        nextState = createInitialState();
      }
    } else {
      nextState = remoteState;
    }

    session = { id, key };
    saveSession();
    state = nextState;
    writeLocalState();
    ui.study = null;
    ui.homeQuery = '';
    ui.wordQuery = '';
    sync.rev = isNew ? 0 : Math.max(0, Math.floor(Number(remoteRecord.rev) || 0));
    sync.updatedAt = isNew ? 0 : Math.max(0, Number(remoteRecord.updatedAt) || 0);
    sync.lastSyncedAt = isNew ? 0 : Date.now();
    sync.dirty = false;
    sync.changeSeq = 0;
    sync.pushing = false;
    sync.errorToastShown = false;
    clearTimeout(sync.timer);
    clearTimeout(sync.retryTimer);
    sync.timer = null;
    sync.retryTimer = null;
    saveSyncMeta();

    booted = true;
    bootFailed = false;
    setAuthMode(false);
    setLoginBusy(false);

    if (isNew) {
      setSyncStatus('pending');
      await pushNow();
    } else {
      setSyncStatus('synced');
    }

    const last = getGroup(state.lastGroupId);
    const target = last ? `#/group/${encodeURIComponent(last.id)}` : '#/home';
    if (location.hash === target) renderRoute();
    else location.hash = target;

    if (isNew) {
      if (migrated) toast(`この端末の単語帳をID「${id}」に引き継ぎました`);
      else toast(`ID「${id}」でログインをはじめました`);
    } else {
      toast(`ID「${id}」でログインしました`);
    }
  }

  function requestLogout() {
    if (!session) return;
    const id = session.id;
    openConfirm({
      title: 'ログアウトしますか？',
      message: `ID「${id}」の単語帳はクラウドに保存されたままです。この端末からはログアウトします。`,
      confirmLabel: 'ログアウト',
      cancelLabel: 'キャンセル',
      iconName: 'logout',
      danger: false,
      onConfirm: async () => {
        if (sync.dirty) {
          try { await pushNow(); } catch (e) { /* ignore */ }
        }
        clearTimeout(sync.timer);
        clearTimeout(sync.retryTimer);
        sync.timer = null;
        sync.retryTimer = null;
        session = null;
        saveSession();
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(SYNC_KEY);
        } catch (e) { /* ignore */ }
        state = createInitialState();
        booted = false;
        bootFailed = false;
        ui.study = null;
        ui.homeQuery = '';
        ui.wordQuery = '';
        sync.rev = 0;
        sync.updatedAt = 0;
        sync.lastSyncedAt = 0;
        sync.dirty = false;
        sync.changeSeq = 0;
        sync.pushing = false;
        sync.status = 'off';
        sync.errorToastShown = false;
        history.replaceState(null, '', '#/home');
        renderRoute();
        toast('ログアウトしました');
      }
    });
  }

  async function copyLoginId() {
    if (!session) return;
    const id = session.id;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(id);
      } else {
        const ta = document.createElement('textarea');
        ta.value = id;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (!ok) throw new Error('copy failed');
      }
      toast('IDをコピーしました');
    } catch (e) {
      toast('コピーできませんでした。IDを長押しして選択してください', 'error');
    }
  }

  async function manualSync(btn) {
    if (!session) return;
    if (btn) {
      btn.disabled = true;
      btn.classList.add('is-loading');
    }
    sync.errorToastShown = true;
    let result;
    if (sync.dirty || sync.timer) result = { ok: await pushNow(), adopted: false };
    else result = await pullNow({ force: true, manual: true });
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('is-loading');
    }
    if (result && result.ok) {
      toast(result.adopted ? '最新のデータを読み込みました' : 'クラウドと同期しました');
    } else if (result && result.skipped) {
      toast('しばらくしてからもう一度お試しください', 'error');
    } else {
      toast('同期できませんでした。通信環境を確認してください', 'error');
    }
    updateSyncUI();
  }

  /* ---------- Boot without local cache (e.g. cleared site data) ---------- */
  async function bootFromCloud() {
    if (!session) return false;
    try {
      const remote = await cloud.pull(session.key);
      if (remote && remote.state) {
        const normalized = normalizeState(remote.state);
        if (!normalized) return false;
        state = normalized;
        writeLocalState();
        sync.rev = Math.max(0, Math.floor(Number(remote.rev) || 0));
        sync.updatedAt = Math.max(0, Number(remote.updatedAt) || 0);
        sync.lastSyncedAt = Date.now();
        sync.dirty = false;
        sync.errorToastShown = false;
        saveSyncMeta();
        return true;
      }
      state = createInitialState();
      writeLocalState();
      sync.rev = 0;
      sync.updatedAt = 0;
      sync.dirty = true;
      sync.changeSeq = 1;
      saveSyncMeta();
      return true;
    } catch (e) {
      return false;
    }
  }

  function renderBootView(kind) {
    setAuthMode(true);
    document.title = 'KOTOBA — 単語帳';
    fabEl.classList.add('is-hidden');
    if (kind === 'loading') {
      appEl.innerHTML = `<section class="view boot-view" aria-busy="true">
        <div class="boot-card">
          <span class="boot-spinner" aria-hidden="true"></span>
          <h1>単語帳を読み込んでいます</h1>
          <p>ID「${esc(session ? session.id : '')}」のデータをクラウドから取得しています。</p>
        </div>
      </section>`;
    } else {
      appEl.innerHTML = `<section class="view boot-view">
        <div class="boot-card">
          <div class="boot-ico" aria-hidden="true">${icon('cloud', 28)}</div>
          <h1>単語帳を読み込めませんでした</h1>
          <p>通信環境を確認して再試行してください。単語帳はIDに紐づけてクラウドに保存されているので、データはそのまま残っています。</p>
          <div class="boot-actions">
            <button type="button" class="btn btn-primary btn-lg" data-boot-retry>再試行</button>
            <button type="button" class="btn btn-outline btn-lg" data-logout>ログアウト</button>
          </div>
        </div>
      </section>`;
    }
  }

  async function retryBoot() {
    if (!session) return;
    renderBootView('loading');
    const ok = await bootFromCloud();
    if (!ok) {
      bootFailed = true;
      renderBootView('error');
      return;
    }
    booted = true;
    bootFailed = false;
    setAuthMode(false);
    routeInitialHash();
    renderRoute();
    if (sync.dirty) pushNow().catch(() => {});
    else pullNow({ force: true }).catch(() => {});
  }

  function routeInitialHash() {
    const hash = location.hash;
    if (!hash || hash === '#' || hash === '#/') {
      const last = getGroup(state.lastGroupId);
      const initial = last ? `#/group/${encodeURIComponent(last.id)}` : '#/home';
      history.replaceState(null, '', initial);
    }
  }

  /* ========================================================================
     App state
     ======================================================================== */
  let state = loadState();
  const ui = {
    route: { name: '__init__' },
    homeQuery: '',
    wordQuery: '',
    modal: null,
    modalAnimated: null,
    modalReturnFocus: null,
    study: null
  };

  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');
  const fabEl = document.getElementById('fab');

  /* ========================================================================
     Small view helpers
     ======================================================================== */
  function getGroup(id) {
    return state.groups.find(g => g.id === id) || null;
  }

  function getWord(group, id) {
    return group ? group.words.find(w => w.id === id) || null : null;
  }

  function groupStats(group) {
    const total = group.words.length;
    const studied = group.words.filter(w => (w.stats && w.stats.seen) > 0).length;
    const correct = group.words.filter(w => (w.stats && w.stats.correct) > 0).length;
    const weak = group.words.filter(isWeakWord).length;
    const wrong = group.words.filter(isWrongWord).length;
    const progress = total ? Math.round((studied / total) * 100) : 0;
    return { total, studied, correct, weak, wrong, progress };
  }

  function themeOf(group) {
    return THEME_IDS.includes(group.theme) ? group.theme : 'tangerine';
  }

  function bookCover(group) {
    const title = (group.title || '').trim() || 'My Words';
    return `<div class="book theme-${themeOf(group)}" aria-hidden="true">
      <span class="book-title">${esc(title)}</span>
      ${MASCOT_SVG}
    </div>`;
  }

  function countAnswersToday() {
    const key = dateKey(new Date());
    return state.sessions.reduce((sum, s) => sum + (dateKey(s.date) === key ? s.total : 0), 0);
  }

  function modeClass(mode) {
    return mode === 'card' ? 'is-card' : mode === 'typing' ? 'is-typing' : 'is-quiz';
  }

  /* ========================================================================
     Routing
     ======================================================================== */
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);
    const head = parts[0] || '';
    let id = null;
    if (parts[1]) {
      try { id = decodeURIComponent(parts[1]); } catch (e) { id = parts[1]; }
    }
    if (head === 'group' && id) return { name: 'group', id };
    if (head === 'study' && id) return { name: 'study', id };
    if (head === 'stats') return { name: 'stats' };
    if (head === 'profile') return { name: 'profile' };
    return { name: 'home' };
  }

  function navigate(hash) {
    if (location.hash === hash) {
      renderRoute();
    } else {
      location.hash = hash;
    }
  }

  function closeModalSilent() {
    ui.modal = null;
    ui.modalAnimated = null;
    ui.modalReturnFocus = null;
    modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  function renderRoute() {
    let route = parseRoute();

    if (!session) {
      ui.study = null;
      if (ui.modal) closeModalSilent();
      renderLogin();
      return;
    }
    if (!booted) {
      renderBootView(bootFailed ? 'error' : 'loading');
      return;
    }
    setAuthMode(false);

    if (route.name !== 'study' && ui.study) {
      if (ui.study.phase !== 'result') rollbackStudy(ui.study);
      ui.study = null;
    }
    if (route.name === 'study') {
      if (!ui.study || ui.study.groupId !== route.id) {
        const g = getGroup(route.id);
        history.replaceState(null, '', g ? `#/group/${encodeURIComponent(g.id)}` : '#/home');
        route = parseRoute();
        ui.study = null;
      }
    }

    if (ui.route.name !== route.name || ui.route.id !== route.id) {
      ui.homeQuery = '';
      ui.wordQuery = '';
    }
    ui.route = route;

    if (ui.modal) closeModalSilent();

    if (route.name === 'group') {
      const g = getGroup(route.id);
      if (!g) {
        renderNotFound();
        return;
      }
      if (state.lastGroupId !== g.id) {
        state.lastGroupId = g.id;
        if (initialSyncing) {
          bootLocalTouched = true;
          writeLocalState();
        } else {
          saveState();
        }
      }
    }

    document.body.classList.toggle('study-mode', route.name === 'study');
    fabEl.classList.toggle('is-hidden', route.name !== 'home');

    const navKey = (route.name === 'home' || route.name === 'group') ? 'home'
      : route.name === 'stats' ? 'stats'
      : route.name === 'profile' ? 'profile' : '';
    $$('[data-nav]').forEach(a => {
      const active = a.dataset.nav === navKey;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    switch (route.name) {
      case 'group':
        renderGroup(route.id);
        break;
      case 'study':
        renderStudy();
        break;
      case 'stats':
        renderStats();
        break;
      case 'profile':
        renderProfile();
        break;
      default:
        renderHome();
    }

    if (route.name !== 'study') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      appEl.focus({ preventScroll: true });
    }
  }

  function renderNotFound() {
    document.title = 'ページが見つかりません | KOTOBA';
    document.body.classList.remove('study-mode');
    fabEl.classList.add('is-hidden');
    appEl.innerHTML = `<section class="view">
      <div class="not-found">
        <p class="eyebrow">NOT FOUND</p>
        <h1>単語帳が見つかりませんでした</h1>
        <p>削除されたか、URLが変わった可能性があります。</p>
        <button type="button" class="btn btn-primary btn-lg" data-go-home>単語帳一覧に戻る</button>
      </div>
    </section>`;
  }

  /* ========================================================================
     Home
     ======================================================================== */
  function groupCardHtml(g) {
    const st = groupStats(g);
    const fav = !!g.favorite;
    const theme = themeOf(g);
    return `<article class="group-card theme-${theme}">
      <button type="button" class="group-open" data-open-group="${esc(g.id)}" aria-label="「${esc(g.title)}」をひらく">
        ${bookCover(g)}
        <div class="group-info">
          <div class="group-chip-row"><span class="group-chip">${esc(g.category || 'その他')}</span></div>
          <h3>${esc(g.title)}</h3>
          ${g.description ? `<p class="group-desc">${esc(g.description)}</p>` : ''}
          <div class="group-meta">
            <span>${st.total}語</span><span class="meta-sep"></span>
            <span>学習済み ${st.studied}語</span><span class="meta-sep"></span>
            <span>${st.progress}%</span>
          </div>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${st.progress}" aria-label="学習カバー率"><span style="width:${st.progress}%"></span></div>
        </div>
      </button>
      <button type="button" class="icon-btn star-btn ${fav ? 'is-fav' : ''}" data-fav="${esc(g.id)}" aria-pressed="${fav}" aria-label="${fav ? 'お気に入りから外す' : 'お気に入りに追加'}">${icon('star', 18)}</button>
    </article>`;
  }

  function homeResultsHtml() {
    const q = normSearch(ui.homeQuery.trim());
    const last = getGroup(state.lastGroupId);
    const all = state.groups;
    const filtered = q ? all.filter(g => {
      const hay = [g.title, g.description, g.category, ...g.words.flatMap(w => [w.term, w.meaning])].map(normSearch).join(' ');
      return hay.includes(q);
    }) : all;

    let html = '';

    if (last && !q) {
      const st = groupStats(last);
      html += `<button type="button" class="resume-card" data-open-group="${esc(last.id)}" aria-label="前回の続き：「${esc(last.title)}」をひらく">
        ${bookCover(last)}
        <span class="resume-body">
          <span class="resume-label">前回の続き</span>
          <h3>${esc(last.title)}</h3>
          <span class="resume-meta">${st.total ? `${st.total}語中 ${st.studied}語学習済み ・ カバー率 ${st.progress}%` : '単語を追加して学習をはじめましょう'}</span>
          <span class="progress" aria-hidden="true"><span style="width:${st.progress}%"></span></span>
        </span>
        <span class="resume-go" aria-hidden="true">${icon('arrow-right', 20)}</span>
      </button>`;
    }

    if (all.length === 0) {
      html += `<div class="empty-state">
        <div class="empty-illus" aria-hidden="true">
          <div class="book theme-ocean b1"><span class="book-title">English</span>${MASCOT_SVG}</div>
          <div class="book theme-sakura b2"><span class="book-title">Travel</span>${MASCOT_SVG}</div>
          <div class="book theme-tangerine b3"><span class="book-title">My Words</span>${MASCOT_SVG}</div>
          <span class="empty-plus">${icon('plus', 20)}</span>
        </div>
        <h3>最初の単語帳をつくってみましょう</h3>
        <p>ホーム画面の「＋」ボタンから、覚えたい単語のグループを作成できます。単語は手動でも、CSVファイルからでも追加できます。</p>
        <div class="empty-actions"><button type="button" class="btn btn-primary btn-lg" data-new-group>${icon('plus', 20)} 単語帳を作成する</button></div>
      </div>`;
    } else if (filtered.length === 0) {
      html += `<div class="empty-state">
        <div class="empty-illus" aria-hidden="true">
          <div class="book theme-lemon b3"><span class="book-title">Search</span>${MASCOT_SVG}</div>
        </div>
        <h3>「${esc(ui.homeQuery.trim())}」に一致する単語帳はありません</h3>
        <p>単語帳のタイトル・カテゴリ・収録単語の中から探せます。別のことばで検索してみてください。</p>
        <div class="empty-actions"><button type="button" class="btn btn-outline btn-lg" data-clear-search>検索をクリア</button></div>
      </div>`;
    } else {
      html += `<div class="section-head">
          <div>
            <h2>単語帳グループ <span class="count-pill">${q ? `${filtered.length} / ${all.length}` : all.length}</span></h2>
            <p class="section-sub">${q ? `「${esc(ui.homeQuery.trim())}」の検索結果` : '気になる一冊をひらいて、学習をはじめましょう。'}</p>
          </div>
        </div>
        <div class="group-grid">${filtered.map(groupCardHtml).join('')}</div>
        ${!q ? `<section class="home-guide" aria-label="単語帳の使い方">
          <div class="guide-intro">
            <p class="eyebrow">HOW TO USE</p>
            <h2>はじめての3ステップ</h2>
            <p>単語帳は、つくって・追加して・解く。シンプルな3ステップで覚えられます。</p>
            <div class="guide-csv">${icon('file', 15)} <span>CSVは <code>apple,りんご</code> のように1行ずつ</span></div>
          </div>
          <ol class="guide-steps">
            <li><span class="guide-num">1</span><div><strong>単語帳をつくる</strong><p>「＋」ボタンから、覚えたいテーマのグループを作成します。</p></div></li>
            <li><span class="guide-num">2</span><div><strong>単語を追加する</strong><p>手動で1語ずつ、またはCSVファイルからまとめて追加できます。</p></div></li>
            <li><span class="guide-num">3</span><div><strong>3つのモードで覚える</strong><p>4択・カード・タイピングで反復。進捗は学習データで確認できます。</p></div></li>
          </ol>
        </section>` : ''}`;
    }

    return html;
  }

  function renderHomeResults() {
    const wrap = document.getElementById('home-results');
    if (wrap) wrap.innerHTML = homeResultsHtml();
  }

  function renderHome() {
    document.title = 'KOTOBA — 単語帳';
    const today = countAnswersToday();
    appEl.innerHTML = `<section class="view home-view">
      <header class="home-head">
        <div>
          <p class="eyebrow">MY VOCABULARY</p>
          <h1>単語帳グループ</h1>
          <p class="lead">覚えたい言葉を、自分だけの一冊に。</p>
          <button type="button" class="sync-pill is-${sync.status}" data-sync-pill data-goto-profile><span class="sync-dot" aria-hidden="true"></span><span>${esc(SYNC_LABELS[sync.status] || '')}</span></button>
        </div>
        <div class="today-chip" aria-label="今日の学習">
          <span class="today-ico">${icon('calendar', 19)}</span>
          <div><span>今日の学習</span><strong>${today}<small>問</small></strong></div>
        </div>
      </header>

      <label class="search-box">
        ${icon('search', 20)}
        <input id="home-search" type="search" placeholder="単語帳を検索" value="${esc(ui.homeQuery)}" autocomplete="off" aria-label="単語帳を検索">
        ${ui.homeQuery ? `<button type="button" class="search-clear" data-clear-search aria-label="検索をクリア">${icon('x', 14)}</button>` : ''}
      </label>

      <div id="home-results">${homeResultsHtml()}</div>
    </section>`;
  }

  /* ========================================================================
     Group detail
     ======================================================================== */
  function masteryHtml(word) {
    const st = wordStats(word);
    if (st.seen === 0) return '';
    const acc = Math.round((st.correct / st.seen) * 100);
    if (isWeakWord(word)) return `<span class="word-mastery weak" title="苦手（正答率 ${acc}%）" aria-label="苦手">苦手</span>`;
    if (st.correct > 0) return `<span class="word-mastery correct" title="正解済み（正答率 ${acc}%）" aria-label="正解済み">${icon('check', 12)}</span>`;
    return `<span class="word-mastery seen" title="学習済み" aria-label="学習済み"><i></i></span>`;
  }

  function wordListHtml(group, st) {
    if (group.words.length === 0) {
      return `<div class="empty-words">
        <div class="empty-illus" aria-hidden="true">
          <div class="book theme-ocean b1"><span class="book-title">Word</span>${MASCOT_SVG}</div>
          <div class="book theme-tangerine b3"><span class="book-title">+ Add</span>${MASCOT_SVG}</div>
          <span class="empty-plus">${icon('plus', 20)}</span>
        </div>
        <h3>まだ単語が入っていません</h3>
        <p>手動で1語ずつ追加するか、CSVファイルからまとめて追加できます。CSVは「単語,意味」を1行ずつ書くだけ。</p>
        <div class="empty-actions">
          <button type="button" class="btn btn-primary btn-lg" data-add-words="manual" data-group-id="${esc(group.id)}">${icon('plus', 19)} 手動で追加</button>
          <button type="button" class="btn btn-soft btn-lg" data-add-words="csv" data-group-id="${esc(group.id)}">${icon('upload', 18)} CSVから追加</button>
        </div>
      </div>`;
    }

    const q = normSearch(ui.wordQuery.trim());
    const filtered = q ? group.words.filter(w => normSearch(w.term).includes(q) || normSearch(w.meaning).includes(q)) : group.words;

    if (filtered.length === 0) {
      return `<div class="no-match">「${esc(ui.wordQuery.trim())}」に一致する単語はありません。</div>`;
    }

    return `<div class="word-grid">${filtered.map(w => {
      const index = group.words.indexOf(w) + 1;
      return `<div class="word-item" data-word-id="${esc(w.id)}">
        <span class="word-index">${pad2(index)}</span>
        <div class="word-text">
          <div class="word-term">${esc(w.term)}${w.pos ? `<span class="pos-chip">${esc(w.pos)}</span>` : ''}</div>
          <div class="word-meaning">${esc(w.meaning)}</div>
        </div>
        ${masteryHtml(w)}
        <div class="word-actions">
          <button type="button" class="icon-btn" data-edit-word="${esc(w.id)}" data-group-id="${esc(group.id)}" aria-label="「${esc(w.term)}」を編集">${icon('edit', 16)}</button>
          <button type="button" class="icon-btn danger" data-delete-word="${esc(w.id)}" data-group-id="${esc(group.id)}" aria-label="「${esc(w.term)}」を削除">${icon('trash', 16)}</button>
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  function renderWordList() {
    const wrap = document.getElementById('word-list-wrap');
    const g = getGroup(ui.route.id);
    if (!wrap || !g) return;
    wrap.innerHTML = wordListHtml(g, groupStats(g));
  }

  function renderGroup(id) {
    const g = getGroup(id);
    if (!g) return renderNotFound();

    const st = groupStats(g);
    const theme = themeOf(g);
    const fav = !!g.favorite;
    document.title = `${g.title} | KOTOBA`;

    appEl.innerHTML = `<section class="view detail-view">
      <div class="detail-top">
        <div class="detail-top-left">
          <button type="button" class="icon-btn" data-go-home aria-label="単語帳一覧に戻る">${icon('arrow-left', 20)}</button>
          <span class="detail-crumb">単語帳グループ</span>
        </div>
        <div class="detail-top-actions">
          <button type="button" class="icon-btn ${fav ? 'is-fav' : ''}" data-fav="${esc(g.id)}" aria-pressed="${fav}" aria-label="${fav ? 'お気に入りから外す' : 'お気に入りに追加'}">${icon('star', 19)}</button>
          <button type="button" class="icon-btn" data-edit-group="${esc(g.id)}" aria-label="単語帳を編集">${icon('edit', 18)}</button>
          <button type="button" class="icon-btn danger" data-delete-group="${esc(g.id)}" aria-label="単語帳を削除">${icon('trash', 18)}</button>
        </div>
      </div>

      <div class="detail-hero theme-${theme}">
        ${bookCover(g)}
        <div class="hero-info">
          <span class="hero-chip">${esc(g.category || 'その他')}</span>
          <h1>${esc(g.title)}</h1>
          ${g.description ? `<p class="hero-desc">${esc(g.description)}</p>` : ''}
          <div class="hero-stats">
            <span><strong>${st.total}</strong>語</span>
            <span>学習済み <strong>${st.studied}</strong>語</span>
            ${st.weak > 0 ? `<span>苦手 <strong>${st.weak}</strong>語</span>` : ''}
            <span>学習カバー率 <strong>${st.progress}</strong>%</span>
          </div>
          <div class="progress on-color hero-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${st.progress}" aria-label="学習カバー率"><span style="width:${st.progress}%"></span></div>
        </div>
      </div>

      <div class="detail-actions">
        <button type="button" class="btn btn-primary btn-lg" data-open-setup="${esc(g.id)}" ${st.total === 0 ? 'disabled' : ''} title="${st.total === 0 ? '単語を追加すると学習をはじめられます' : ''}">${icon('play', 19)} 学習をはじめる</button>
        <button type="button" class="btn btn-soft" data-add-words="manual" data-group-id="${esc(g.id)}">${icon('plus', 18)} 単語を追加</button>
        <button type="button" class="btn btn-soft" data-add-words="csv" data-group-id="${esc(g.id)}">${icon('upload', 18)} CSVインポート</button>
      </div>

      <section class="words-section" id="words-section">
        <div class="section-head">
          <div>
            <h2>収録単語 <span class="count-pill">${st.total}</span></h2>
            <p class="section-sub">${st.total === 0 ? '手動またはCSVで単語を追加しましょう。' : st.correct > 0 ? `${st.correct}語を正解済み。${st.weak > 0 ? `苦手な${st.weak}語は「学習をはじめる」から集中復習できます。` : 'くり返して身につけましょう。'}` : '右のボタンから、いつでも編集・削除できます。'}</p>
          </div>
          ${st.total > 0 ? `<div class="word-tools"><label class="search-box">${icon('search', 17)}<input id="word-search" type="search" placeholder="単語を検索" value="${esc(ui.wordQuery)}" autocomplete="off" aria-label="収録単語を検索"></label></div>` : ''}
        </div>
        <div id="word-list-wrap">${wordListHtml(g, st)}</div>
      </section>
    </section>`;
  }

  /* ========================================================================
     Toast
     ======================================================================== */
  function toast(message, type = 'success') {
    if (!toastRoot) return;
    const el = document.createElement('div');
    el.className = `toast ${type === 'error' ? 'is-error' : ''}`;
    el.innerHTML = `<span class="toast-ico">${icon(type === 'error' ? 'x' : 'check', 14)}</span><span>${esc(message)}</span>`;
    while (toastRoot.children.length >= 2) toastRoot.firstElementChild.remove();
    toastRoot.appendChild(el);
    window.setTimeout(() => {
      el.classList.add('is-leaving');
      window.setTimeout(() => el.remove(), 240);
    }, 2700);
  }

  /* ========================================================================
     Modals — infrastructure
     ======================================================================== */
  function modalShell(inner, opts = {}) {
    return `<div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-sheet ${opts.narrow ? 'is-narrow' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        <div class="sheet-grip" aria-hidden="true"></div>
        ${inner}
      </div>
    </div>`;
  }

  function modalHtml(m) {
    switch (m.type) {
      case 'group': return groupModalHtml(m);
      case 'word': return wordModalHtml(m);
      case 'setup': return setupModalHtml(m);
      case 'confirm': return confirmModalHtml(m);
      default: return '';
    }
  }

  function setModal(m) {
    if (!ui.modal) {
      ui.modalReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (toastRoot) toastRoot.innerHTML = '';
    }
    ui.modal = m;
    renderModal();
  }

  function renderModal(focusSelector) {
    if (!ui.modal) {
      modalRoot.innerHTML = '';
      document.body.classList.remove('modal-open');
      ui.modalAnimated = null;
      return;
    }
    const shouldAnimate = ui.modalAnimated !== ui.modal;
    const keepScroll = !shouldAnimate && ui.modal.type === 'setup';
    const prevSheet = modalRoot.querySelector('.modal-sheet');
    const prevScroll = keepScroll && prevSheet ? prevSheet.scrollTop : 0;
    ui.modalAnimated = ui.modal;
    document.body.classList.add('modal-open');
    modalRoot.innerHTML = modalHtml(ui.modal);
    const backdrop = modalRoot.querySelector('.modal-backdrop');
    const sheet = modalRoot.querySelector('.modal-sheet');
    if (!shouldAnimate && backdrop) backdrop.classList.add('no-anim');
    if (!sheet) return;
    if (keepScroll) sheet.scrollTop = prevScroll;
    window.requestAnimationFrame(() => {
      let target = null;
      if (focusSelector) target = sheet.querySelector(focusSelector);
      if (!target) target = sheet.querySelector('[data-autofocus]');
      if (!target) target = sheet;
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    });
  }

  function closeModal(restoreFocus = true) {
    if (!ui.modal) return;
    const closing = ui.modal;
    const returnTo = ui.modalReturnFocus;
    closeModalSilent();
    if (restoreFocus && returnTo && document.contains(returnTo)) {
      try { returnTo.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    if (closing.type === 'confirm' && !closing.confirmed && typeof closing.onCancel === 'function') {
      closing.onCancel();
    }
  }

  /* ========================================================================
     Group create / edit modal
     ======================================================================== */
  function openGroupModal(editId = null) {
    if (editId) {
      const g = getGroup(editId);
      if (!g) return;
      setModal({
        type: 'group', editId, title: g.title, description: g.description,
        category: g.category || 'その他', theme: themeOf(g)
      });
    } else {
      setModal({
        type: 'group', editId: null, title: '', description: '',
        category: '英単語', theme: 'tangerine'
      });
    }
  }

  function groupModalHtml(m) {
    const editing = !!m.editId;
    const previewGroup = { title: m.title.trim() || (editing ? '単語帳' : '新しい単語帳'), theme: m.theme };
    return modalShell(`<form id="group-form" novalidate>
      <div class="modal-head">
        <div>
          <p class="eyebrow">${editing ? 'EDIT NOTEBOOK' : 'NEW NOTEBOOK'}</p>
          <h2 id="modal-title">${editing ? '単語帳を編集' : '新しい単語帳を作成'}</h2>
          <p class="modal-sub">${editing ? 'タイトルやカバーデザインを変更できます。' : 'タイトルとカバーを選んで、自分だけの一冊をつくりましょう。'}</p>
        </div>
        <button type="button" class="icon-btn modal-close" data-close-modal aria-label="閉じる">${icon('x', 19)}</button>
      </div>
      <div class="form-grid">
        <div class="field" id="group-title-field">
          <label for="group-title">タイトル <small>必須・30文字まで</small></label>
          <input class="input" id="group-title" type="text" maxlength="30" placeholder="例：毎日使う英単語" value="${esc(m.title)}" autocomplete="off" enterkeyhint="done">
          <p class="field-error" id="group-title-error">タイトルを入力してください。</p>
        </div>
        <div class="field">
          <label for="group-desc">説明文 <small>任意・80文字まで</small></label>
          <input class="input" id="group-desc" type="text" maxlength="80" placeholder="例：日常会話でよく使う基本の単語" value="${esc(m.description)}" autocomplete="off">
        </div>
        <div class="field">
          <label>カテゴリ</label>
          <div class="chip-row" id="category-row" role="group" aria-label="カテゴリ">
            ${CATEGORIES.map(c => `<button type="button" class="choice-chip ${m.category === c ? 'is-selected' : ''}" data-pick-category="${esc(c)}" aria-pressed="${m.category === c}">${esc(c)}</button>`).join('')}
          </div>
        </div>
        <div class="cover-picker">
          <div class="cover-preview" id="group-preview">${bookCover(previewGroup)}</div>
          <div class="cover-options">
            <div class="cover-options-label">カバーデザイン</div>
            <div class="swatches" id="theme-row" role="group" aria-label="カバーデザイン">
              ${THEMES.map(t => `<button type="button" class="swatch theme-${t.id} ${m.theme === t.id ? 'is-selected' : ''}" data-pick-theme="${t.id}" aria-label="${t.name}" aria-pressed="${m.theme === t.id}" title="${t.name}"></button>`).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-outline btn-lg" data-close-modal>キャンセル</button>
        <button type="submit" class="btn btn-primary btn-lg">${editing ? '変更を保存' : '作成する'}</button>
      </div>
    </form>`);
  }

  function updateGroupPreview() {
    const m = ui.modal;
    if (!m || m.type !== 'group') return;
    const preview = document.getElementById('group-preview');
    if (preview) {
      preview.innerHTML = bookCover({ title: m.title.trim() || (m.editId ? '単語帳' : '新しい単語帳'), theme: m.theme });
    }
  }

  function submitGroupForm(form) {
    const m = ui.modal;
    if (!m || m.type !== 'group') return;
    const titleInput = form.querySelector('#group-title');
    const descInput = form.querySelector('#group-desc');
    const title = titleInput.value.trim().replace(/\s+/g, ' ');
    const description = descInput.value.trim();
    const field = document.getElementById('group-title-field');
    const err = document.getElementById('group-title-error');

    if (!title) {
      if (field) field.classList.add('has-error');
      if (err) err.textContent = 'タイトルを入力してください。';
      titleInput.focus();
      return;
    }
    if (title.length > 30) {
      if (field) field.classList.add('has-error');
      if (err) err.textContent = 'タイトルは30文字以内で入力してください。';
      titleInput.focus();
      return;
    }

    const category = CATEGORIES.includes(m.category) ? m.category : 'その他';

    if (m.editId) {
      const g = getGroup(m.editId);
      if (!g) { closeModal(); return; }
      g.title = title;
      g.description = description;
      g.category = category;
      g.theme = m.theme;
      saveState();
      closeModal();
      toast('単語帳を更新しました');
      if (ui.route.name === 'group' && ui.route.id === g.id) renderGroup(g.id);
      else renderHome();
      return;
    }

    const g = {
      id: uid('g'),
      title,
      description,
      category,
      theme: m.theme,
      favorite: false,
      words: [],
      createdAt: Date.now()
    };
    state.groups.unshift(g);
    state.lastGroupId = g.id;
    saveState();
    closeModal();
    toast('単語帳を作成しました');
    ui.wordQuery = '';
    navigate(`#/group/${encodeURIComponent(g.id)}`);
  }

  function requestDeleteGroup(id) {
    const g = getGroup(id);
    if (!g) return;
    openConfirm({
      title: `「${g.title}」を削除しますか？`,
      message: `収録されている${g.words.length}語の単語も一緒に削除されます。この操作は取り消せません。`,
      confirmLabel: '削除する',
      iconName: 'trash',
      onConfirm: () => {
        state.groups = state.groups.filter(x => x.id !== id);
        if (state.lastGroupId === id) state.lastGroupId = null;
        saveState();
        toast('単語帳を削除しました');
        navigate('#/home');
      }
    });
  }

  /* ========================================================================
     Word add / edit modal (manual + CSV)
     ======================================================================== */
  function openWordModal(groupId, tab = 'manual', editWordId = null) {
    const g = getGroup(groupId);
    if (!g) return;
    setModal({
      type: 'word',
      groupId,
      tab: editWordId ? 'manual' : tab,
      editWordId: editWordId || null,
      csv: { raw: '', fileName: '', parsed: null }
    });
  }

  function manualWordFormHtml(group, word) {
    const editing = !!word;
    return `<form id="word-form" novalidate>
      <div class="form-grid">
        <div class="field" id="term-field">
          <label for="word-term">単語 <small>必須・80文字まで</small></label>
          <input class="input" id="word-term" type="text" maxlength="80" placeholder="例：apple" value="${esc(word ? word.term : '')}" autocomplete="off" autocapitalize="off" spellcheck="false" data-autofocus enterkeyhint="next">
          <p class="field-error" id="term-error">単語を入力してください。</p>
        </div>
        <div class="field" id="meaning-field">
          <label for="word-meaning">意味 <small>必須・160文字まで</small></label>
          <input class="input" id="word-meaning" type="text" maxlength="160" placeholder="例：りんご" value="${esc(word ? word.meaning : '')}" autocomplete="off" enterkeyhint="done">
          <p class="field-error" id="meaning-error">意味を入力してください。</p>
        </div>
        <div class="field">
          <label for="word-pos">品詞 <small>任意</small></label>
          <select class="select" id="word-pos">
            <option value="">指定なし</option>
            ${POS_OPTIONS.map(p => `<option value="${esc(p)}" ${word && word.pos === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-outline btn-lg" data-close-modal>キャンセル</button>
        <button type="submit" class="btn btn-primary btn-lg">${editing ? '保存する' : '追加する'}</button>
      </div>
    </form>`;
  }

  function wordModalHtml(m) {
    const g = getGroup(m.groupId);
    if (!g) return '';

    if (m.editWordId) {
      const w = getWord(g, m.editWordId);
      if (!w) return '';
      return modalShell(`<div class="modal-head">
          <div>
            <p class="eyebrow">EDIT WORD</p>
            <h2 id="modal-title">単語を編集</h2>
            <p class="modal-sub">「${esc(g.title)}」に収録されている単語を編集します。</p>
          </div>
          <button type="button" class="icon-btn modal-close" data-close-modal aria-label="閉じる">${icon('x', 19)}</button>
        </div>
        ${manualWordFormHtml(g, w)}`);
    }

    const tab = m.tab === 'csv' ? 'csv' : 'manual';
    return modalShell(`<div class="modal-head">
        <div>
          <p class="eyebrow">ADD WORDS</p>
          <h2 id="modal-title">単語を追加</h2>
          <p class="modal-sub">「${esc(g.title)}」に単語を追加します。</p>
        </div>
        <button type="button" class="icon-btn modal-close" data-close-modal aria-label="閉じる">${icon('x', 19)}</button>
      </div>
      <div class="tabs" role="tablist" aria-label="追加方法">
        <button type="button" class="tab ${tab === 'manual' ? 'is-active' : ''}" role="tab" aria-selected="${tab === 'manual'}" data-word-tab="manual">${icon('edit', 17)} 手動で追加</button>
        <button type="button" class="tab ${tab === 'csv' ? 'is-active' : ''}" role="tab" aria-selected="${tab === 'csv'}" data-word-tab="csv">${icon('file', 17)} CSVから追加</button>
      </div>
      <div id="word-tab-body">${tab === 'csv' ? csvTabHtml(m, g) : manualWordFormHtml(g, null)}</div>`);
  }

  function csvTabHtml(m, g) {
    const res = csvAnalysisHtml(g, m.csv.raw);
    const canImport = res.analysis.valid.length > 0;
    return `<div class="csv-tab">
      <label class="dropzone" id="csv-dropzone" for="csv-file">
        <span class="dropzone-ico">${icon('upload', 22)}</span>
        <strong>CSVファイルを選択</strong>
        <span>またはここにドラッグ＆ドロップ（.csv / .txt）</span>
        ${m.csv.fileName ? `<span class="file-name">${icon('file', 13)} ${esc(m.csv.fileName)}</span>` : ''}
        <input class="visually-hidden" type="file" id="csv-file" accept=".csv,.txt,text/csv,text/plain">
      </label>

      <div class="field">
        <label for="csv-text">CSVを貼り付ける <small>${m.csv.fileName ? 'ファイルを読み込みました' : 'または直接入力'}</small></label>
        <textarea class="textarea" id="csv-text" placeholder="apple,りんご&#10;book,本&#10;hobby,趣味" spellcheck="false" autocomplete="off">${esc(m.csv.raw)}</textarea>
      </div>

      <div class="format-box">
        <h4>${icon('info', 15)} CSVの書式</h4>
        <ul class="format-list">
          <li>半角カンマ <code>,</code> が「単語」と「意味」の境目です</li>
          <li>改行が別の単語の区切りです（1行につき1語）</li>
          <li><code>単語,意味</code> の順で入力してください</li>
        </ul>
        <div class="format-foot">
          <a class="text-link" href="./sample-import.csv" download="sample-import.csv">${icon('download', 14)} サンプルCSVをダウンロード</a>
        </div>
      </div>

      <div class="csv-preview ${res.cls}" id="csv-preview">${res.html}</div>

      <div class="modal-foot csv-foot">
        <button type="button" class="btn btn-outline btn-lg" data-close-modal>キャンセル</button>
        <button type="button" class="btn btn-primary btn-lg" id="csv-import-btn" ${canImport ? '' : 'disabled'}>${canImport ? `${res.analysis.valid.length}語を追加する` : '追加する'}</button>
      </div>
    </div>`;
  }

  function unquoteCsvValue(value) {
    const v = value.trim();
    if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
      return v.slice(1, -1).replace(/""/g, '"').trim();
    }
    return v;
  }

  /**
   * CSV rules:
   *  - one word per line (newline separates entries)
   *  - half-width comma "," separates word and meaning (first comma)
   *  - blank lines are ignored
   */
  function parseCsv(raw) {
    const text = String(raw ?? '').replace(/^\uFEFF/, '');
    const lines = text.split(/\r\n|\n|\r/);
    const rows = [];
    const errors = [];
    let entryCount = 0;

    lines.forEach((line, i) => {
      const lineNo = i + 1;
      if (!line.trim()) return;
      entryCount += 1;

      const comma = line.indexOf(',');
      if (comma === -1) {
        errors.push({ line: lineNo, message: '半角カンマ「,」が見つかりません' });
        return;
      }

      const term = unquoteCsvValue(line.slice(0, comma));
      const meaning = unquoteCsvValue(line.slice(comma + 1));

      if (!term && !meaning) {
        errors.push({ line: lineNo, message: '単語と意味が空です' });
        return;
      }
      if (!term) {
        errors.push({ line: lineNo, message: '単語が空です' });
        return;
      }
      if (!meaning) {
        errors.push({ line: lineNo, message: '意味が空です' });
        return;
      }
      if (term.length > 80) {
        errors.push({ line: lineNo, message: '単語が長すぎます（80文字まで）' });
        return;
      }
      if (meaning.length > 160) {
        errors.push({ line: lineNo, message: '意味が長すぎます（160文字まで）' });
        return;
      }
      rows.push({ line: lineNo, term, meaning });
    });

    return { rows, errors, entryCount };
  }

  function analyzeCsv(group, raw) {
    const parsed = parseCsv(raw);
    const existing = new Set(group.words.map(w => w.term.trim().toLowerCase()));
    const seen = new Set();
    const valid = [];
    let duplicates = 0;

    parsed.rows.forEach(row => {
      const key = row.term.trim().toLowerCase();
      if (existing.has(key) || seen.has(key)) {
        duplicates += 1;
        return;
      }
      seen.add(key);
      valid.push(row);
    });

    return { valid, errors: parsed.errors, duplicates, entryCount: parsed.entryCount };
  }

  function csvAnalysisHtml(group, raw) {
    if (!String(raw ?? '').trim()) {
      return {
        cls: '',
        html: 'CSVを入力すると、追加できる単語がプレビューされます。',
        analysis: { valid: [], errors: [], duplicates: 0, entryCount: 0 }
      };
    }

    const analysis = analyzeCsv(group, raw);
    const { valid, errors, duplicates } = analysis;

    const errList = errors.length
      ? `<ul>${errors.slice(0, 4).map(er => `<li>${er.line}行目：${esc(er.message)}</li>`).join('')}${errors.length > 4 ? `<li>…ほか${errors.length - 4}件</li>` : ''}</ul>`
      : '';

    if (valid.length > 0) {
      const cls = (errors.length || duplicates) ? 'is-warn' : 'is-ok';
      const notes = [];
      if (duplicates) notes.push(`重複 ${duplicates}語はスキップ`);
      if (errors.length) notes.push(`形式エラー ${errors.length}行はスキップ`);
      const sample = valid.slice(0, 3).map(r => `${esc(r.term)} → ${esc(r.meaning)}`).join(' ・ ');
      const parts = [
        `<strong>${valid.length}語</strong>を追加できます。${notes.length ? `（${notes.join('／')}）` : ''}`,
        `<div class="csv-sample-line">${sample}${valid.length > 3 ? ` ・ ほか${valid.length - 3}語` : ''}</div>`
      ];
      if (errors.length) parts.push(errList);
      return { cls, html: parts.join(''), analysis };
    }

    let html = '<strong>追加できる単語がありません。</strong>';
    if (duplicates > 0 && errors.length === 0) {
      html += ` 入力された単語はすべてすでに登録されています（重複 ${duplicates}語）。`;
    }
    if (errors.length) html += errList;
    return { cls: 'is-error', html, analysis };
  }

  function updateCsvPreviewUI() {
    const m = ui.modal;
    if (!m || m.type !== 'word') return;
    const g = getGroup(m.groupId);
    if (!g) return;
    const res = csvAnalysisHtml(g, m.csv.raw);
    m.csv.parsed = res.analysis;

    const prev = document.getElementById('csv-preview');
    if (prev) {
      prev.className = `csv-preview ${res.cls}`;
      prev.innerHTML = res.html;
    }
    const btn = document.getElementById('csv-import-btn');
    if (btn) {
      const n = res.analysis.valid.length;
      btn.disabled = n === 0;
      btn.textContent = n > 0 ? `${n}語を追加する` : '追加する';
    }
  }

  function setFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const err = document.getElementById(errorId);
    if (field) field.classList.add('has-error');
    if (err) err.textContent = message;
  }

  function clearFieldError(input) {
    const field = input.closest('.field');
    if (field) field.classList.remove('has-error');
  }

  function submitWordForm(form) {
    const m = ui.modal;
    if (!m || m.type !== 'word') return;
    const g = getGroup(m.groupId);
    if (!g) { closeModal(); return; }

    const termInput = form.querySelector('#word-term');
    const meaningInput = form.querySelector('#word-meaning');
    const posInput = form.querySelector('#word-pos');
    const term = termInput.value.trim();
    const meaning = meaningInput.value.trim();
    const pos = posInput ? posInput.value : '';

    let firstInvalid = null;
    if (!term) {
      setFieldError('term-field', 'term-error', '単語を入力してください。');
      firstInvalid = firstInvalid || termInput;
    }
    if (!meaning) {
      setFieldError('meaning-field', 'meaning-error', '意味を入力してください。');
      firstInvalid = firstInvalid || meaningInput;
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const duplicate = g.words.some(w => w.id !== m.editWordId && w.term.trim().toLowerCase() === term.toLowerCase());
    if (duplicate) {
      setFieldError('term-field', 'term-error', '同じ単語がすでに登録されています。');
      termInput.focus();
      return;
    }

    if (m.editWordId) {
      const w = getWord(g, m.editWordId);
      if (!w) { closeModal(); return; }
      w.term = term;
      w.meaning = meaning;
      w.pos = pos;
      saveState();
      closeModal();
      toast('単語を更新しました');
      renderGroup(g.id);
      return;
    }

    const word = { id: uid('w'), term, meaning, pos, stats: { seen: 0, correct: 0 }, createdAt: Date.now() };
    g.words.push(word);
    saveState();
    closeModal();
    toast(`「${term}」を追加しました`);
    ui.wordQuery = '';
    renderGroup(g.id);

    window.requestAnimationFrame(() => {
      const el = $$('[data-word-id]').find(x => x.dataset.wordId === word.id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  async function decodeCsvFile(file) {
    const buf = await file.arrayBuffer();
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(buf).replace(/^\uFEFF/, '');
    } catch (e1) {
      try {
        return new TextDecoder('shift_jis').decode(buf).replace(/^\uFEFF/, '');
      } catch (e2) {
        return new TextDecoder('utf-8').decode(buf).replace(/^\uFEFF/, '');
      }
    }
  }

  async function handleCsvFile(file) {
    if (!file) return;
    const m = ui.modal;
    if (!m || m.type !== 'word') return;

    try {
      const text = await decodeCsvFile(file);
      if (ui.modal !== m) return;
      m.csv.raw = text;
      m.csv.fileName = file.name;

      const ta = document.getElementById('csv-text');
      if (ta) ta.value = text;

      const dz = document.getElementById('csv-dropzone');
      if (dz) {
        let chip = dz.querySelector('.file-name');
        if (!chip) {
          chip = document.createElement('span');
          chip.className = 'file-name';
          dz.appendChild(chip);
        }
        chip.innerHTML = `${icon('file', 13)} ${esc(file.name)}`;
      }
      updateCsvPreviewUI();
      toast(`「${file.name}」を読み込みました`);
    } catch (e) {
      toast('ファイルを読み込めませんでした', 'error');
    }
  }

  function importCsvWords() {
    const m = ui.modal;
    if (!m || m.type !== 'word') return;
    const g = getGroup(m.groupId);
    if (!g) return;

    const analysis = analyzeCsv(g, m.csv.raw);
    if (analysis.valid.length === 0) {
      updateCsvPreviewUI();
      return;
    }

    const newWords = analysis.valid.map(r => ({
      id: uid('w'), term: r.term, meaning: r.meaning, pos: '',
      stats: { seen: 0, correct: 0 }, createdAt: Date.now()
    }));
    g.words.push(...newWords);
    saveState();

    const skipped = [];
    if (analysis.duplicates) skipped.push(`重複${analysis.duplicates}語`);
    if (analysis.errors.length) skipped.push(`エラー${analysis.errors.length}行`);

    closeModal();
    toast(`${newWords.length}語を追加しました${skipped.length ? `（${skipped.join('・')}をスキップ）` : ''}`);
    ui.wordQuery = '';
    renderGroup(g.id);

    window.requestAnimationFrame(() => {
      const section = document.getElementById('words-section');
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function requestDeleteWord(groupId, wordId) {
    const g = getGroup(groupId);
    const w = getWord(g, wordId);
    if (!g || !w) return;
    openConfirm({
      title: `「${w.term}」を削除しますか？`,
      message: 'この単語の学習履歴も一緒に削除されます。この操作は取り消せません。',
      confirmLabel: '削除する',
      iconName: 'trash',
      onConfirm: () => {
        g.words = g.words.filter(x => x.id !== wordId);
        saveState();
        toast('単語を削除しました');
        renderGroup(g.id);
      }
    });
  }

  /* ========================================================================
     Confirm modal
     ======================================================================== */
  function openConfirm(opts) {
    setModal({
      type: 'confirm',
      title: opts.title,
      message: opts.message || '',
      confirmLabel: opts.confirmLabel || 'OK',
      cancelLabel: opts.cancelLabel || 'キャンセル',
      danger: opts.danger !== false,
      iconName: opts.iconName || 'trash',
      onConfirm: opts.onConfirm || null,
      onCancel: opts.onCancel || null
    });
  }

  function confirmModalHtml(m) {
    return modalShell(`<div class="confirm-body">
      <div class="confirm-ico ${m.danger ? '' : 'is-orange'}">${icon(m.iconName, 24)}</div>
      <h2 id="modal-title">${esc(m.title)}</h2>
      ${m.message ? `<p>${esc(m.message)}</p>` : ''}
      <div class="modal-foot">
        <button type="button" class="btn btn-outline btn-lg" data-close-modal>${esc(m.cancelLabel)}</button>
        <button type="button" class="btn ${m.danger ? 'btn-danger' : 'btn-primary'} btn-lg" data-confirm-action>${esc(m.confirmLabel)}</button>
      </div>
    </div>`, { narrow: true });
  }

  /* ========================================================================
     Study setup modal
     ======================================================================== */
  function quizAvailable(group, direction) {
    const key = direction === 'ja-term' ? 'term' : 'meaning';
    const unique = new Set(group.words.map(w => normSearch(String(w[key] || '').trim())).filter(Boolean));
    return unique.size >= 4;
  }

  function wordsByScope(group, scope) {
    if (scope === 'weak') return group.words.filter(isWeakWord);
    if (scope === 'wrong') return group.words.filter(isWrongWord);
    return group.words.slice();
  }

  function resolveStudyPool(group, config) {
    if (config && Array.isArray(config.wordIds)) {
      const ids = new Set(config.wordIds);
      return group.words.filter(w => ids.has(w.id));
    }
    return wordsByScope(group, config && config.scope);
  }

  function openSetupModal(groupId) {
    const g = getGroup(groupId);
    if (!g) return;
    if (g.words.length === 0) {
      toast('先に単語を追加してください', 'error');
      return;
    }
    const total = g.words.length;
    const canQuiz = quizAvailable(g, 'term-ja');
    setModal({
      type: 'setup',
      groupId,
      mode: canQuiz ? 'quiz' : 'card',
      direction: 'term-ja',
      scope: 'all',
      count: total > 10 ? 10 : 'all'
    });
  }

  function setupModalHtml(m) {
    const g = getGroup(m.groupId);
    if (!g) return '';
    const total = g.words.length;
    if (!SCOPE_META[m.scope]) m.scope = 'all';
    const scopeCounts = {
      all: total,
      weak: wordsByScope(g, 'weak').length,
      wrong: wordsByScope(g, 'wrong').length
    };
    if (scopeCounts[m.scope] === 0) m.scope = 'all';
    const poolTotal = scopeCounts[m.scope];
    const canQuiz = quizAvailable(g, m.direction);
    const mode = (m.mode === 'quiz' && !canQuiz) ? 'card' : m.mode;
    m.mode = mode;

    const modeCards = Object.keys(MODE_META).map(id => {
      const meta = MODE_META[id];
      const disabled = id === 'quiz' && !canQuiz;
      const selected = mode === id;
      const note = disabled ? '<span class="mode-note">4語以上で利用可</span>' : '';
      return `<button type="button" class="mode-card ${selected ? 'is-selected' : ''}" data-pick-mode="${id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}>
        <span class="mode-ico">${icon(meta.icon, 22)}</span>
        <strong>${meta.label}</strong>
        <span>${meta.desc}</span>
        ${note}
      </button>`;
    }).join('');

    const scopeChips = Object.keys(SCOPE_META).map(id => {
      const meta = SCOPE_META[id];
      const count = scopeCounts[id];
      const selected = m.scope === id;
      const disabled = count === 0;
      const emptyNote = id === 'weak' ? 'まだ苦手な単語がありません' : 'まだ間違えた単語がありません';
      const title = disabled ? emptyNote : meta.desc;
      return `<button type="button" class="scope-chip ${selected ? 'is-selected' : ''}" data-pick-scope="${id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''} title="${esc(title)}">${meta.label} <b>${count}</b>語</button>`;
    }).join('');

    const countChips = [];
    if (poolTotal > 5) countChips.push({ value: 5, label: '5問' });
    if (poolTotal > 10) countChips.push({ value: 10, label: '10問' });
    countChips.push({ value: 'all', label: `すべて（${poolTotal}問）` });
    if (m.count !== 'all' && !countChips.some(c => c.value === m.count)) m.count = 'all';

    const directionControl = mode === 'typing'
      ? `<div class="segmented" aria-label="出題方向"><button type="button" class="is-selected" aria-pressed="true" disabled>意味 → 単語</button></div>`
      : `<div class="segmented" role="group" aria-label="出題方向">
          <button type="button" class="${m.direction === 'term-ja' ? 'is-selected' : ''}" data-pick-direction="term-ja" aria-pressed="${m.direction === 'term-ja'}">単語 → 意味</button>
          <button type="button" class="${m.direction === 'ja-term' ? 'is-selected' : ''}" data-pick-direction="ja-term" aria-pressed="${m.direction === 'ja-term'}">意味 → 単語</button>
        </div>`;

    const directionDesc = mode === 'typing'
      ? '意味を見て、単語を入力します。'
      : m.direction === 'term-ja' ? '単語を見て、意味を答えます。' : '意味を見て、単語を答えます。';

    return modalShell(`<div class="modal-head">
        <div>
          <p class="eyebrow">STUDY SETTINGS</p>
          <h2 id="modal-title">学習をはじめる</h2>
        </div>
        <button type="button" class="icon-btn modal-close" data-close-modal aria-label="閉じる">${icon('x', 19)}</button>
      </div>

      <div class="setup-group-name"><span class="dot"></span><span>${esc(g.title)} ・ 全${total}語</span></div>

      <div class="setup-label-title">学習モード</div>
      <div class="mode-grid" role="group" aria-label="学習モード">${modeCards}</div>

      <div class="setup-row">
        <div class="setup-label"><strong>出題方向</strong><span>${directionDesc}</span></div>
        ${directionControl}
      </div>

      <div class="setup-row">
        <div class="setup-label">
          <strong>出題範囲</strong>
          <span>${SCOPE_META[m.scope].desc}</span>
        </div>
        <div class="count-chips scope-chips" role="group" aria-label="出題範囲">${scopeChips}</div>
      </div>

      <div class="setup-row">
        <div class="setup-label">
          <strong>出題数</strong>
          <span>${m.count === 'all' ? `${poolTotal}語すべてを出題します。` : `${poolTotal}語から${m.count}語をランダムに出題します。`}</span>
        </div>
        <div class="count-chips" role="group" aria-label="出題数">
          ${countChips.map(c => `<button type="button" class="count-chip ${m.count === c.value ? 'is-selected' : ''}" data-pick-count="${c.value}" aria-pressed="${m.count === c.value}">${c.label}</button>`).join('')}
        </div>
      </div>

      <button type="button" class="btn btn-primary btn-lg btn-block" id="start-study-btn" ${poolTotal === 0 ? 'disabled' : ''}>${icon('play', 19)} 学習スタート</button>
    `);
  }

  function startStudyFromSetup() {
    const m = ui.modal;
    if (!m || m.type !== 'setup') return;
    const g = getGroup(m.groupId);
    if (!g || g.words.length === 0) return;

    const scope = SCOPE_META[m.scope] ? m.scope : 'all';
    const pool = wordsByScope(g, scope);
    if (pool.length === 0) {
      toast(scope === 'weak' ? '苦手な単語がありません' : '間違えた単語がありません', 'error');
      return;
    }

    let mode = m.mode;
    if (mode === 'quiz' && !quizAvailable(g, m.direction)) mode = 'card';
    const config = {
      mode,
      direction: mode === 'typing' ? 'ja-term' : m.direction,
      count: m.count,
      scope
    };

    ui.study = createSession(g, config);
    closeModalSilent();
    navigate(`#/study/${encodeURIComponent(g.id)}`);
  }

  /* ========================================================================
     Study session
     ======================================================================== */
  function createSession(group, config) {
    const mode = config.mode;
    const scope = SCOPE_META[config.scope] ? config.scope : 'all';
    const wordIds = Array.isArray(config.wordIds) ? config.wordIds.slice() : null;
    const targetKey = mode === 'typing' ? 'term' : (config.direction === 'term-ja' ? 'meaning' : 'term');
    const promptKey = mode === 'typing' ? 'meaning' : (targetKey === 'meaning' ? 'term' : 'meaning');

    const pool = shuffle(resolveStudyPool(group, { scope, wordIds }));
    const count = config.count === 'all' ? pool.length : Math.min(Number(config.count) || pool.length, pool.length);
    const picked = pool.slice(0, count);

    const questions = picked.map(w => {
      const answer = String(w[targetKey] ?? '');
      const prompt = String(w[promptKey] ?? '');
      let options = null;
      if (mode === 'quiz') {
        const distractors = Array.from(new Set(
          group.words
            .filter(x => x.id !== w.id)
            .map(x => String(x[targetKey] ?? ''))
            .filter(v => v && v !== answer)
        ));
        options = shuffle([answer, ...shuffle(distractors).slice(0, 3)]);
      }
      return {
        wordId: w.id,
        term: w.term,
        meaning: w.meaning,
        pos: w.pos || '',
        prompt,
        answer,
        promptIsTerm: promptKey === 'term',
        options,
        selected: null,
        correct: null,
        done: false,
        revealed: false,
        typed: '',
        hintShown: false
      };
    });

    return {
      groupId: group.id,
      groupTitle: group.title,
      mode,
      direction: config.direction,
      count: config.count,
      scope,
      wordIds,
      config: { mode, direction: config.direction, count: config.count, scope, wordIds },
      questions,
      index: 0,
      phase: 'question',
      correctCount: 0,
      answered: 0,
      startedAt: Date.now(),
      entered: false,
      statsSnapshot: group.words.map(w => ({
        wordId: w.id,
        stats: normalizeWordStats(w.stats)
      }))
    };
  }

  function rollbackStudy(s) {
    if (!s || !Array.isArray(s.statsSnapshot)) return;
    const g = getGroup(s.groupId);
    if (!g) return;
    s.statsSnapshot.forEach(snap => {
      const w = getWord(g, snap.wordId);
      if (w) w.stats = normalizeWordStats(snap.stats || snap);
    });
    // Restoring the pre-study snapshot only reverts local progress; do not push,
    // so changes made on other devices while studying are not overwritten.
    writeLocalState();
  }

  function applyWordResult(groupId, q, isCorrect) {
    const g = getGroup(groupId);
    if (!g) return;
    const w = getWord(g, q.wordId);
    if (!w) return;
    const st = normalizeWordStats(w.stats);
    st.seen += 1;
    if (isCorrect) {
      st.correct += 1;
      st.streak += 1;
      st.lastResult = 'correct';
    } else {
      st.streak = 0;
      st.lastResult = 'wrong';
    }
    st.lastAt = Date.now();
    w.stats = st;
  }

  function maskAnswer(answer) {
    const chars = Array.from(String(answer));
    if (chars.length <= 1) return chars.join('');
    return chars.map((ch, i) => {
      if (i === 0) return ch;
      if (/\s/.test(ch)) return ' ';
      return '_';
    }).join(' ');
  }

  function studyTopHtml(s, q) {
    const progress = s.phase === 'result' ? 100
      : Math.round(((s.index + (q && q.done ? 1 : 0)) / Math.max(1, s.questions.length)) * 100);
    return `<div class="study-top">
      <button type="button" class="icon-btn" data-exit-study aria-label="学習を終了">${icon('x', 22)}</button>
      <div class="study-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-label="学習の進捗"><span style="width:${progress}%"></span></div>
      <div class="study-count">${s.index + 1} / ${s.questions.length}</div>
    </div>`;
  }

  function quizFeedbackHtml(s, q) {
    const isLast = s.index === s.questions.length - 1;
    return `<div class="study-feedback ${q.correct ? 'is-correct' : 'is-wrong'}" role="status">
      <div class="feedback-text">
        <span class="feedback-ico ${q.correct ? 'ok' : 'ng'}">${icon(q.correct ? 'check' : 'x', 20)}</span>
        <div>
          <strong>${q.correct ? '正解！' : '惜しい！'}</strong>
          <span>${q.correct ? (isLast ? '最後まで正解できました。' : 'その調子です。次もいきましょう。') : `正解は「${esc(q.answer)}」`}</span>
        </div>
      </div>
      <button type="button" class="btn btn-primary" data-next-question>${isLast ? '結果を見る' : '次へ'} ${icon('arrow-right', 17)}</button>
    </div>`;
  }

  function quizBodyHtml(s, q) {
    const optionsHtml = q.options.map((opt, i) => {
      let cls = '';
      let mark = '';
      if (q.done) {
        if (opt === q.answer) { cls = 'is-correct'; mark = icon('check', 20); }
        else if (opt === q.selected) { cls = 'is-wrong'; mark = icon('x', 20); }
        else cls = 'is-dim';
      }
      return `<button type="button" class="quiz-option ${cls}" data-quiz-option="${i}" ${q.done ? 'disabled' : ''}>
        <span class="quiz-num">${i + 1}</span>
        <span class="quiz-option-text">${esc(opt)}</span>
        <span class="quiz-mark">${mark}</span>
      </button>`;
    }).join('');

    return `<div class="quiz-card">
        ${q.promptIsTerm && q.pos ? `<span class="pos-chip quiz-pos">${esc(q.pos)}</span>` : ''}
        <div class="quiz-word ${q.prompt.length > 18 ? 'is-sentence' : ''}">${esc(q.prompt)}</div>
        <div class="quiz-sub">${q.promptIsTerm ? 'この単語の意味は？' : 'この意味に合う単語は？'}</div>
      </div>
      <div class="quiz-options" role="group" aria-label="選択肢">${optionsHtml}</div>
      ${q.done ? quizFeedbackHtml(s, q) : ''}`;
  }

  function flashBodyHtml(s, q) {
    const posChip = q.promptIsTerm && q.pos ? `<span class="pos-chip flash-pos">${esc(q.pos)}</span>` : '';
    const controls = q.revealed
      ? `<button type="button" class="grade-btn unknown" data-grade="no" aria-label="知らない">${icon('help', 34)}<span>知らない</span></button>
         <button type="button" class="grade-btn known" data-grade="yes" aria-label="知ってる">${icon('thumb', 34)}<span>知ってる</span></button>`
      : `<button type="button" class="btn btn-outline btn-lg flash-reveal" data-reveal-card>${icon('rotate', 18)} 答えを見る</button>`;

    return `<div class="flash-stage">
        <div class="flash-card ${q.revealed ? 'is-revealed' : ''}" data-flash-card role="button" tabindex="0" aria-label="${q.revealed ? '答えを表示中' : 'タップして答えを表示'}">
          ${posChip}
          <div class="flash-word ${q.prompt.length > 18 ? 'is-sentence' : ''}">${esc(q.prompt)}</div>
          <div class="flash-divider" aria-hidden="true"></div>
          <div class="flash-answer">${esc(q.answer)}</div>
          <div class="flash-hint">${icon('rotate', 15)} タップして答えを表示</div>
        </div>
      </div>
      <div class="flash-controls">${controls}</div>`;
  }

  function typingBodyHtml(s, q) {
    const hintText = q.hintShown ? `ヒント：${esc(maskAnswer(q.answer))}（${Array.from(q.answer).length}文字）` : '';
    const inputCls = q.done ? (q.correct ? 'is-correct' : 'is-wrong') : '';
    return `<div class="typing-card">
        <span class="typing-label">この意味を表す単語は？</span>
        <div class="typing-prompt">${esc(q.prompt)}</div>
        <div class="typing-hint" id="typing-hint">${hintText}</div>
      </div>
      <form class="typing-form" id="typing-form" autocomplete="off" novalidate>
        <input class="typing-input ${inputCls}" id="typing-input" type="text" placeholder="単語を入力" value="${esc(q.typed)}" ${q.done ? 'disabled' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="単語を入力">
        <button type="submit" class="btn btn-primary" ${q.done ? 'disabled' : ''}>解答する</button>
      </form>
      <div class="typing-tools">
        <button type="button" class="hint-btn" data-typing-hint ${q.hintShown || q.done ? 'disabled' : ''}>${icon('bulb', 16)} ${q.hintShown ? 'ヒント表示済み' : 'ヒントを見る'}</button>
      </div>
      ${q.done ? quizFeedbackHtml(s, q) : ''}`;
  }

  function renderStudy() {
    const s = ui.study;
    if (!s) return;

    if (s.phase === 'result') {
      document.title = `学習結果 | ${s.groupTitle} | KOTOBA`;
      appEl.innerHTML = resultHtml(s);
      return;
    }

    const q = s.questions[s.index];
    if (!q) { finishStudy(); return; }

    document.title = `${MODE_META[s.mode].label} | ${s.groupTitle} | KOTOBA`;
    let body = '';
    if (s.mode === 'quiz') body = quizBodyHtml(s, q);
    else if (s.mode === 'card') body = flashBodyHtml(s, q);
    else body = typingBodyHtml(s, q);

    const animateIn = !s.entered;
    s.entered = true;

    appEl.innerHTML = `<section class="${animateIn ? 'view ' : ''}study-view" data-mode="${s.mode}">
      ${studyTopHtml(s, q)}
      ${body}
    </section>`;

    if (s.mode === 'typing' && !q.done) {
      const input = document.getElementById('typing-input');
      if (input) {
        input.value = q.typed || '';
        window.requestAnimationFrame(() => {
          input.focus({ preventScroll: true });
          const len = input.value.length;
          try { input.setSelectionRange(len, len); } catch (e) { /* ignore */ }
        });
      }
    }
  }

  function gradeQuiz(option) {
    const s = ui.study;
    if (!s || s.phase !== 'question') return;
    const q = s.questions[s.index];
    if (!q || q.done) return;

    q.selected = option;
    q.correct = option === q.answer;
    q.done = true;
    s.answered += 1;
    if (q.correct) s.correctCount += 1;
    applyWordResult(s.groupId, q, q.correct);
    saveState();
    renderStudy();
  }

  function revealFlash() {
    const s = ui.study;
    if (!s || s.mode !== 'card' || s.phase !== 'question') return;
    const q = s.questions[s.index];
    if (!q || q.revealed) return;
    q.revealed = true;
    renderStudy();
    window.requestAnimationFrame(() => {
      const btn = appEl.querySelector('[data-grade="yes"]');
      if (btn) btn.focus({ preventScroll: true });
    });
  }

  function gradeCard(known) {
    const s = ui.study;
    if (!s || s.mode !== 'card' || s.phase !== 'question') return;
    const q = s.questions[s.index];
    if (!q || q.done || !q.revealed) return;

    q.done = true;
    q.correct = !!known;
    s.answered += 1;
    if (q.correct) s.correctCount += 1;
    applyWordResult(s.groupId, q, q.correct);
    saveState();

    if (s.index + 1 < s.questions.length) {
      s.index += 1;
      renderStudy();
    } else {
      finishStudy();
    }
  }

  function revealTypingHint() {
    const s = ui.study;
    if (!s || s.mode !== 'typing' || s.phase !== 'question') return;
    const q = s.questions[s.index];
    if (!q || q.hintShown || q.done) return;
    q.hintShown = true;
    renderStudy();
  }

  function submitTyping() {
    const s = ui.study;
    if (!s || s.mode !== 'typing' || s.phase !== 'question') return;
    const q = s.questions[s.index];
    if (!q || q.done) return;

    const input = document.getElementById('typing-input');
    const value = (input ? input.value : q.typed || '').trim();
    if (!value) {
      toast('単語を入力してください', 'error');
      if (input) input.focus();
      return;
    }

    q.typed = value;
    q.correct = normalizeAnswer(value) === normalizeAnswer(q.answer);
    q.done = true;
    s.answered += 1;
    if (q.correct) s.correctCount += 1;
    applyWordResult(s.groupId, q, q.correct);
    saveState();
    renderStudy();
  }

  function nextQuestion() {
    const s = ui.study;
    if (!s || s.phase !== 'question') return;
    if (s.index + 1 < s.questions.length) {
      s.index += 1;
      renderStudy();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      finishStudy();
    }
  }

  function finishStudy() {
    const s = ui.study;
    if (!s) return;
    s.phase = 'result';
    const total = s.questions.length;
    const correct = s.correctCount;
    const score = total ? Math.round((correct / total) * 100) : 0;

    state.sessions.unshift({
      id: uid('s'),
      groupId: s.groupId,
      groupTitle: s.groupTitle,
      mode: s.mode,
      scope: s.scope === 'weak' || s.scope === 'wrong' ? s.scope : 'all',
      correct,
      total,
      score,
      date: new Date().toISOString()
    });
    if (state.sessions.length > 100) state.sessions.length = 100;
    saveState();
    renderStudy();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function requestExitStudy() {
    const s = ui.study;
    if (!s) return;
    const gid = s.groupId;
    const goBack = () => {
      if (s.phase !== 'result') rollbackStudy(s);
      ui.study = null;
      navigate(getGroup(gid) ? `#/group/${encodeURIComponent(gid)}` : '#/home');
    };

    if (s.phase === 'result') {
      goBack();
      return;
    }

    const q = s.questions[s.index];
    const hasProgress = s.answered > 0 || s.index > 0 || (q && (q.done || q.revealed || q.typed));
    if (!hasProgress) {
      goBack();
      return;
    }

    openConfirm({
      title: '学習を終了しますか？',
      message: 'ここまでの学習結果は保存されません。',
      confirmLabel: '終了する',
      cancelLabel: '学習を続ける',
      danger: true,
      iconName: 'x',
      onConfirm: goBack
    });
  }

  function retryStudy() {
    const s = ui.study;
    if (!s) return;
    const g = getGroup(s.groupId);
    if (!g || g.words.length === 0) {
      ui.study = null;
      navigate('#/home');
      return;
    }
    let config = s.config || { mode: s.mode, direction: s.direction, count: s.count, scope: s.scope };
    if (resolveStudyPool(g, config).length === 0) {
      // 苦手・間違い指定で対象がなくなった場合は、全単語で出題し直す
      config = { ...config, scope: 'all', wordIds: null };
      toast('対象の単語がなくなったため、全単語で出題します');
    }
    if (config.mode === 'quiz' && !quizAvailable(g, config.direction)) {
      config = { ...config, mode: 'card' };
    }
    ui.study = createSession(g, config);
    renderStudy();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function retryWrongStudy() {
    const s = ui.study;
    if (!s || s.phase !== 'result') return;
    const g = getGroup(s.groupId);
    if (!g || g.words.length === 0) {
      ui.study = null;
      navigate('#/home');
      return;
    }
    const existing = new Set(g.words.map(w => w.id));
    const ids = s.questions
      .filter(q => q.done && !q.correct)
      .map(q => q.wordId)
      .filter(id => existing.has(id));
    if (ids.length === 0) {
      toast('復習する単語がありません');
      return;
    }
    let mode = s.mode;
    if (mode === 'quiz' && !quizAvailable(g, s.direction)) mode = 'card';
    const config = {
      mode,
      direction: mode === 'typing' ? 'ja-term' : s.direction,
      count: 'all',
      scope: 'wrong',
      wordIds: ids
    };
    ui.study = createSession(g, config);
    renderStudy();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function buildConfetti() {
    let html = '';
    for (let i = 0; i < 18; i++) {
      const x = Math.round((Math.random() - 0.5) * 330);
      const rot = Math.round((Math.random() - 0.5) * 720);
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      const delay = (Math.random() * 0.3).toFixed(2);
      const round = i % 3 === 0;
      html += `<i style="--x:${x}px;--r:${rot}deg;--c:${color};--d:${delay}s;${round ? 'border-radius:50%;width:10px;height:10px;' : ''}"></i>`;
    }
    return html;
  }

  function resultHtml(s) {
    const total = s.questions.length;
    const correct = s.correctCount;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const wrong = s.questions.filter(q => q.done && !q.correct);
    const r = 86;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - pct / 100);
    const title = pct >= 80 ? 'おつかれさまでした！' : pct >= 50 ? 'いい調子です！' : 'まずは一歩、前進です！';
    const msg = pct >= 90 ? 'すばらしい！しっかり身についています。'
      : pct >= 70 ? 'いい調子！あと少しで完璧です。'
      : pct >= 50 ? '半分クリア！復習してもう一歩です。'
      : 'ここから伸びます。もう一度チャレンジしてみましょう。';
    const scopeLabel = (s.scope === 'weak' || s.scope === 'wrong') ? ` ・ ${SCOPE_META[s.scope].label}` : '';

    return `<section class="view result-view">
      <div class="confetti" aria-hidden="true">${buildConfetti()}</div>
      <p class="eyebrow">SESSION COMPLETE</p>
      <h1 class="result-title">${title}</h1>
      <p class="result-sub">${esc(s.groupTitle)} ・ ${MODE_META[s.mode].label}モード${scopeLabel}</p>

      <div class="score-wrap">
        <svg class="score-ring" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFB35E"/>
              <stop offset="100%" stop-color="#F5820B"/>
            </linearGradient>
          </defs>
          <circle class="ring-bg" cx="100" cy="100" r="${r}"></circle>
          <circle class="ring-fill" cx="100" cy="100" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
        </svg>
        <div class="score-center"><strong>${pct}<small>%</small></strong><span>正答率</span></div>
      </div>

      <div class="result-stats">
        <div class="result-stat"><span>正解</span><strong>${correct} / ${total}問</strong></div>
        <div class="result-stat"><span>学習した単語</span><strong>${total}語</strong></div>
      </div>

      <p class="result-msg">${msg}</p>

      ${wrong.length ? `<div class="wrong-panel">
        <h3>${icon('rotate', 16)} 復習リスト <span class="count-pill">${wrong.length}語</span></h3>
        ${wrong.map(q => `<div class="wrong-item"><strong>${esc(q.term)}</strong><span>${esc(q.meaning)}</span></div>`).join('')}
      </div>` : ''}

      <div class="result-actions">
        ${wrong.length ? `<button type="button" class="btn btn-primary btn-lg" data-retry-wrong>${icon('rotate', 18)} 間違えた${wrong.length}語だけ復習する</button>` : ''}
        <button type="button" class="btn ${wrong.length ? 'btn-soft' : 'btn-primary'} btn-lg" data-retry-study>${icon('rotate', 18)} もう一度学習する</button>
        <button type="button" class="btn btn-soft btn-lg" data-back-group="${esc(s.groupId)}">単語帳に戻る</button>
      </div>
    </section>`;
  }

  /* ========================================================================
     Stats
     ======================================================================== */
  function renderStats() {
    document.title = '学習データ | KOTOBA';
    const sessions = state.sessions || [];
    const totalAnswers = sessions.reduce((sum, s) => sum + s.total, 0);
    const totalCorrect = sessions.reduce((sum, s) => sum + s.correct, 0);
    const avg = totalAnswers ? Math.round((totalCorrect / totalAnswers) * 100) : 0;
    const studiedWords = state.groups.reduce((sum, g) => sum + g.words.filter(w => (w.stats && w.stats.seen) > 0).length, 0);
    const totalWords = state.groups.reduce((sum, g) => sum + g.words.length, 0);
    const studiedGroups = state.groups.filter(g => g.words.some(w => (w.stats && w.stats.seen) > 0)).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = dateKey(d);
      const count = sessions.reduce((sum, s) => sum + (dateKey(s.date) === key ? s.total : 0), 0);
      days.push({ key, date: d, count, isToday: i === 0 });
    }
    const maxCount = Math.max(...days.map(d => d.count), 1);
    const dow = '日月火水木金土';

    const barsHtml = days.map(d => {
      const height = d.count === 0 ? 0 : Math.max(8, Math.round((d.count / maxCount) * 100));
      const label = d.isToday ? '今日' : `${d.date.getMonth() + 1}/${d.date.getDate()}`;
      const aria = `${d.date.getMonth() + 1}月${d.date.getDate()}日（${dow[d.date.getDay()]}）${d.count}問`;
      return `<div class="bar-col ${d.isToday ? 'is-today' : ''} ${d.count === 0 ? 'is-zero' : ''}" title="${aria}" aria-label="${aria}">
        <div class="bar-value">${d.count || ''}</div>
        <div class="bar-track"><div class="bar-fill" style="height:${height}%"></div></div>
        <div class="bar-label">${label}</div>
      </div>`;
    }).join('');

    const recent = sessions.slice(0, 6);
    const recentHtml = recent.length ? `<div class="session-list">${recent.map(s => {
      const meta = MODE_META[s.mode] || MODE_META.quiz;
      const cls = s.score >= 80 ? 'high' : s.score >= 50 ? 'mid' : 'low';
      const scopeTag = s.scope === 'weak' ? '（苦手だけ）' : s.scope === 'wrong' ? '（間違えた単語だけ）' : '';
      return `<div class="session-item">
        <span class="session-ico ${modeClass(s.mode)}">${icon(meta.icon, 18)}</span>
        <div class="session-body">
          <div class="session-title">${esc(s.groupTitle)}</div>
          <div class="session-meta">${meta.label}${scopeTag} ・ ${formatSessionDate(s.date)} ・ ${s.correct}/${s.total}問正解</div>
        </div>
        <span class="session-score ${cls}">${s.score}%</span>
      </div>`;
    }).join('')}</div>` : `<div class="panel-empty">
        <span class="pe-ico">${icon('rotate', 26)}</span>
        <h3>まだ学習記録がありません</h3>
        <p>単語帳をひらいて学習をはじめると、ここに記録が残ります。</p>
        <button type="button" class="btn btn-primary" data-go-home>単語帳をひらく</button>
      </div>`;

    appEl.innerHTML = `<section class="view stats-view">
      <header class="page-head">
        <p class="eyebrow">LEARNING DATA</p>
        <h1>学習データ</h1>
        <p class="lead">これまでの積み重ねを、見える形に。</p>
      </header>

      <div class="stat-grid">
        <div class="stat-card">
          <span class="stat-ico orange">${icon('rotate', 19)}</span>
          <div class="stat-label">学習回数</div>
          <div class="stat-value">${sessions.length}<small>回</small></div>
          <div class="stat-sub">完了したセッション</div>
        </div>
        <div class="stat-card">
          <span class="stat-ico blue">${icon('target', 19)}</span>
          <div class="stat-label">平均正答率</div>
          <div class="stat-value">${avg}<small>%</small></div>
          <div class="stat-sub">${totalAnswers ? `全${totalAnswers}問に解答` : 'まだ学習はありません'}</div>
        </div>
        <div class="stat-card">
          <span class="stat-ico green">${icon('book', 19)}</span>
          <div class="stat-label">学習した単語</div>
          <div class="stat-value">${studiedWords}<small>語</small></div>
          <div class="stat-sub">全${totalWords}語中</div>
        </div>
        <div class="stat-card">
          <span class="stat-ico grape">${icon('folder', 19)}</span>
          <div class="stat-label">学習した単語帳</div>
          <div class="stat-value">${studiedGroups}<small>冊</small></div>
          <div class="stat-sub">全${state.groups.length}冊中</div>
        </div>
      </div>

      <div class="stats-panels">
        <section class="panel">
          <div class="panel-head">
            <div><h2>直近7日間の学習量</h2><p>解いた問題数の合計</p></div>
          </div>
          <div class="chart-wrap"><div class="chart" role="img" aria-label="直近7日間の学習量の棒グラフ">${barsHtml}</div></div>
        </section>
        <section class="panel">
          <div class="panel-head">
            <div><h2>最近の学習</h2><p>${sessions.length ? `最新${recent.length}件を表示` : '完了したセッションがここに表示されます'}</p></div>
          </div>
          ${recentHtml}
        </section>
      </div>
    </section>`;
  }

  /* ========================================================================
     Profile & data management
     ======================================================================== */
  function renderProfile() {
    document.title = 'マイページ | KOTOBA';
    const totalGroups = state.groups.length;
    const totalWords = state.groups.reduce((sum, g) => sum + g.words.length, 0);
    const sessionCount = state.sessions.length;
    const loginId = session ? session.id : '';
    const avatar = loginId ? loginId.slice(0, 1).toUpperCase() : 'K';

    appEl.innerHTML = `<section class="view profile-view">
      <header class="page-head">
        <p class="eyebrow">MY PAGE</p>
        <h1>マイページ</h1>
        <p class="lead">アカウントとクラウド同期、CSVの書式やデータの管理はこちら。</p>
      </header>

      <div class="profile-card">
        <div class="profile-avatar" aria-hidden="true">${esc(avatar)}</div>
        <div class="profile-info">
          <h2>${esc(loginId)}</h2>
          <p>このIDで、どの端末からでも同じ単語帳を使えます。</p>
          <div class="profile-summary">
            <span><strong>${totalGroups}</strong>冊の単語帳</span>
            <span><strong>${totalWords}</strong>語</span>
            <span><strong>${sessionCount}</strong>回の学習</span>
          </div>
        </div>
      </div>

      <section class="panel account-panel" aria-labelledby="account-title">
        <h2 id="account-title">アカウントとクラウド同期</h2>
        <p class="panel-desc">単語帳と学習履歴は、ログインIDに紐づけてクラウドに保存されます。別の端末で同じIDを入力すると、続きからそのまま使えます。</p>
        <div class="account-id-row">
          <div class="account-id-box">
            <span class="account-id-label">ログインID</span>
            <strong class="account-id-value" data-account-id>${esc(loginId)}</strong>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-copy-id>${icon('copy', 16)} IDをコピー</button>
        </div>
        <div class="account-sync-row">
          <span class="sync-pill is-${sync.status}" data-sync-pill><span class="sync-dot" aria-hidden="true"></span><span>${esc(SYNC_LABELS[sync.status] || '')}</span></span>
          <span class="sync-time" data-sync-time></span>
        </div>
        <p class="sync-detail" data-sync-detail hidden></p>
        <div class="account-actions">
          <button type="button" class="btn btn-outline" data-sync-now>${icon('rotate', 17)} 今すぐ同期</button>
          <button type="button" class="btn btn-danger-soft" data-logout>${icon('logout', 17)} ログアウト</button>
        </div>
        <p class="data-note">※ IDは合言葉です。IDを知っている人は誰でもこの単語帳を見られます。大切なデータは「エクスポート」でバックアップしてください。</p>
      </section>

      <div class="profile-grid">
        <section class="panel">
          <h2>CSVインポートの書式</h2>
          <p class="panel-desc">CSVファイルやテキストから、単語をまとめて追加できます。書式はとてもシンプルです。</p>
          <pre class="csv-sample">apple,りんご
book,本
hobby,趣味</pre>
          <ul class="format-rules">
            <li>${icon('check', 16)}<span>半角カンマ <code>,</code> が「単語」と「意味」の境目です。</span></li>
            <li>${icon('check', 16)}<span>改行が別の単語の区切りです。1行につき1語を <code>単語,意味</code> の順で書きます。</span></li>
            <li>${icon('check', 16)}<span>空行は無視されます。意味の中にカンマを含めたい場合も、最初のカンマまでが単語として読み込まれます。</span></li>
          </ul>
          <a class="btn btn-soft" href="./sample-import.csv" download="sample-import.csv">${icon('download', 17)} サンプルCSVをダウンロード</a>
        </section>

        <section class="panel">
          <h2>データ管理</h2>
          <p class="panel-desc">単語帳をJSONファイルとして書き出したり、読み込んだりできます。インポートした内容はクラウドにも同期されます。</p>
          <div class="data-actions">
            <button type="button" class="btn btn-outline" data-export-data>${icon('download', 17)} エクスポート</button>
            <button type="button" class="btn btn-outline" data-import-data>${icon('upload', 17)} インポート</button>
            <button type="button" class="btn btn-outline" data-restore-samples>${icon('book', 17)} サンプル単語帳を追加</button>
            <button type="button" class="btn btn-danger-soft" data-reset-data>${icon('trash', 17)} すべて削除</button>
          </div>
          <input type="file" id="json-file" class="visually-hidden" accept=".json,application/json">
          <p class="data-note">※ 「すべて削除」はクラウドに同期されているデータも削除します。取り消せないのでご注意ください。</p>
        </section>
      </div>

      <p class="app-foot">KOTOBA — ちりも積もれば山となる。</p>
    </section>`;
    updateSyncUI();
  }

  function exportData() {
    const payload = {
      app: 'KOTOBA',
      version: 1,
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kotoba-backup-${dateKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    toast('データをエクスポートしました');
  }

  async function importDataFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      let data;
      try { data = JSON.parse(text); } catch (e) { toast('JSONファイルを読み込めませんでした', 'error'); return; }
      const raw = data && data.state ? data.state : data;
      const normalized = normalizeState(raw);
      if (!normalized) {
        toast('単語帳のデータが見つかりませんでした', 'error');
        return;
      }
      state = normalized;
      saveState();
      ui.study = null;
      ui.homeQuery = '';
      ui.wordQuery = '';
      toast('データをインポートしました');
      if (location.hash && location.hash !== '#/' && location.hash !== '#') navigate(location.hash);
      else renderRoute();
    } catch (e) {
      toast('ファイルを読み込めませんでした', 'error');
    }
  }

  function restoreSamples() {
    const seeds = seedGroups();
    const existingIds = new Set(state.groups.map(g => g.id));
    const toAdd = seeds.filter(g => !existingIds.has(g.id));
    if (toAdd.length === 0) {
      toast('サンプル単語帳はすでに追加されています');
      return;
    }
    state.groups.push(...toAdd);
    saveState();
    toast(`サンプル単語帳を${toAdd.length}冊追加しました`);
    renderProfile();
  }

  function requestResetData() {
    openConfirm({
      title: 'すべてのデータを削除しますか？',
      message: '単語帳・単語・学習履歴がすべて削除されます。クラウドに同期されているデータも削除され、元に戻すことはできません。',
      confirmLabel: 'すべて削除する',
      iconName: 'trash',
      onConfirm: () => {
        state = { groups: [], lastGroupId: null, sessions: [] };
        saveState();
        ui.study = null;
        ui.homeQuery = '';
        ui.wordQuery = '';
        toast('すべてのデータを削除しました');
        navigate('#/home');
      }
    });
  }

  /* ========================================================================
     Global event handlers
     ======================================================================== */
  function toggleFavorite(id) {
    const g = getGroup(id);
    if (!g) return;
    g.favorite = !g.favorite;
    saveState();
    $$('[data-fav]').forEach(btn => {
      if (btn.dataset.fav !== id) return;
      btn.classList.toggle('is-fav', g.favorite);
      btn.setAttribute('aria-pressed', String(g.favorite));
      btn.setAttribute('aria-label', g.favorite ? 'お気に入りから外す' : 'お気に入りに追加');
    });
    toast(g.favorite ? 'お気に入りに追加しました' : 'お気に入りから外しました');
  }

  function clearHomeSearch() {
    ui.homeQuery = '';
    const input = document.getElementById('home-search');
    if (input) input.value = '';
    renderHomeResults();
    if (input) input.focus();
  }

  function clearWordSearch() {
    ui.wordQuery = '';
    const input = document.getElementById('word-search');
    if (input) input.value = '';
    renderWordList();
    if (input) input.focus();
  }

  function handleClick(e) {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    if (target.closest('[data-modal-backdrop]') && !target.closest('.modal-sheet')) {
      closeModal();
      return;
    }

    const btn = target.closest('button, [data-open-group], [data-go-home], [data-flash-card], [data-back-group]');
    if (!btn) return;

    if (btn.disabled) return;

    if (btn.matches('[data-close-modal]')) {
      closeModal();
      return;
    }

    if (btn.matches('[data-confirm-action]')) {
      const modal = ui.modal;
      const action = modal && modal.type === 'confirm' ? modal.onConfirm : null;
      if (modal) modal.confirmed = true;
      closeModal(false);
      if (typeof action === 'function') action();
      return;
    }

    if (btn.id === 'fab' || btn.matches('[data-new-group]')) {
      openGroupModal();
      return;
    }

    if (btn.matches('[data-open-group]')) {
      const id = btn.dataset.openGroup;
      if (getGroup(id)) {
        ui.wordQuery = '';
        navigate(`#/group/${encodeURIComponent(id)}`);
      }
      return;
    }

    if (btn.matches('[data-fav]')) {
      toggleFavorite(btn.dataset.fav);
      return;
    }

    if (btn.matches('[data-clear-search]')) {
      if (ui.route.name === 'group') clearWordSearch();
      else clearHomeSearch();
      return;
    }

    if (btn.matches('[data-go-home]')) {
      navigate('#/home');
      return;
    }

    if (btn.matches('[data-edit-group]')) {
      openGroupModal(btn.dataset.editGroup);
      return;
    }

    if (btn.matches('[data-delete-group]')) {
      requestDeleteGroup(btn.dataset.deleteGroup);
      return;
    }

    if (btn.matches('[data-add-words]')) {
      const groupId = btn.dataset.groupId || ui.route.id;
      openWordModal(groupId, btn.dataset.addWords === 'csv' ? 'csv' : 'manual');
      return;
    }

    if (btn.matches('[data-open-setup]')) {
      openSetupModal(btn.dataset.openSetup);
      return;
    }

    if (btn.matches('[data-edit-word]')) {
      openWordModal(btn.dataset.groupId, 'manual', btn.dataset.editWord);
      return;
    }

    if (btn.matches('[data-delete-word]')) {
      requestDeleteWord(btn.dataset.groupId, btn.dataset.deleteWord);
      return;
    }

    if (btn.matches('[data-word-tab]')) {
      const m = ui.modal;
      if (!m || m.type !== 'word' || m.editWordId) return;
      m.tab = btn.dataset.wordTab === 'csv' ? 'csv' : 'manual';
      renderModal(`[data-word-tab="${m.tab}"]`);
      return;
    }

    if (btn.matches('[data-pick-category]')) {
      const m = ui.modal;
      if (!m || m.type !== 'group') return;
      m.category = btn.dataset.pickCategory;
      $$('#category-row [data-pick-category]').forEach(c => {
        const on = c.dataset.pickCategory === m.category;
        c.classList.toggle('is-selected', on);
        c.setAttribute('aria-pressed', String(on));
      });
      return;
    }

    if (btn.matches('[data-pick-theme]')) {
      const m = ui.modal;
      if (!m || m.type !== 'group') return;
      m.theme = btn.dataset.pickTheme;
      $$('#theme-row [data-pick-theme]').forEach(s => {
        const on = s.dataset.pickTheme === m.theme;
        s.classList.toggle('is-selected', on);
        s.setAttribute('aria-pressed', String(on));
      });
      updateGroupPreview();
      return;
    }

    if (btn.matches('[data-pick-mode]')) {
      const m = ui.modal;
      if (!m || m.type !== 'setup') return;
      m.mode = btn.dataset.pickMode;
      renderModal(`[data-pick-mode="${m.mode}"]`);
      return;
    }

    if (btn.matches('[data-pick-direction]')) {
      const m = ui.modal;
      if (!m || m.type !== 'setup') return;
      const g = getGroup(m.groupId);
      if (!g) return;
      m.direction = btn.dataset.pickDirection === 'ja-term' ? 'ja-term' : 'term-ja';
      if (m.mode === 'quiz' && !quizAvailable(g, m.direction)) m.mode = 'card';
      renderModal(`[data-pick-direction="${m.direction}"]`);
      return;
    }

    if (btn.matches('[data-pick-scope]')) {
      const m = ui.modal;
      if (!m || m.type !== 'setup') return;
      m.scope = SCOPE_META[btn.dataset.pickScope] ? btn.dataset.pickScope : 'all';
      renderModal(`[data-pick-scope="${m.scope}"]`);
      return;
    }

    if (btn.matches('[data-pick-count]')) {
      const m = ui.modal;
      if (!m || m.type !== 'setup') return;
      const raw = btn.dataset.pickCount;
      m.count = raw === 'all' ? 'all' : Number(raw);
      renderModal(`[data-pick-count="${m.count}"]`);
      return;
    }

    if (btn.id === 'start-study-btn') {
      startStudyFromSetup();
      return;
    }

    if (btn.id === 'csv-import-btn') {
      importCsvWords();
      return;
    }

    if (btn.matches('[data-exit-study]')) {
      requestExitStudy();
      return;
    }

    if (btn.matches('[data-quiz-option]')) {
      const s = ui.study;
      if (!s) return;
      const q = s.questions[s.index];
      if (!q || q.done) return;
      const idx = Number(btn.dataset.quizOption);
      if (q.options && q.options[idx] != null) gradeQuiz(q.options[idx]);
      return;
    }

    if (btn.matches('[data-next-question]')) {
      nextQuestion();
      return;
    }

    if (btn.matches('[data-flash-card]') || btn.matches('[data-reveal-card]')) {
      revealFlash();
      return;
    }

    if (btn.matches('[data-grade]')) {
      gradeCard(btn.dataset.grade === 'yes');
      return;
    }

    if (btn.matches('[data-typing-hint]')) {
      revealTypingHint();
      return;
    }

    if (btn.matches('[data-retry-wrong]')) {
      retryWrongStudy();
      return;
    }

    if (btn.matches('[data-retry-study]')) {
      retryStudy();
      return;
    }

    if (btn.matches('[data-back-group]')) {
      const id = btn.dataset.backGroup;
      ui.study = null;
      navigate(getGroup(id) ? `#/group/${encodeURIComponent(id)}` : '#/home');
      return;
    }

    if (btn.matches('[data-export-data]')) {
      exportData();
      return;
    }

    if (btn.matches('[data-import-data]')) {
      const input = document.getElementById('json-file');
      if (input) input.click();
      return;
    }

    if (btn.matches('[data-restore-samples]')) {
      restoreSamples();
      return;
    }

    if (btn.matches('[data-reset-data]')) {
      requestResetData();
      return;
    }

    if (btn.matches('[data-goto-profile]')) {
      navigate('#/profile');
      return;
    }

    if (btn.matches('[data-copy-id]')) {
      copyLoginId();
      return;
    }

    if (btn.matches('[data-sync-now]')) {
      manualSync(btn);
      return;
    }

    if (btn.matches('[data-logout]')) {
      requestLogout();
      return;
    }

    if (btn.matches('[data-boot-retry]')) {
      retryBoot();
    }
  }

  function handleInput(e) {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;

    if (t.id === 'home-search') {
      ui.homeQuery = t.value;
      renderHomeResults();
      return;
    }

    if (t.id === 'word-search') {
      ui.wordQuery = t.value;
      renderWordList();
      return;
    }

    if (t.id === 'group-title' && ui.modal && ui.modal.type === 'group') {
      ui.modal.title = t.value;
      clearFieldError(t);
      updateGroupPreview();
      return;
    }

    if (t.id === 'group-desc' && ui.modal && ui.modal.type === 'group') {
      ui.modal.description = t.value;
      return;
    }

    if (t.id === 'csv-text' && ui.modal && ui.modal.type === 'word') {
      ui.modal.csv.raw = t.value;
      updateCsvPreviewUI();
      return;
    }

    if (t.id === 'typing-input' && ui.study) {
      const q = ui.study.questions[ui.study.index];
      if (q) q.typed = t.value;
      return;
    }

    if (t.id === 'word-term' || t.id === 'word-meaning') {
      clearFieldError(t);
      return;
    }

    if (t.id === 'login-id') {
      clearFieldError(t);
      showLoginFormError('');
    }
  }

  function handleChange(e) {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;

    if (t.id === 'csv-file' && t instanceof HTMLInputElement) {
      const file = t.files && t.files[0];
      t.value = '';
      if (file) handleCsvFile(file);
      return;
    }

    if (t.id === 'json-file' && t instanceof HTMLInputElement) {
      const file = t.files && t.files[0];
      t.value = '';
      if (file) importDataFile(file);
    }
  }

  function handleSubmit(e) {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === 'group-form') {
      e.preventDefault();
      submitGroupForm(form);
    } else if (form.id === 'word-form') {
      e.preventDefault();
      submitWordForm(form);
    } else if (form.id === 'typing-form') {
      e.preventDefault();
      submitTyping();
    } else if (form.id === 'login-form') {
      e.preventDefault();
      submitLogin(form);
    }
  }

  function handleDragOver(e) {
    const dz = e.target instanceof Element ? e.target.closest('#csv-dropzone') : null;
    if (!dz) return;
    e.preventDefault();
    dz.classList.add('is-drag');
  }

  function handleDragLeave(e) {
    const dz = e.target instanceof Element ? e.target.closest('#csv-dropzone') : null;
    if (!dz) return;
    if (e.relatedTarget instanceof Node && dz.contains(e.relatedTarget)) return;
    dz.classList.remove('is-drag');
  }

  function handleDrop(e) {
    const dz = e.target instanceof Element ? e.target.closest('#csv-dropzone') : null;
    if (!dz) return;
    e.preventDefault();
    dz.classList.remove('is-drag');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleCsvFile(file);
  }

  function trapFocus(e) {
    if (e.key !== 'Tab' || !ui.modal) return;
    const sheet = modalRoot.querySelector('.modal-sheet');
    if (!sheet) return;
    const focusables = $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', sheet)
      .filter(el => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement);
    if (focusables.length === 0) {
      e.preventDefault();
      sheet.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function handleKeydown(e) {
    if (ui.modal) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      trapFocus(e);
      return;
    }

    const s = ui.study;
    if (!s || s.phase !== 'question') return;
    const active = document.activeElement;
    const isTypingField = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');

    if (s.mode === 'card') {
      const q = s.questions[s.index];
      if (!q) return;
      if ((e.key === 'Enter' || e.key === ' ') && active && active.matches && active.matches('[data-flash-card]')) {
        e.preventDefault();
        if (!q.revealed) revealFlash();
        return;
      }
      if (q.revealed) {
        if (e.key === 'ArrowLeft' || e.key === '1') { e.preventDefault(); gradeCard(false); }
        else if (e.key === 'ArrowRight' || e.key === '2') { e.preventDefault(); gradeCard(true); }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (!active || !active.closest || !active.closest('button')) {
          e.preventDefault();
          revealFlash();
        }
      }
      return;
    }

    if (s.mode === 'quiz' && !isTypingField) {
      const q = s.questions[s.index];
      if (!q) return;
      if (!q.done && /^[1-4]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (q.options && q.options[idx] != null) {
          e.preventDefault();
          gradeQuiz(q.options[idx]);
        }
      } else if (q.done && e.key === 'Enter') {
        e.preventDefault();
        nextQuestion();
      }
    }
  }

  function handleHashChange() {
    if (ui.modal) closeModalSilent();
    renderRoute();
  }

  /* ========================================================================
     Init
     ======================================================================== */
  async function init() {
    $$('[data-icon]').forEach(el => {
      const name = el.dataset.icon;
      el.innerHTML = icon(name, name === 'plus' ? 24 : 21);
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('drop', handleDrop);
    window.addEventListener('hashchange', handleHashChange);

    // Cloud sync lifecycle hooks
    window.addEventListener('online', () => {
      if (!session) return;
      if (sync.dirty) pushNow().catch(() => {});
      else pullNow().catch(() => {});
    });
    window.addEventListener('offline', () => {
      if (session) setSyncStatus('offline');
    });
    window.addEventListener('pagehide', flushOnLeave);
    document.addEventListener('visibilitychange', () => {
      if (!session) return;
      if (document.hidden) { flushOnLeave(); return; }
      if (sync.dirty) pushNow().catch(() => {});
      else pullNow().catch(() => {});
    });
    window.addEventListener('focus', () => {
      if (!session || document.hidden || ui.study || ui.modal) return;
      if (sync.dirty) pushNow().catch(() => {});
      else pullNow().catch(() => {});
    });
    window.setInterval(() => {
      if (!session || document.hidden || !navigator.onLine) return;
      if (ui.study || ui.modal) return;
      if (sync.dirty) pushNow().catch(() => {});
      else pullNow().catch(() => {});
    }, 20000);

    if (session) {
      loadSyncMeta();
      if (readLocalStateRaw()) {
        booted = true;
        setAuthMode(false);
        initialSyncing = true;
        routeInitialHash();
        renderRoute();
        // Pull the latest cloud state before any local change is pushed,
        // so stale cache on this device cannot overwrite newer data.
        let initialOk = false;
        if (sync.dirty) initialOk = await pushNow();
        else initialOk = (await pullNow({ force: true })).ok;
        initialSyncing = false;
        if (bootLocalTouched) {
          bootLocalTouched = false;
          // Only propagate the view change after a successful sync; if we are
          // offline, wait for the next real edit so a stale cache cannot win.
          if (initialOk && !sync.dirty) schedulePush();
        }
        return;
      }
      renderBootView('loading');
      const ok = await bootFromCloud();
      if (!ok) {
        bootFailed = true;
        renderBootView('error');
        return;
      }
      booted = true;
      setAuthMode(false);
    }

    routeInitialHash();
    renderRoute();

    if (session) {
      if (sync.dirty) pushNow().catch(() => {});
      else pullNow({ force: true }).catch(() => {});
    }
  }

  init();
})();
