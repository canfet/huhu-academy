/* 虎虎學堂 — 前端主程式
 * 題目從 Apps Script（Google 試算表）讀取，讀不到時用 data/content.json。
 * 帳號：暱稱 + 4 位數密碼。進度先存在瀏覽器，再同步到雲端。
 */
'use strict';
const CFG = window.HUHU_CONFIG || {};
/* 畫面主題：auto 跟著手機、light 淺色、dark 深色 */
let THEME = (() => { try { return localStorage.getItem('huhu-theme') || 'auto'; } catch (e) { return 'auto'; } })();
function applyTheme() { const r = document.documentElement; if (THEME === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', THEME); }
function setTheme(t) { THEME = t; try { localStorage.setItem('huhu-theme', t); } catch (e) { } applyTheme(); render(); }
applyTheme();
/* 作答音效（Web Audio API 合成，不需額外音檔） */
let SFX = (() => { try { return localStorage.getItem('huhu-sfx') !== '0'; } catch (e) { return true; } })();
let _ac = null;
function setSfx(on) { SFX = !!on; try { localStorage.setItem('huhu-sfx', SFX ? '1' : '0'); } catch (e) { } if (SFX) sfx('pair'); render(); }
function sfx(kind) {
  if (!SFX) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!_ac) _ac = new AC();
    if (_ac.state === 'suspended') _ac.resume().catch(() => { });
    const now = _ac.currentTime;
    const tone = (freq, start, dur, vol = 0.14, type = 'triangle') => {
      const o = _ac.createOscillator(), g = _ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(vol, now + start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      o.connect(g); g.connect(_ac.destination);
      o.start(now + start); o.stop(now + start + dur + 0.02);
    };
    if (kind === 'ok') { tone(523.25, 0, 0.11, 0.14); tone(659.25, 0.09, 0.16, 0.15); }
    else if (kind === 'bad') { tone(280, 0, 0.12, 0.12); tone(220, 0.1, 0.16, 0.11); }
    else if (kind === 'pair') { tone(783.99, 0, 0.09, 0.1); }
    else if (kind === 'done') { tone(523.25, 0, 0.1, 0.13); tone(659.25, 0.09, 0.1, 0.13); tone(783.99, 0.18, 0.11, 0.14); tone(1046.5, 0.28, 0.24, 0.16); }
  } catch (e) { }
}
async function copyText(text, btn) {
  let ok = false;
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) { }
  if (!ok) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;left:-9999px;font-size:16px';
      document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); document.body.removeChild(ta);
    } catch (e) { }
  }
  if (btn && ok) {
    const prev = btn.dataset.orig || btn.textContent;
    btn.dataset.orig = prev; btn.textContent = '已複製！';
    clearTimeout(btn._ct); btn._ct = setTimeout(() => { btn.textContent = prev; }, 1800);
  }
}
/* 伺服器網址不寫在網站上：每台裝置第一次用「連線碼」連線後，存在這台裝置裡。 */
const GAS_RE = /^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]{20,200})\/exec$/;
function codeToUrl(code) {
  code = String(code || '').trim().replace(/\s/g, '');
  const m = code.match(/[#&]c=([A-Za-z0-9_-]+)/); if (m) code = m[1];
  if (GAS_RE.test(code)) return code;
  if (/^[A-Za-z0-9_-]{20,200}$/.test(code)) return `https://script.google.com/macros/s/${code}/exec`;
  return '';
}
let API = (CFG.apiUrl || '').trim() || (() => { try { return localStorage.getItem('huhu-api') || ''; } catch (e) { return ''; } })();
const app = document.getElementById('app');

/* ---------- 小工具 ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => String(s).replace(/(\d+)\/(\d+)/g, '<span class="frac"><i>$1</i><i>$2</i></span>');
const jsq = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const isTyping = () => { const el = document.activeElement; return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'); };
function cleanName(s) {
  s = String(s || '').trim().replace(/\s+/g, ' ');
  return s.length >= 1 && s.length <= 12 && /^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(s) ? s : '';
}
function dkey(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return dkey(d); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } },
};
const GRADES = ['小三', '小四', '小五', '小六', '國一', '國二', '國三', '成人'];
const SUBJECTS = {
  en: { name: '英文', short: '英', color: 'var(--en)' },
  ma: { name: '數學', short: '數', color: 'var(--ma)' },
  sc: { name: '自然', short: '自', color: 'var(--sc)' },
  ch: { name: '國文', short: '國', color: 'var(--ch)' },
  hi: { name: '歷史', short: '史', color: 'var(--hi)' },
  so: { name: '社會', short: '社', color: 'var(--so)' },
};
const ORDER = ['ch', 'en', 'ma', 'sc', 'hi', 'so'];
/* 國中二、三年級的自然科叫「理化」 */
const subjName = (k, g = (typeof S !== 'undefined' ? S.grade : 0)) => k === 'sc' && g >= 5 && g <= 6 ? '理化' : SUBJECTS[k].name;
const subjShort = (k) => k === 'sc' && S.grade >= 5 && S.grade <= 6 ? '理' : SUBJECTS[k].short;
/* 「國小三到六年級」→ [0,3]；「國中二年級」→ [5,5]；「成人」→ [7,7]（0 = 小三 … 6 = 國三, 7 = 成人） */
function gradeRange(text) {
  const s = String(text || '');
  if (s.includes('成人')) return [7, 7];
  const N = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6 }, out = []; let pre = '國小';
  for (const m of s.matchAll(/(國小|國中)?([一二三四五六])/g)) { if (m[1]) pre = m[1]; out.push(pre === '國中' ? N[m[2]] + 3 : N[m[2]] - 3); }
  const v = out.filter(x => x >= 0 && x <= 6);
  return v.length ? [Math.min(...v), Math.max(...v)] : [0, 6];
}
let showAll = (() => { try { return localStorage.getItem('huhu-all') === '1'; } catch (e) { return false; } })();
function setShowAll(v) { showAll = v; try { localStorage.setItem('huhu-all', v ? '1' : '0'); } catch (e) { } render(); }
const inGrade = u => showAll || (u.range[0] <= S.grade && S.grade <= u.range[1]);
const TYPE = { mc: '選擇題', listen: '聽音選圖', spell: '拼出單字', fill: '填空', line: '數線', match: '配對' };

/* ---------- 圖 ---------- */
function cat(mood = 'happy', size = 96, cls = '') {
  const eyes = mood === 'joy'
    ? '<path d="M38 64 Q45 55 52 64" stroke="#2A1A0E" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 64 Q75 55 82 64" stroke="#2A1A0E" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : '<circle cx="45" cy="63" r="7" fill="#2A1A0E"/><circle cx="75" cy="63" r="7" fill="#2A1A0E"/><circle cx="47.5" cy="60.5" r="2.4" fill="#fff"/><circle cx="77.5" cy="60.5" r="2.4" fill="#fff"/>';
  const mouth = mood === 'sad'
    ? '<path d="M52 90 Q60 83 68 90" stroke="#2A1A0E" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : '<path d="M51 84 Q55.5 91 60 85 Q64.5 91 69 84" stroke="#2A1A0E" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  return `<svg class="cat ${cls}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
  <path d="M20 54 L27 12 L54 34 Z" fill="#E9A458" stroke="#6B4423" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M100 54 L93 12 L66 34 Z" fill="#E9A458" stroke="#6B4423" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M28 22 L31 40 L44 32 Z" fill="#3A2614"/><path d="M92 22 L89 40 L76 32 Z" fill="#3A2614"/>
  <ellipse cx="60" cy="67" rx="45" ry="38" fill="#E9A458" stroke="#6B4423" stroke-width="2.5"/>
  <path d="M60 31 V49" stroke="#6B4423" stroke-width="4" stroke-linecap="round"/>
  <path d="M42 53 Q38 43 41 34" stroke="#6B4423" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M78 53 Q82 43 79 34" stroke="#6B4423" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M51 55 Q47 43 51 31" stroke="#FFF8EE" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M69 55 Q73 43 69 31" stroke="#FFF8EE" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="24" cy="70" r="3.2" fill="#6B4423"/><circle cx="30" cy="81" r="3.2" fill="#6B4423"/><circle cx="96" cy="70" r="3.2" fill="#6B4423"/><circle cx="90" cy="81" r="3.2" fill="#6B4423"/><circle cx="36" cy="92" r="2.6" fill="#6B4423"/><circle cx="84" cy="92" r="2.6" fill="#6B4423"/>
  <ellipse cx="60" cy="84" rx="21" ry="14" fill="#FFF6EA"/>
  ${eyes}
  <path d="M54.5 75 H65.5 L60 81 Z" fill="#E7788A"/>
  ${mouth}
  <path d="M38 82 L18 79 M38 87 L19 90 M82 82 L102 79 M82 87 L101 90" stroke="#6B4423" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;
}
const ICON = {
  fire: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.2 1-3.6 2-4.6.3 1.6 1 2.6 2 2.6-.5-3 .2-6 1-9z" fill="currentColor"/></svg>',
  bolt: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="var(--gold)"/></svg>',
  heart: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="currentColor"/></svg>',
  speaker: '<svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  learn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
  rank: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M5 20v-6h4v6M10 20V8h4v12M15 20v-9h4v9" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg>',
  battle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l9 9M4 4h4M4 4v4M20 4l-9 9M20 4h-4M20 4v4M7 14l-3 3 3 3 3-3M17 14l3 3-3 3-3-3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  parent: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" fill="currentColor"/><circle cx="17" cy="10" r="2.6" fill="currentColor"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0zM14.5 20a4.5 4.5 0 0 1 7.5-3.4V20z" fill="currentColor"/></svg>',
  lock: '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>',
  check: '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  volOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  volOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
};
const star = (on, cls = 'star') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on ? 'var(--gold)' : 'var(--line)'}"/></svg>`;
function fbar(n, d) { let s = `<svg viewBox="0 0 ${d * 52 + 4} 56" class="fbar" role="img" aria-label="分數長條圖">`; for (let i = 0; i < d; i++)s += `<rect x="${2 + i * 52}" y="2" width="52" height="52" rx="4" class="${i < n ? 'fb-on' : 'fb-off'}"/>`; return s + '</svg>'; }
function bulb(x, y, broken) { return `<circle cx="${x}" cy="${y}" r="15" class="c-bg c-s"/><path d="M${x - 8} ${y + 5} q4 -12 8 0 q4 -12 8 0" class="c-s" fill="none" stroke-width="2"/>` + (broken ? `<path d="M${x - 12} ${y - 12} L${x + 12} ${y + 12} M${x + 12} ${y - 12} L${x - 12} ${y + 12}" class="c-x"/>` : ''); }
function batt(x, y) { return `<rect x="${x - 16}" y="${y - 12}" width="32" height="24" class="c-bg2"/><line x1="${x - 16}" y1="${y - 5}" x2="${x + 16}" y2="${y - 5}" class="c-s"/><line x1="${x - 8}" y1="${y + 5}" x2="${x + 8}" y2="${y + 5}" class="c-s" style="stroke-width:7"/><text x="${x - 30}" y="${y - 1}" class="c-t">+</text><text x="${x - 28}" y="${y + 16}" class="c-t">−</text>`; }
function sw(x, y, open) { return `<rect x="${x - 17}" y="${y - 16}" width="34" height="22" class="c-bg2"/><circle cx="${x - 14}" cy="${y}" r="4" class="c-dot"/><circle cx="${x + 14}" cy="${y}" r="4" class="c-dot"/>` + (open ? `<line x1="${x - 14}" y1="${y}" x2="${x + 11}" y2="${y - 15}" class="c-s"/>` : `<line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" class="c-s"/>`); }
function circuit(o) {
  let s = '<svg viewBox="0 0 260 170" class="circ" role="img" aria-label="電路圖">';
  if (o.k === 'series') {
    s += '<rect x="40" y="30" width="180" height="110" class="c-s" fill="none"/>' + batt(40, 85);
    (o.n === 2 ? [100, 160] : [130]).forEach((x, i) => s += bulb(x, 30, o.broken === i));
    if (o.sw) s += sw(130, 140, o.sw === 'open');
  } else {
    s += '<path d="M40 30 H220 V140 H40 Z M150 30 V140" class="c-s" fill="none"/>' + batt(40, 85) + bulb(150, 85, o.broken === 0) + bulb(220, 85, o.broken === 1);
    if (o.sw) s += sw(95, 30, o.sw === 'open');
  }
  return s + '</svg>';
}
/* 圖片代碼：emoji:🍎 ／ bar:3/4 ／ circuit:series:2:open:0 ／ https://圖片網址 */
function pic(code) {
  code = String(code || '').trim();
  if (!code) return '';
  if (code.startsWith('emoji:')) return `<span class="emo" role="img">${esc(code.slice(6))}</span>`;
  let m = code.match(/^bar:(\d+)\/(\d+)$/);
  if (m && +m[2] > 0 && +m[2] <= 12) return fbar(+m[1], +m[2]);
  m = code.match(/^circuit:(series|parallel):(\d|-):(open|closed|-):(\d|-)$/);
  if (m) return circuit({ k: m[1], n: m[2] === '2' ? 2 : 1, sw: m[3] === '-' ? null : m[3], broken: m[4] === '-' ? null : +m[4] });
  if (/^https:\/\/[^\s"'<>]+$/.test(code)) return `<img src="${esc(code)}" alt="題目圖片">`;
  return '';
}

/* ---------- 題庫 ---------- */
let UNITS = [], QBY = {}, QID = {}, ADULT_VOCAB = null;
const split = s => String(s || '').split('|').map(x => x.trim()).filter(Boolean);
function toQ(r) {
  const q = { id: String(r.id), t: r.type, p: String(r.prompt || ''), e: String(r.explain || ''), pic: pic(r.pic) };
  const opts = split(r.options);
  switch (r.type) {
    case 'mc': case 'listen':
      q.a = String(r.answer).trim(); q.o = opts; if (!q.a || !opts.length) return null;
      if (r.type === 'listen') { q.say = String(r.extra || '').trim(); if (!q.say) return null; }
      break;
    case 'spell':
      q.w = String(r.answer).toUpperCase().replace(/[^A-Z]/g, ''); q.x = String(r.extra || '').toUpperCase().replace(/[^A-Z]/g, '');
      if (!q.w) return null; break;
    case 'fill': q.a = String(r.answer).trim(); if (!q.a) return null; break;
    case 'line': { const m = String(r.answer).trim().match(/^(\d+)\/(\d+)$/); if (!m || +m[1] < 1 || +m[1] >= +m[2] || +m[2] > 20) return null; q.k = +m[1]; q.d = +m[2]; break; }
    case 'match':
      q.pairs = split(r.extra).map(s => { const i = s.indexOf('='); return i < 0 ? null : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }).filter(p => p && p[0] && p[1]);
      if (q.pairs.length < 2) return null; break;
    default: return null;
  }
  return q;
}
/* 成人英文（Oxford 3000 & 5000 by CEFR）：由 data/adult_en.json 固定亂數種子產生，各裝置題號完全一致 */
const CEFR_META = [
  { code: 'A1', label: 'A1 基礎單字', units: 3 },
  { code: 'A2', label: 'A2 初級單字', units: 3 },
  { code: 'B1', label: 'B1 中級單字', units: 3 },
  { code: 'B2', label: 'B2 中高級單字', units: 5 },
  { code: 'C1', label: 'C1 高級單字', units: 5 },
];
function seededRng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function cleanIpa(w, ipa) {
  ipa = String(ipa || '').trim();
  if (!ipa || ipa.includes('\\')) return '';
  if (ipa === '/' + w + '/' && (w.includes(' ') || w.includes('-') || w.length >= 5)) return '';
  return ipa;
}
function zhTokens(s) {
  return String(s || '').replace(/（[^）]*）/g, '').split(/[、，,；;]/).map(x => x.trim()).filter(Boolean);
}
function sameMeaning(a, b) {
  if (a === b) return true;
  const ta = zhTokens(a), tb = zhTokens(b);
  return ta.some(x => tb.includes(x));
}
function appendAdultEn() {
  if (!ADULT_VOCAB || !ADULT_VOCAB.levels) return;
  UNITS = UNITS.filter(u => !u.adult);
  const EXTRA_LETTERS = 'AEIOURSTLNCDMPBGH';
  CEFR_META.forEach((meta, ci) => {
    const raw = ADULT_VOCAB.levels[meta.code];
    if (!Array.isArray(raw) || !raw.length) return;
    const rng = seededRng(202600 + ci * 9973);
    const byPos = {};
    for (const row of raw) (byPos[row[2]] ||= []).push(row);
    const pickDistractors = (item, fieldIdx) => {
      const [w, , pos, zh] = item;
      const pools = [byPos[pos] || [], raw];
      const chosen = [], vals = [];
      for (const pool of pools) {
        if (!pool.length) continue;
        let tries = 0;
        while (chosen.length < 3 && tries < 80) {
          tries++;
          const cand = pool[Math.floor(rng() * pool.length)];
          if (cand[0] === w || sameMeaning(cand[3], zh)) continue;
          const v = cand[fieldIdx];
          if (vals.includes(v) || chosen.some(c => c[0] === cand[0] || sameMeaning(c[3], cand[3]))) continue;
          chosen.push(cand); vals.push(v);
        }
      }
      return vals;
    };
    const explainOf = item => {
      const [w, ipaRaw, pos, zh, src] = item, ipa = cleanIpa(w, ipaRaw);
      return `${w}${ipa ? ' ' + ipa : ''} (${pos})：${zh}（Oxford ${src || 3000}・${meta.code}）`;
    };
    const allLevels = [];
    const CHUNK = 15;
    for (let start = 0; start < raw.length; start += CHUNK) {
      const slice = raw.slice(start, start + CHUNK);
      allLevels.push(slice);
    }
    const perUnit = Math.ceil(allLevels.length / meta.units);
    for (let ui = 0; ui < meta.units; ui++) {
      const lvSlices = allLevels.slice(ui * perUnit, (ui + 1) * perUnit);
      if (!lvSlices.length) continue;
      const uid = `en-${meta.code.toLowerCase()}-${ui + 1}`;
      const firstWord = lvSlices[0][0][0], lastSlice = lvSlices[lvSlices.length - 1], lastWord = lastSlice[lastSlice.length - 1][0];
      const letterSpan = `${firstWord[0].toUpperCase()}–${lastWord[0].toUpperCase()}`;
      const unitLevels = lvSlices.map((chunk, li) => {
        const qs = []; let qn = 0;
        const addQ = q => { q.id = `${uid}-${li + 1}-${++qn}`; qs.push(q); QID[q.id] = { q, unit: uid }; };
        const en2zh = item => {
          const [w, ipaRaw, pos, zh] = item, ipa = cleanIpa(w, ipaRaw);
          addQ({ t: 'mc', p: `${w}${ipa ? '  ' + ipa : ''}（${pos}）`, a: zh, o: pickDistractors(item, 3), say: w, showSpeak: true, e: explainOf(item), pic: '' });
        };
        const zh2en = item => {
          const [w, , pos, zh] = item;
          addQ({ t: 'mc', p: `「${zh}」（${pos}）的英文是？`, a: w, o: pickDistractors(item, 0), say: w, e: explainOf(item), pic: '' });
        };
        const listenQ = item => {
          const [w, , pos, zh] = item;
          addQ({ t: 'listen', p: `聽發音，選出正確的意思（${pos}）`, a: zh, o: pickDistractors(item, 3), say: w, e: explainOf(item), pic: '' });
        };
        const spellQ = item => {
          const [w, ipaRaw, pos, zh] = item, ipa = cleanIpa(w, ipaRaw);
          if (!/^[A-Za-z]{3,10}$/.test(w)) return zh2en(item);
          const up = w.toUpperCase();
          let x = '';
          for (let k = 0; k < 2; k++) x += EXTRA_LETTERS[Math.floor(rng() * EXTRA_LETTERS.length)];
          addQ({ t: 'spell', p: `拼出「${zh}」（${pos}${ipa ? '・' + ipa : ''}）`, w: up, x, e: explainOf(item), pic: '' });
        };
        const matchQ = items => {
          const pairs = [], leftovers = [];
          for (const it of items) {
            if (pairs.some(p => p[0] === it[0] || sameMeaning(p[1], it[3]))) leftovers.push(it);
            else pairs.push([it[0], it[3]]);
          }
          if (pairs.length >= 2) {
            addQ({ t: 'match', p: '把英文單字和中文意思配成一對', pairs, e: `本組共配對 ${pairs.length} 個 ${meta.code} 單字。`, pic: '' });
            leftovers.forEach(en2zh);
          } else items.forEach(en2zh);
        };
        if (chunk[0]) en2zh(chunk[0]);
        if (chunk[1]) listenQ(chunk[1]);
        if (chunk[2]) zh2en(chunk[2]);
        if (chunk.length > 3) matchQ(chunk.slice(3, 7));
        if (chunk[7]) en2zh(chunk[7]);
        if (chunk[8]) spellQ(chunk[8]);
        if (chunk[9]) listenQ(chunk[9]);
        if (chunk[10]) zh2en(chunk[10]);
        if (chunk.length > 11) matchQ(chunk.slice(11));
        const aW = chunk[0][0], zW = chunk[chunk.length - 1][0];
        return { title: `${aW} – ${zW}`, qs };
      });
      UNITS.push({ id: uid, subject: 'en', name: `${meta.label}（${ui + 1}）${letterSpan}`, grade: `成人・CEFR ${meta.code}`, range: [7, 7], levels: unitLevels, adult: true });
    }
  });
}
function buildContent(c) {
  const units = (c.units || []).filter(u => SUBJECTS[u.subject]);
  units.sort((a, b) => ORDER.indexOf(a.subject) - ORDER.indexOf(b.subject) || (+a.order || 0) - (+b.order || 0));
  QBY = {}; QID = {};
  for (const r of c.questions || []) {
    const q = toQ(r); if (!q) continue;
    const lv = (+r.level || 1) - 1;
    ((QBY[r.unit] ||= [])[lv] ||= []).push(q);
    QID[q.id] = { q, unit: r.unit };
  }
  UNITS = units.map(u => {
    const names = split(u.levels);
    const levels = (QBY[u.unit] || []).map((qs, i) => qs && qs.length ? { title: names[i] || `第 ${i + 1} 關`, qs } : null).filter(Boolean);
    return { id: u.unit, subject: u.subject, name: u.name, grade: u.grade, range: gradeRange(u.grade), levels };
  }).filter(u => u.levels.length);
  appendAdultEn();
}
const unitsOf = s => UNITS.filter(u => u.subject === s);
const visibleUnitsOf = s => unitsOf(s).filter(inGrade);
const unitById = id => UNITS.find(u => u.id === id);

/* ---------- 連線 ---------- */
async function api(action, data = {}, opts = {}) {
  if (!API) throw new Error('offline');
  const body = JSON.stringify({ action, ...data });
  const keepalive = !!(opts && opts.keepalive && body.length < 60000);
  const ctl = keepalive ? null : new AbortController();
  const t = ctl ? setTimeout(() => ctl.abort(), 45000) : null;
  let res, text;
  try {
    const req = { method: 'POST', body, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' };
    if (ctl) req.signal = ctl.signal;
    if (keepalive) req.keepalive = true;
    res = await fetch(API, req);
    text = await res.text();
  } catch (e) {
    console.warn('[huhu] fetch failed', action, e);
    return { ok: false, error: e.name === 'AbortError' ? 'timeout' : 'network' };
  } finally { if (t) clearTimeout(t); }
  try { return JSON.parse(text); }
  catch (e) { console.warn('[huhu] non-JSON reply', action, res.status, text.slice(0, 300)); return { ok: false, error: 'not_json', status: res.status }; }
}
const ERR = {
  bad_name: '暱稱要 1 到 12 個字，只能用中文、英文、數字、空格、- 或 _。',
  bad_pin: '密碼要剛好 4 個數字。',
  name_taken: '這個暱稱已經有人用了，換一個試試看。',
  bad_invite: '邀請碼不對，請確認後再試。',
  bad_login: '暱稱或密碼不對。',
  locked: '密碼錯太多次了，請 15 分鐘後再試。',
  busy: '現在使用的人太多，請稍等一下再試。',
  busy_register: '這一小時註冊的人太多了，請晚一點再試。',
  closed: '目前暫停註冊新帳號。',
  maintenance: '系統維護中，進度會先存在這台裝置。',
  bad_pow: '驗證失敗，請重新整理頁面再試一次。',
  network: '連不上伺服器，請確認網路後再試。',
  timeout: '伺服器回應太慢（超過 45 秒），請再試一次。',
  not_json: '伺服器沒有正常回應，可能是 Apps Script 部署設定有問題（存取權要選「所有人」）。',
  server: '伺服器發生錯誤，請稍後再試。',
  auth: '登入已過期，請重新登入。',
  slow_down: '操作太快了，請稍等一下。',
  unknown_action: '伺服器版本太舊，請更新 Apps Script 並部署新版本。',
};
const errMsg = (r) => (r && (ERR[r.error] || (r.error ? `發生錯誤（${r.error}）` : ''))) || ERR.network;
/* 防機器人：找出讓雜湊值開頭為 000 的數字（一般手機約 1 秒內） */
async function proofOfWork(name, prefix) {
  const ts = Date.now(), enc = new TextEncoder();
  for (let n = 0; n < 5e6; n++) {
    const buf = await crypto.subtle.digest('SHA-256', enc.encode(`${name}|${ts}|${n}`));
    const hex = Array.from(new Uint8Array(buf).slice(0, 4), b => b.toString(16).padStart(2, '0')).join('');
    if (hex.startsWith(prefix)) return { ts, nonce: String(n) };
  }
  throw new Error('pow');
}

/* ---------- 狀態 ---------- */
function blank() { return { started: false, name: '', grade: 0, goal: 50, xp: 0, streak: 0, last: '', days: {}, prog: {}, subj: {}, mist: {}, badges: [], demo: false, _rev: 0, _dirty: false, _chg: 0 }; }
let SESSION = store.get('huhu-session'); // {token, uid, name}
const localKey = () => 'huhu-v2:' + (SESSION ? SESSION.uid : 'guest');
function loadLocal() { const j = store.get(localKey()); return j && j.started ? Object.assign(blank(), j) : blank(); }
function save() { store.set(localKey(), S); }
let S = loadLocal();
let CONFIG = { inviteRequired: false, powPrefix: '000' };
let SYNC = API ? 'ok' : 'local'; // ok | wait | bad | local | auth
function touch() { S._dirty = true; S._chg++; save(); scheduleSync(); }

function pickData(s) { const { started, demo, _rev, _dirty, _chg, ...d } = s; return d; }
function merge(a, b) {
  b = Object.assign(blank(), b || {});
  const out = Object.assign(blank(), a);
  out.xp = Math.max(a.xp || 0, b.xp || 0);
  if ((b.last || '') > (a.last || '')) { out.last = b.last; out.streak = b.streak; }
  else if (b.last === a.last) out.streak = Math.max(a.streak || 0, b.streak || 0);
  out.days = { ...b.days }; for (const [k, v] of Object.entries(a.days || {})) if (!out.days[k] || (v.xp || 0) >= (out.days[k].xp || 0)) out.days[k] = v;
  out.prog = { ...b.prog }; for (const [k, v] of Object.entries(a.prog || {})) { const o = out.prog[k] || []; out.prog[k] = Array.from({ length: Math.max(o.length, v.length) }, (_, i) => Math.max(o[i] || 0, v[i] || 0)); }
  out.subj = {}; for (const k of new Set([...ORDER, ...Object.keys(a.subj || {}), ...Object.keys(b.subj || {})])) { const x = (a.subj || {})[k] || { c: 0, t: 0 }, y = (b.subj || {})[k] || { c: 0, t: 0 }; out.subj[k] = x.t >= y.t ? x : y; }
  out.mist = { ...b.mist }; for (const [k, v] of Object.entries(a.mist || {})) out.mist[k] = Math.max(v, out.mist[k] || 0);
  out.badges = [...new Set([...(b.badges || []), ...(a.badges || [])])];
  return out;
}
let syncTimer = null, syncing = false;
function scheduleSync(ms = 1500) { if (!API || !SESSION) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, ms); }
async function sync(opts = {}) {
  if (!API || !SESSION || syncing || !S._dirty || SYNC === 'auth') return;
  clearTimeout(syncTimer);
  syncing = true; setSync('wait');
  const chg = S._chg;
  try {
    let r = await api('save', { token: SESSION.token, baseRev: S._rev, data: pickData(S) }, opts);
    if (r && !r.ok && r.error === 'conflict') {
      S = Object.assign(merge(S, r.data), { started: true, _rev: r.rev, _dirty: true, _chg: S._chg });
      r = await api('save', { token: SESSION.token, baseRev: S._rev, data: pickData(S) }, opts);
    }
    if (r && r.ok) { S._rev = r.rev; if (S._chg === chg) S._dirty = false; save(); setSync('ok'); }
    else if (r && r.error === 'auth') setSync('auth');
    else setSync('bad');
  } catch (e) { setSync('bad'); }
  finally { syncing = false; if (S._dirty && SYNC === 'ok') scheduleSync(); }
}
function setSync(s) { SYNC = s; const el = document.getElementById('sync'); if (el) el.outerHTML = syncBadge(); }
function syncBadge() {
  if (!SESSION) return '<span id="sync" class="sync"><i></i>只存在這台裝置</span>';
  const m = { ok: ['ok', '已同步'], wait: ['wait', '同步中'], bad: ['bad', '離線，稍後同步'], auth: ['bad', '請重新登入'], local: ['', '只存在這台裝置'] }[SYNC] || ['', ''];
  return `<span id="sync" class="sync ${m[0]}"><i></i>${m[1]}</span>`;
}
window.addEventListener('online', () => scheduleSync(200));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { if (S._dirty) sync({ keepalive: true }); }
  else if (document.visibilityState === 'visible') {
    if (S._dirty) scheduleSync(200);
    if (B && B.room && ['room', 'lesson', 'bresult'].includes(view)) pollRoom();
  }
});
window.addEventListener('pagehide', () => { if (S._dirty) sync({ keepalive: true }); });
setInterval(() => { if (S._dirty) scheduleSync(0); }, 60000);

async function adoptServer(r, live) {
  // r: {profile, rev, data}。live = 開啟網頁時背景讀取：這段時間學生可能已經答完題、甚至已經存檔，
  // 所以要拿「現在畫面上的進度」來合併，不能直接用伺服器的舊資料蓋掉。
  const cur = live && S.started ? S : loadLocal();
  if (r.data && cur.started) {
    const newer = (cur._rev || 0) > (r.rev || 0);
    S = Object.assign(merge(cur, r.data), { started: true, _rev: Math.max(r.rev || 0, cur._rev || 0), _dirty: !!cur._dirty, _chg: (cur._chg || 0) + 1 });
    if (!cur._dirty && (r.rev || 0) > (cur._rev || 0)) {
      if (r.data.grade !== undefined) S.grade = r.data.grade;
      if (r.data.goal !== undefined) S.goal = r.data.goal;
    }
    if (newer) S._dirty = cur._dirty; // 伺服器回來的是比較舊的版本，什麼都不用補
  } else if (r.data) {
    S = Object.assign(blank(), r.data, { started: true, _rev: r.rev, _dirty: false });
  } else {
    S = Object.assign(cur.started ? cur : blank(), { started: true, _rev: Math.max(r.rev || 0, cur._rev || 0) });
  }
  S.name = r.profile.name; if (!r.data) { S.grade = r.profile.grade; S.goal = r.profile.goal; }
  save(); setSync(S._dirty ? 'wait' : 'ok'); if (S._dirty) scheduleSync(300);
}

const day = k => S.days[k] || (S.days[k] = { xp: 0, sec: 0, c: 0, t: 0 });
const todayXP = () => (S.days[dkey()] || { xp: 0 }).xp;
const streakNow = () => (S.last === dkey() || S.last === addDays(-1)) ? S.streak : 0;
function weekXP() { let s = 0; for (let i = 0; i < 7; i++)s += (S.days[addDays(-i)] || { xp: 0 }).xp; return s; }
const unitDone = u => (S.prog[u.id] || []).filter(Boolean).length;
const unitHasStar3 = u => (S.prog[u.id] || []).some(st => st >= 3);

/* 依目前年級動態計算徽章：國小／國中依該年級進度；成人為專屬 CEFR 徽章 */
function badgesForGrade(g = S.grade) {
  const gUnits = UNITS.filter(u => u.range[0] <= g && g <= u.range[1]);
  const doneLevels = gUnits.reduce((a, u) => a + unitDone(u), 0);
  const hasPerfect = gUnits.some(unitHasStar3);
  const st = Math.max(streakNow(), S.streak || 0);
  const hasS3 = S.badges.includes('streak3') || st >= 3;
  const hasS7 = S.badges.includes('streak7') || st >= 7;
  const hasXp500 = S.badges.includes('xp500') || (S.xp || 0) >= 500;
  if (g === 7) {
    const cefrDone = code => gUnits.filter(u => u.id.startsWith('en-' + code + '-')).some(u => unitDone(u) > 0);
    return [
      { id: 'g7a1', g: 'A1', name: 'A1 啟程', desc: '完成任一成人 A1 關卡', on: cefrDone('a1') },
      { id: 'g7a2', g: 'A2', name: 'A2 進階', desc: '完成任一成人 A2 關卡', on: cefrDone('a2') },
      { id: 'g7b1', g: 'B1', name: 'B1 實用', desc: '完成任一成人 B1 關卡', on: cefrDone('b1') },
      { id: 'g7b2', g: 'B2', name: 'B2 流利', desc: '完成任一成人 B2 關卡', on: cefrDone('b2') },
      { id: 'g7c1', g: 'C1', name: 'C1 精通', desc: '完成任一成人 C1 關卡', on: cefrDone('c1') },
      { id: 'g7perfect', g: '★', name: '全對過關', desc: '成人英文任一關拿 3 顆星', on: hasPerfect },
      { id: 'g7done20', g: '20', name: '單字達人', desc: '成人英文累積完成 20 關', on: doneLevels >= 20 },
      { id: 'streak7', g: '7', name: '連續 7 天', desc: '連續 7 天達成每日目標', on: hasS7 },
    ];
  }
  const availSubjs = ORDER.filter(k => gUnits.some(u => u.subject === k));
  const doneSubjs = availSubjs.filter(k => gUnits.some(u => u.subject === k && unitDone(u) > 0));
  return [
    { id: `g${g}first`, g: '1', name: '第一次過關', desc: `在${GRADES[g]}完成 1 關`, on: doneLevels >= 1 },
    { id: `g${g}perfect`, g: '★', name: '全對過關', desc: `在${GRADES[g]}任一關拿 3 顆星`, on: hasPerfect },
    { id: `g${g}done10`, g: '10', name: '闖關達人', desc: `在${GRADES[g]}累積完成 10 關`, on: doneLevels >= 10 },
    { id: `g${g}all3`, g: '三', name: '三科都玩過', desc: `在${GRADES[g]}完成至少 3 個科目`, on: doneSubjs.length >= Math.min(3, availSubjs.length || 3) },
    { id: `g${g}allsubj`, g: '全', name: '全科制霸', desc: `在${GRADES[g]}所有科目都過過關`, on: availSubjs.length > 0 && doneSubjs.length >= availSubjs.length },
    { id: 'streak3', g: '3', name: '連續 3 天', desc: '連續 3 天達成每日目標', on: hasS3 },
    { id: 'streak7', g: '7', name: '連續 7 天', desc: '連續 7 天達成每日目標', on: hasS7 },
    { id: 'xp500', g: '500', name: '累積 500 點', desc: '總經驗值累積達 500 點', on: hasXp500 },
  ];
}
function seedDemo() {
  S.demo = true;
  [55, 30, 0, 60, 50, 70].forEach((x, i) => { if (x) { const n = Math.round(x / 10); S.days[addDays(i - 6)] = { xp: x, sec: x * 10 + 40, c: n, t: n + 1 }; } });
  S.streak = 3; S.last = addDays(-1); S.xp = 265;
  S.prog = { 'en-1': [3], 'ma-1': [2] };
  S.subj = { en: { c: 9, t: 10 }, ma: { c: 7, t: 10 }, sc: { c: 0, t: 0 } };
  S.mist = { 'ma-1-1-2': 2, 'en-1-1-3': 1, 'ma-1-1-4': 1 };
  S.badges = ['first', 'perfect', 'streak3'];
}

/* ---------- 畫面切換 ---------- */
let view = 'loading', curSubj = 'en', curUnit = null, subjStage = 'all', adultCefr = 'all', L = null, D = null, F = {}, busy = false, formErr = '', confirmReset = false, confirmDisconnect = false, formSeq = 0, showPin = false;
const REPLACE_VIEWS = new Set(['done', 'fail', 'bresult', 'welcome']);
function pushNav(replace) {
  try {
    const st = { huhu: true, view, curSubj, curUnit };
    if (replace) history.replaceState(st, '');
    else history.pushState(st, '');
  } catch (e) { }
}
function go(v, arg, opts = {}) {
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { }
  if (isTyping()) try { document.activeElement.blur(); } catch (e) { }
  const prevView = view;
  formSeq++; busy = false; confirmReset = false; confirmDisconnect = false; showPin = false;
  if (v === 'rank') loadLB();
  view = v;
  if (arg !== undefined) { if (v === 'subject') { curSubj = arg; subjStage = 'all'; adultCefr = 'all'; } if (v === 'map') curUnit = arg; }
  formErr = '';
  if (!opts.fromPop && prevView !== 'loading') pushNav(opts.replace || REPLACE_VIEWS.has(v) || v === prevView);
  render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', e => {
  if (view === 'lesson' && L) {
    if (!L.quit) { pushNav(false); L.quit = true; render(); }
    else { pushNav(false); L.quit = false; render(); }
    return;
  }
  if (view === 'room' || view === 'bresult') { leaveBattle(true); return; }
  const st = e.state;
  if (st && st.huhu && st.view) {
    if (['lesson', 'room', 'bresult', 'done', 'fail'].includes(st.view)) { go(S.started ? 'home' : 'welcome', undefined, { fromPop: true }); return; }
    if (st.curSubj) curSubj = st.curSubj;
    if (st.curUnit !== undefined) curUnit = st.curUnit;
    go(st.view, undefined, { fromPop: true });
    return;
  }
  const fallback = { map: ['subject', curSubj], subject: ['home'], login: ['welcome'], register: ['welcome'], connect: ['welcome'], guest: ['welcome'], done: ['home'], fail: ['home'] }[view];
  if (fallback) go(fallback[0], fallback[1], { fromPop: true });
});
function nav(on) {
  const b = (id, label, ic) => `<button class="${on === id ? 'on' : ''}" onclick="go('${id}')" ${on === id ? 'aria-current="page"' : ''}>${ICON[ic]}${label}</button>`;
  return `<nav class="nav"><div class="in">${b('home', '學習', 'learn')}${b('battle', '對戰', 'battle')}${b('rank', '排行', 'rank')}${b('parent', '家長', 'parent')}</div></nav>`;
}
const VIEWS = {};
function render() {
  app.innerHTML = (VIEWS[view] || VIEWS.home)();
  if (view === 'lesson' && L && L.autoplay) { L.autoplay = false; const q = L.queue[L.idx].q; if (q.t === 'listen') setTimeout(() => say(q.say), 250); }
}
VIEWS.loading = () => `<div class="scr center" style="justify-content:center">${cat('happy', 110, 'bob')}<p class="muted">載入中…</p></div>`;

/* ---------- 歡迎、註冊、登入 ---------- */
VIEWS.welcome = () => `<div class="scr" style="padding-bottom:32px">
  <div class="hero">${cat('happy', 132, 'bob')}<div class="brand">虎虎學堂<small>每天 5 分鐘，國小、國中全科與成人英文一起練</small></div></div>
  ${API ? `<button class="btn" onclick="openRegister()">建立新帳號</button>
  <button class="btn ghost" onclick="F={name:'',pin:''};go('login')">我已經有帳號，登入</button>
  <button class="linkbtn" onclick="F={name:'',grade:1,goal:50};go('guest')">先試玩，不登入</button>
  <p class="note" style="text-align:center">有帳號的話，換手機或電腦都能接著玩。</p>`
    : `<button class="btn" onclick="F={code:''};go('connect')">輸入連線碼</button>
  <button class="btn ghost" onclick="F={name:'',grade:1,goal:50};go('guest')">先試玩，不登入</button>
  <p class="note" style="text-align:center">請輸入管理員提供的連線碼。連線後可以建立帳號，換裝置也能接著玩。</p>`}
</div>`;
const gradeChips = () => `<span class="lbl">你的年級／階段？</span><div class="chips">${GRADES.map((g, i) => `<button type="button" class="chip ${F.grade === i ? 'on' : ''}" onclick="F.grade=${i};render()">${g}</button>`).join('')}</div>`;
const goalChips = () => `<span class="lbl">每天想拿幾點經驗值？</span><div class="chips">${[[30, '輕鬆 30'], [50, '剛好 50'], [100, '認真 100']].map(([n, l]) => `<button type="button" class="chip ${F.goal === n ? 'on' : ''}" onclick="F.goal=${n};render()">${l}</button>`).join('')}</div>`;
const field = (id, label, attrs) => `<label class="lbl" for="${id}">${label}</label><input id="${id}" class="txt" value="${esc(F[id] || '')}" oninput="F['${id}']=this.value" ${attrs}>`;
const pinField = (id, label, attrs) => `<label class="lbl" for="${id}">${label}</label><div class="pw-wrap"><input id="${id}" class="txt pw-input" type="${showPin ? 'text' : 'password'}" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" value="${esc(F[id] || '')}" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4);F['${id}']=this.value" ${attrs}><button type="button" class="pw-toggle" onclick="togglePin()" aria-label="${showPin ? '隱藏密碼' : '顯示密碼'}">${showPin ? '隱藏' : '顯示'}</button></div>`;
function togglePin() {
  showPin = !showPin;
  document.querySelectorAll('.pw-input').forEach(el => { el.type = showPin ? 'text' : 'password'; });
  document.querySelectorAll('.pw-toggle').forEach(btn => { btn.textContent = showPin ? '隱藏' : '顯示'; btn.setAttribute('aria-label', showPin ? '隱藏密碼' : '顯示密碼'); });
}
const backBtn = (to = 'welcome') => `<button class="linkbtn" style="align-self:flex-start" onclick="go('${to}')">← 返回</button>`;
VIEWS.connect = () => `<div class="scr" style="padding-bottom:32px">${backBtn()}
  <div class="speech">${cat('happy', 76)}<div class="bubble">請輸入連線連結、QR 碼或連線碼。</div></div>
  <form class="card form" onsubmit="event.preventDefault();doConnect()" novalidate>
   <label class="lbl" for="code">連線碼</label>
   <textarea id="code" class="txt" rows="3" placeholder="貼上連線碼或連線連結" oninput="F.code=this.value" autocomplete="off" spellcheck="false">${esc(F.code || '')}</textarea>
   ${formErr ? `<div class="err" role="alert">${esc(formErr)}</div>` : ''}
   <button class="btn" type="submit" ${busy ? 'disabled' : ''}>${busy ? '連線中…' : '連線'}</button>
  </form>
  <p class="note">只要在這台裝置連線一次，之後打開就會自動連上。用手機相機掃 QR 碼也可以。</p></div>`;
async function connectWith(url) {
  const prev = API; API = url;
  try { const r = await api('ping'); if (r && r.ok && r.service === 'huhu') { try { localStorage.setItem('huhu-api', url); } catch (e) { } return true; } }
  catch (e) { }
  API = prev; return false;
}
async function doConnect() {
  if (busy) return;
  const url = codeToUrl(F.code);
  if (!url) return fail('連線碼格式不對，請確認有沒有複製完整。');
  const seq = ++formSeq;
  busy = true; formErr = ''; render();
  const ok = await connectWith(url);
  if (seq !== formSeq) return;
  if (ok) { busy = false; SYNC = 'ok'; loadRemoteContent(); go('welcome'); }
  else fail('連不上，請確認連線碼正確、網路有通，或請家長確認後台已部署。');
}
async function disconnect() {
  if (SESSION) await logout(true);
  resetLB();
  API = ''; try { localStorage.removeItem('huhu-api'); } catch (e) { }
  SYNC = 'local'; confirmReset = false; confirmDisconnect = false; go(S.started ? 'parent' : 'welcome');
}
function showQR() {
  const box = document.getElementById('qr'); if (!box) return;
  const link = location.origin + location.pathname + '#c=' + (API.match(GAS_RE) || [])[1];
  const tail = `<p class="note" style="word-break:break-all;margin-top:8px">${esc(link)}</p><button type="button" class="copy-btn" style="margin-top:8px" onclick="copyText('${jsq(link)}',this)">複製連線連結</button>`;
  const draw = () => { box.innerHTML = ''; new QRCode(box, { text: link, width: 200, height: 200, correctLevel: QRCode.CorrectLevel.M }); box.insertAdjacentHTML('beforeend', tail); };
  if (window.QRCode) return draw();
  const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; sc.onload = draw;
  sc.onerror = () => { box.innerHTML = tail; }; document.head.appendChild(sc);
}
VIEWS.guest = () => `<div class="scr" style="padding-bottom:32px">${backBtn()}
  <div class="speech">${cat('happy', 76)}<div class="bubble">先試玩看看！進度會存在這台裝置。</div></div>
  <form class="form" onsubmit="event.preventDefault();startGuest(false)" novalidate>
   <div class="card form">${field('name', '你的暱稱', 'maxlength="12" placeholder="例如：小虎" autocomplete="off" enterkeyhint="done"')}${gradeChips()}${goalChips()}</div>
   <button class="btn" type="submit">開始學習</button>
  </form>
  <button class="btn ghost" onclick="startGuest(true)">用示範資料試玩</button>
  <p class="note" style="text-align:center">示範資料會先填入幾天的練習紀錄，方便看家長頁。</p></div>`;
function startGuest(demo) {
  SESSION = null; store.del('huhu-session');
  S = blank(); S.started = true; S.name = (F.name || '').trim().slice(0, 12) || '小虎'; S.grade = F.grade; S.goal = F.goal;
  if (demo) seedDemo(); save(); go('home');
}
function regExtraHtml() {
  return (CONFIG.registerOpen === false ? `<div class="err" role="alert">${ERR.closed}</div>` : '') +
    (CONFIG.inviteRequired ? field('invite', '邀請碼', 'maxlength="40" autocomplete="off" enterkeyhint="done"') : '');
}
async function openRegister() {
  F = { name: '', pin: '', pin2: '', invite: '', grade: 1, goal: 50 }; go('register');
  const seq = formSeq;
  try {
    const r = await api('config');
    if (r && r.ok && seq === formSeq && view === 'register') {
      const changed = !!r.inviteRequired !== !!CONFIG.inviteRequired || (r.registerOpen !== false) !== (CONFIG.registerOpen !== false);
      CONFIG = r;
      if (changed) {
        const slot = document.getElementById('reg-extra'), btn = document.getElementById('reg-submit');
        if (slot && isTyping()) {
          slot.innerHTML = regExtraHtml();
          if (btn) btn.disabled = busy || CONFIG.registerOpen === false;
        } else render();
      }
    }
  } catch (e) { }
}
VIEWS.register = () => `<div class="scr" style="padding-bottom:32px">${backBtn()}
  <h1 style="font-size:24px">建立帳號</h1>
  <form class="card form" onsubmit="event.preventDefault();doRegister()" novalidate>
   ${field('name', '暱稱（登入時要用）', 'maxlength="12" placeholder="例如：小虎" autocomplete="username" enterkeyhint="next"')}
   ${pinField('pin', '4 位數密碼', 'autocomplete="new-password" enterkeyhint="next"')}
   ${pinField('pin2', '再輸入一次密碼', 'autocomplete="new-password" enterkeyhint="done"')}
   <div id="reg-extra" class="form">${regExtraHtml()}</div>
   ${gradeChips()}${goalChips()}
   ${formErr ? `<div class="err" role="alert">${esc(formErr)}</div>` : ''}
   <button id="reg-submit" class="btn" type="submit" ${busy || CONFIG.registerOpen === false ? 'disabled' : ''}>${busy ? '建立中…' : '建立帳號'}</button>
  </form>
  <p class="note">請記好暱稱和密碼。忘記密碼時，請聯絡管理員協助重設。</p></div>`;
async function doRegister() {
  if (busy) return;
  if (CONFIG.registerOpen === false) return fail(ERR.closed);
  const name = cleanName(F.name);
  if (!String(F.name || '').trim()) return fail('請輸入暱稱。');
  if (!name) return fail(ERR.bad_name);
  if (!/^\d{4}$/.test(F.pin || '')) return fail(ERR.bad_pin);
  if (F.pin !== F.pin2) return fail('兩次輸入的密碼不一樣。');
  if (CONFIG.inviteRequired && !String(F.invite || '').trim()) return fail('請輸入邀請碼。');
  const seq = ++formSeq;
  busy = true; formErr = ''; render();
  try {
    const pow = await proofOfWork(name, CONFIG.powPrefix || '000');
    if (seq !== formSeq) return;
    const r = await api('register', { name, pin: F.pin, invite: F.invite || '', grade: F.grade, goal: F.goal, ...pow });
    if (seq !== formSeq) return;
    if (!r || !r.ok) return fail(errMsg(r));
    const carry = !SESSION && S.started && !S.demo && S.xp > 0 ? pickData(S) : null;
    SESSION = { token: r.token, uid: r.profile.id, name: r.profile.name }; store.set('huhu-session', SESSION);
    resetLB();
    S = Object.assign(blank(), carry || {}, { started: true, name: r.profile.name, grade: F.grade, goal: F.goal, _rev: r.rev, _dirty: true, _chg: 1 });
    save(); setSync('wait'); scheduleSync(100); busy = false; go('home');
  } catch (e) { console.error(e); if (seq === formSeq) fail("程式發生錯誤：" + (e && e.message || e)); }
}
function fail(msg) { busy = false; formErr = msg; render(); }
VIEWS.login = () => `<div class="scr" style="padding-bottom:32px">${backBtn()}
  <div class="speech">${cat('happy', 76)}<div class="bubble">歡迎回來！輸入你的暱稱和密碼。</div></div>
  <form class="card form" onsubmit="event.preventDefault();doLogin()" novalidate>
   ${field('name', '暱稱', 'maxlength="12" autocomplete="username" enterkeyhint="next"')}
   ${pinField('pin', '4 位數密碼', 'autocomplete="current-password" enterkeyhint="go"')}
   ${formErr ? `<div class="err" role="alert">${esc(formErr)}</div>` : ''}
   <button class="btn" type="submit" ${busy ? 'disabled' : ''}>${busy ? '登入中…' : '登入'}</button>
  </form></div>`;
async function doLogin() {
  if (busy) return;
  const name = (F.name || '').trim().replace(/\s+/g, ' ');
  if (!name || !/^\d{4}$/.test(F.pin || '')) return fail('請輸入暱稱和 4 位數密碼。');
  const seq = ++formSeq;
  busy = true; formErr = ''; render();
  try {
    const r = await api('login', { name, pin: F.pin });
    if (seq !== formSeq) return;
    if (!r || !r.ok) return fail(errMsg(r) + (r && r.error === 'bad_login' && r.left > 0 ? `（再錯 ${r.left} 次會暫時鎖住）` : ''));
    SESSION = { token: r.token, uid: r.profile.id, name: r.profile.name }; store.set('huhu-session', SESSION);
    resetLB();
    await adoptServer(r);
    if (seq !== formSeq) return;
    busy = false; go('home');
  } catch (e) { console.error(e); if (seq === formSeq) fail("程式發生錯誤：" + (e && e.message || e)); }
}
async function logout(stay) {
  if (SESSION && API) {
    if (S._dirty && SYNC !== 'auth') { try { await sync(); } catch (e) { } }
    api('logout', { token: SESSION.token }).catch(() => { });
  }
  SESSION = null; store.del('huhu-session'); S = blank(); resetLB(); SYNC = API ? 'ok' : 'local';
  if (!stay) go('welcome');
}

/* ---------- 首頁 ---------- */
function mistakeIds(gradeOnly = true) {
  return Object.entries(S.mist || {}).filter(([id, n]) => {
    if (!(n > 0 && QID[id])) return false;
    if (!gradeOnly) return true;
    const u = unitById(QID[id].unit);
    return !!u && u.range[0] <= S.grade && S.grade <= u.range[1];
  }).sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
VIEWS.home = () => {
  const goal = S.goal || 50, t = todayXP(), st = streakNow(), pct = Math.min(1, t / goal), C = 2 * Math.PI * 34;
  const msg = t >= goal ? `今天的目標達成了！${esc(S.name)}好棒，明天見～` : t === 0 ? `${esc(S.name)}，今天還沒練習喔！選一科開始吧。` : `再拿 ${goal - t} 點就達成今天的目標！`;
  const subj = ORDER.map(k => {
    const s = SUBJECTS[k], us = visibleUnitsOf(k); if (!us.length) return '';
    const total = us.reduce((a, u) => a + u.levels.length, 0), done = us.reduce((a, u) => a + unitDone(u), 0);
    return `<button class="card subj" onclick="go('subject','${k}')">
    <div class="sicon" style="background:${s.color}">${subjShort(k)}</div>
    <div style="min-width:0"><div style="font-weight:900;font-size:18px">${subjName(k)}<span class="muted small" style="font-weight:500">　${us.length} 個單元</span></div>
     <div class="muted small">已過 ${done} / ${total} 關</div>
     <div class="sbar"><i style="width:${total ? done / total * 100 : 0}%;background:${s.color}"></i></div></div>
    <span class="go">進入</span></button>`;
  }).join('');
  const banner = SYNC === 'auth' ? `<div class="banner">登入已過期，進度暫存在這台裝置。<button onclick="F={name:SESSION.name,pin:''};go('login')">重新登入</button></div>`
    : !SESSION && API ? `<div class="banner">建立帳號，換裝置也能接著玩。<button onclick="openRegister()">建立帳號</button></div>` : '';
  const mCount = mistakeIds(!showAll).length;
  const mistCard = mCount ? `<div class="card mist-card"><div style="min-width:0"><div style="font-weight:900">錯題複習${showAll ? '' : `（${GRADES[S.grade] || ''}）`}</div><div class="muted small">有 ${mCount} 題曾經答錯，練熟就能消掉！</div></div><button class="btn" onclick="startMistakeReview('home',${!showAll})">開始複習</button></div>` : '';
  return `<div class="scr">
   <div class="top"><div><div style="font-weight:900;font-size:20px">嗨，${esc(S.name)}</div><div class="muted small">${GRADES[S.grade] || ''}　${syncBadge()}</div></div>
    <div class="pills"><span class="pill ${st ? 'fire' : 'dim'}" title="連續天數">${ICON.fire}<span class="num">${st}</span></span><span class="pill" title="總經驗值">${ICON.bolt}<span class="num">${S.xp}</span></span></div></div>
   ${banner}
   <div class="speech">${cat(t >= goal ? 'joy' : 'happy', 76, 'bob')}<div class="bubble">${msg}</div></div>
   <div class="card goal">
    <svg class="ring" width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle class="bgc" cx="42" cy="42" r="34"/><circle class="fgc" cx="42" cy="42" r="34" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 42 42)"/><text x="42" y="48" text-anchor="middle" style="fill:var(--fg);font:700 18px var(--display)">${Math.round(pct * 100)}%</text></svg>
    <div><div style="font-weight:900">今日目標</div><div class="num" style="font-size:22px;font-weight:700">${t} <span class="muted" style="font-size:16px">/ ${goal} 點</span></div><div class="muted small">連續 ${st} 天達成${st >= 3 ? '，繼續保持！' : ''}</div></div>
   </div>
   ${mistCard}
   <div class="gradebar"><h2 style="font-size:18px">選一科開始</h2>
    <div class="chips"><button class="chip ${showAll ? '' : 'on'}" onclick="setShowAll(false)">${GRADES[S.grade] || ''}</button><button class="chip ${showAll ? 'on' : ''}" onclick="setShowAll(true)">全部年級</button></div></div>
   ${subj || (UNITS.length && !showAll ? `<div class="card"><p>這個年級還沒有題目，先看看其他年級吧！</p><button class="btn" onclick="setShowAll(true)">顯示全部年級</button></div>` : '<p class="muted">題庫載入失敗，請重新整理頁面。</p>')}
  </div>${nav('home')}`;
};
VIEWS.subject = () => {
  const s = SUBJECTS[curSubj];
  const allVis = visibleUnitsOf(curSubj);
  const hasElem = allVis.some(u => u.range[0] <= 3), hasJh = allVis.some(u => u.range[0] >= 4 && u.range[0] <= 6), hasAdult = allVis.some(u => u.range[0] === 7);
  const stageCount = (hasElem ? 1 : 0) + (hasJh ? 1 : 0) + (hasAdult ? 1 : 0);
  const showStage = showAll && stageCount > 1;
  const stage = showStage ? subjStage : 'all';
  const isAdultOnly = curSubj === 'en' && ((!showAll && S.grade === 7) || (showStage && stage === 'adult')) && hasAdult;
  const cefrMatch = u => adultCefr === 'all' || u.id.startsWith('en-' + adultCefr.toLowerCase() + '-');
  const unitCard = u => {
    const d = unitDone(u), n = u.levels.length;
    return `<button class="card unit" onclick="go('map','${u.id}')"><div style="min-width:0"><h3>${esc(u.name)}</h3><div class="muted small">${esc(u.grade)}・已過 ${d} / ${n} 關</div>
     <div class="sbar"><i style="width:${d / n * 100}%;background:${s.color}"></i></div></div><span class="go">${d === n ? '複習' : d ? '繼續' : '開始'}</span></button>`;
  };
  let list = '';
  if (showStage && stage === 'all') {
    const elem = allVis.filter(u => u.range[0] <= 3), jh = allVis.filter(u => u.range[0] >= 4 && u.range[0] <= 6), ad = allVis.filter(u => u.range[0] === 7);
    list = (elem.length ? `<div class="stage-hd">國小單元（${elem.length}）</div>` + elem.map(unitCard).join('') : '') +
      (jh.length ? `<div class="stage-hd">國中單元（${jh.length}）</div>` + jh.map(unitCard).join('') : '') +
      (ad.length ? `<div class="stage-hd">成人單元・Oxford 3000 & 5000（${ad.length}）</div>` + ad.map(unitCard).join('') : '');
  } else {
    let filtered = stage === 'elem' ? allVis.filter(u => u.range[0] <= 3) : stage === 'jh' ? allVis.filter(u => u.range[0] >= 4 && u.range[0] <= 6) : stage === 'adult' ? allVis.filter(u => u.range[0] === 7) : allVis;
    if (isAdultOnly) filtered = filtered.filter(cefrMatch);
    list = filtered.map(unitCard).join('');
  }
  const cefrBar = isAdultOnly ? `<div class="chips">${['all', 'A1', 'A2', 'B1', 'B2', 'C1'].map(c => `<button class="chip ${adultCefr === c ? 'on' : ''}" onclick="adultCefr='${c}';render()">${c === 'all' ? '全部級數' : c}</button>`).join('')}</div>` : '';
  const controls = `<div class="gradebar">
    <div class="chips"><button class="chip ${showAll ? '' : 'on'}" onclick="setShowAll(false)">${GRADES[S.grade] || ''}</button><button class="chip ${showAll ? 'on' : ''}" onclick="setShowAll(true)">全部年級</button></div>
    ${showStage ? `<div class="chips"><button class="chip ${stage === 'all' ? 'on' : ''}" onclick="subjStage='all';render()">全部</button>${hasElem ? `<button class="chip ${stage === 'elem' ? 'on' : ''}" onclick="subjStage='elem';render()">國小</button>` : ''}${hasJh ? `<button class="chip ${stage === 'jh' ? 'on' : ''}" onclick="subjStage='jh';render()">國中</button>` : ''}${hasAdult ? `<button class="chip ${stage === 'adult' ? 'on' : ''}" onclick="subjStage='adult';render()">成人</button>` : ''}</div>` : ''}
  </div>${cefrBar}`;
  return `<div class="scr">
   <div class="maphead" style="background:${s.color}"><div><div class="small" style="opacity:.9;font-weight:700">選一個單元${showAll ? '（全部年級）' : `（${GRADES[S.grade]}）`}</div><h2>${subjName(curSubj)}</h2></div><button class="back" onclick="go('home')">返回</button></div>
   ${controls}
   ${list || `<div class="card"><p style="margin:0 0 12px">這個年級目前沒有${subjName(curSubj)}單元，可以切換看看全部年級。</p><button class="btn" onclick="setShowAll(true)">顯示全部年級</button></div>`}</div>${nav('home')}`;
};

/* ---------- 學習地圖 ---------- */
VIEWS.map = () => {
  const u = unitById(curUnit); if (!u) { view = 'home'; return VIEWS.home(); }
  const s = SUBJECTS[u.subject], prog = S.prog[u.id] || [], next = u.levels.findIndex((_, i) => !prog[i]);
  const offs = [0, -56, 36, 60, -28, 44];
  const nodes = u.levels.map((lv, i) => {
    const done = !!prog[i], isCur = !done && i === next, lock = false;
    const bg = done ? 'var(--gold)' : s.color, shadow = `0 6px 0 color-mix(in srgb,${bg} 65%,#000)`;
    return `<div class="node" style="transform:translateX(${offs[i % offs.length]}px)">
      <button class="nbtn ${lock ? 'lock' : ''} ${isCur ? 'cur' : ''}" ${lock ? 'disabled aria-label="未解鎖"' : `onclick="startLesson('${u.id}',${i})"`} style="${lock ? '' : `background:${bg};box-shadow:${shadow}`}">
       ${isCur ? '<span class="startag">開始</span>' : ''}${lock ? ICON.lock : done ? ICON.check : i + 1}</button>
      <div class="nname">${esc(lv.title)}</div>
      <div class="stars">${done ? [1, 2, 3].map(n => star(n <= prog[i])).join('') : ''}</div></div>`;
  }).join('');
  return `<div class="scr">
   <div class="maphead" style="background:${s.color}"><div><div class="small" style="opacity:.9;font-weight:700">${subjName(u.subject, u.range[0])}・${esc(u.grade)}</div><h2>${esc(u.name)}</h2></div><button class="back" onclick="go('subject','${u.subject}')">返回</button></div>
   <div class="path">${nodes}</div>
   <p class="muted small" style="text-align:center;margin:0">建議照順序玩，也可以直接點想挑戰的關卡。全對拿 3 顆星。</p>
  </div>${nav('home')}`;
};

/* ---------- 作答 ---------- */
function startLesson(uid, li) {
  const u = unitById(uid), qs = u.levels[li].qs;
  L = { u: uid, s: u.subject, li, queue: qs.map(q => ({ q, s: u.subject, retry: false })), idx: 0, hearts: 5, done: 0, total: qs.length, wrong: new Set(), start: Date.now(), autoplay: true };
  prepQ(); go('lesson');
}
function startMistakeReview(from = 'home', gradeOnly = true) {
  const ids = mistakeIds(gradeOnly).slice(0, 8);
  if (!ids.length) return;
  const items = ids.map(id => {
    const info = QID[id], u = unitById(info.unit);
    return { q: info.q, s: u ? u.subject : 'en', retry: false };
  });
  L = { review: true, from, gradeOnly: !!gradeOnly, u: '', s: items[0].s, li: -1, queue: items, idx: 0, hearts: 5, done: 0, total: items.length, wrong: new Set(), start: Date.now(), autoplay: true };
  prepQ(); go('lesson');
}
let shakeTimer = null;
function prepQ() {
  clearTimeout(shakeTimer);
  const q = L.queue[L.idx].q;
  Object.assign(L, {
    answered: false, ok: null, sel: null, spell: [], fill: '', reveal: false, quit: false,
    opts: (q.t === 'mc' || q.t === 'listen') ? shuffle([q.a, ...q.o]) : null,
    tiles: q.t === 'spell' ? shuffle((q.w + q.x).split('')) : null,
    mleft: null, mrightSel: null, mdone: [], merr: 0, mright: q.t === 'match' ? shuffle(q.pairs.map(p => p[1])) : null, shake: null
  });
}
function focusNext() { setTimeout(() => { const b = document.getElementById('nextBtn'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }, 50); }
function say(w, rate = 0.85) { try { const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = rate; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
VIEWS.lesson = () => {
  if (!L || !L.queue || !L.queue[L.idx]) { view = 'home'; return VIEWS.home(); }
  const it = L.queue[L.idx], q = it.q;
  const quitTarget = L.battle ? 'leaveBattle()' : L.review ? `go('${L.from || 'home'}')` : "go('map')";
  const speakWord = q.say || (q.t === 'spell' ? q.w.toLowerCase() : '');
  const qTypeLabel = q.t === 'listen' ? (L.opts && L.opts.every(isBig) ? '聽音選圖' : '聽音辨義') : TYPE[q.t];
  let h = `<div class="scr lesson" style="${L.answered || L.quit ? 'padding-bottom:230px' : ''}">
   <div class="ltop"><button class="icon-btn" onclick="L.quit=true;render()" aria-label="離開這一關">✕</button><div class="pbar" role="progressbar" aria-valuenow="${L.done}" aria-valuemax="${L.total}"><i style="width:${L.done / L.total * 100}%"></i></div><button type="button" class="sfx-btn ${SFX ? 'on' : ''}" onclick="setSfx(!SFX)" aria-label="${SFX ? '關閉音效' : '開啟音效'}" title="${SFX ? '音效開啟中' : '已靜音'}">${SFX ? ICON.volOn : ICON.volOff}</button>${L.battle ? `<span class="num" style="font-weight:700">${L.done} / ${L.total}</span>` : `<div class="hearts" title="愛心">${ICON.heart}<span>${L.hearts}</span></div>`}</div>
   ${L.battle ? `<div class="rivals" id="rivals">${rivalsHtml()}</div>` : ''}
   ${L.review ? '<span class="retry">錯題複習</span>' : it.retry ? '<span class="retry">再試一次</span>' : ''}
   <div class="qtype">${qTypeLabel}</div>
   <h2 class="qp">${fmt(esc(q.p))}</h2>
   ${q.pic ? `<div class="pic">${q.pic}</div>` : ''}
   ${qBody(q)}`;
  if (q.t !== 'match' && !L.answered) h += `<div class="lfoot"><button class="btn" onclick="check()" ${canCheck(q) ? '' : 'disabled'}>檢查</button></div>`;
  h += '</div>';
  if (L.answered) {
    const ans = { mc: q.a, listen: q.a, spell: q.w, fill: q.a, line: q.k + '/' + q.d, match: '' }[q.t];
    h += `<div class="sheet ${L.ok ? 'ok' : 'bad'}" role="status"><div class="in">
      <div class="top"><h3>${L.ok ? '答對了！' : q.t === 'match' ? `配錯了 ${L.merr} 次` : '再想想～'}</h3>${speakWord ? `<button type="button" class="mini-speak" onclick="say('${jsq(speakWord)}')" aria-label="再聽一次發音">🔊 再聽一次</button>` : ''}</div>
      ${!L.ok && ans ? `<div><b>正確答案：</b>${q.t === 'listen' ? esc(ans) + '　' + esc(q.say) : fmt(esc(ans))}</div>` : ''}
      ${q.e ? `<div>${fmt(esc(q.e))}</div>` : ''}
      <button class="btn ${L.ok ? 'ok' : 'bad'}" onclick="next()" style="margin-top:6px" id="nextBtn">繼續</button></div></div>`;
  }
  if (L.quit) h += `<div class="veil" onclick="L.quit=false;render()"></div><div class="sheet neutral"><div class="in"><div class="row">${cat('sad', 64)}<div><h3>要離開嗎？</h3><div class="muted">${L.battle ? '離開就算放棄這場對戰。' : '這一關的進度不會保存。'}</div></div></div>
    <button class="btn" onclick="L.quit=false;render()">繼續作答</button><button class="btn ghost" onclick="${quitTarget}">離開</button></div></div>`;
  return h;
};
const isBig = o => !/[㐀-鿿A-Za-z]/.test(o);
function qBody(q) {
  const dis = L.answered ? 'disabled' : '';
  if (q.t === 'mc' || q.t === 'listen') {
    const big = q.t === 'listen' && L.opts.every(isBig);
    const cls = o => { if (L.answered) { if (o === q.a) return 'right'; if (o === L.sel) return 'wrong'; return ''; } return o === L.sel ? 'sel' : ''; };
    return (q.t === 'listen' ? `<div class="speak"><button type="button" onclick="say('${jsq(q.say)}')" aria-label="播放發音">${ICON.speaker}</button><button type="button" class="slow" onclick="say('${jsq(q.say)}',0.58)" aria-label="慢速播放發音">🐢 慢速</button></div>
      <div style="text-align:center">${L.reveal ? `<b>${esc(q.say)}</b>` : `<button class="reveal" onclick="L.reveal=true;render()">聽不到聲音？顯示單字</button>`}</div>`
      : q.showSpeak && q.say ? `<button type="button" class="mini-speak" onclick="say('${jsq(q.say)}')" aria-label="聽發音">🔊 聽發音</button>` : '') +
      `<div class="opts ${big || (L.opts.length === 4 && !q.pic && L.opts.every(o => o.length <= 8)) ? 'grid2' : ''}">${L.opts.map((o, i) => `<button class="opt ${big ? 'big' : ''} ${cls(o)}" ${dis} onclick="L.sel=L.opts[${i}];render()">${fmt(esc(o))}</button>`).join('')}</div>`;
  }
  if (q.t === 'spell') {
    const empties = Math.max(0, q.w.length - L.spell.length);
    return `<button type="button" class="mini-speak" onclick="say('${jsq(q.w.toLowerCase())}')" aria-label="聽這個單字的發音">🔊 聽發音</button>
     <div class="slots" aria-label="你的答案">${L.spell.map((ti, i) => `<button class="tile" ${dis} onclick="L.spell.splice(${i},1);render()">${L.tiles[ti]}</button>`).join('')}${'<span class="slot-empty" aria-hidden="true"></span>'.repeat(empties)}</div>
     <div class="tiles">${L.tiles.map((c, i) => `<button class="tile ${L.spell.includes(i) ? 'used' : ''}" ${dis} onclick="if(L.spell.length<${q.w.length}&&!L.spell.includes(${i})){L.spell.push(${i});render()}">${c}</button>`).join('')}</div>`;
  }
  if (q.t === 'fill') {
    const keys = ['1', '2', '3', '⌫', '4', '5', '6', '-', '7', '8', '9', '/', '.', '0', 'C'];
    const lab = { '-': '−', '⌫': '⌫', 'C': '清空' }, aria = { '⌫': '刪除', '/': '分數線', '.': '小數點', '-': '負號', 'C': '清空' };
    const cls = k => k === '0' ? 'wide' : (k === '⌫' || k === 'C' ? 'fn' : '');
    return `<div class="fillbox" aria-live="polite">${L.fill ? fmt(esc(L.fill.replace(/-/g, '−'))) + (L.fill.endsWith('/') ? '<span class="muted">?</span>' : '') : '<span class="ph">用下面的按鍵輸入答案</span>'}</div>
     <div class="keys">${keys.map(k => `<button type="button" class="key ${cls(k)}" ${dis} onclick="key('${k}')" aria-label="${aria[k] || k}">${lab[k] || k}</button>`).join('')}</div>`;
  }
  if (q.t === 'line') {
    const x = i => 20 + 300 * i / q.d; let s = `<svg class="nl" viewBox="0 0 340 100" role="group" aria-label="數線"><line class="axis" x1="20" y1="45" x2="320" y2="45"/>`;
    for (let i = 0; i <= q.d; i++) s += `<line class="tick" x1="${x(i)}" y1="${i % q.d ? 35 : 30}" x2="${x(i)}" y2="${i % q.d ? 55 : 60}"/>`;
    s += `<text x="20" y="85" text-anchor="middle">0</text><text x="320" y="85" text-anchor="middle">1</text>`;
    if (L.answered && !L.ok) s += `<circle class="mk ok" cx="${x(q.k)}" cy="45" r="10"/>`;
    if (L.sel !== null) s += `<circle class="mk ${L.answered ? (L.ok ? 'ok' : 'no') : ''}" cx="${x(L.sel)}" cy="45" r="10"/>`;
    const w = Math.min(36, 300 / q.d);
    for (let i = 1; i < q.d; i++) s += `<rect class="hit" x="${x(i) - w / 2}" y="15" width="${w}" height="60" ${L.answered ? '' : `onclick="L.sel=${i};render()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();L.sel=${i};render()}"`} tabindex="0" role="button" aria-label="第 ${i} 格"/>`;
    return s + `</svg><p class="muted small" style="text-align:center;margin:0">點數線上的刻度</p>`;
  }
  if (q.t === 'match') {
    const left = q.pairs.map((p, i) => { const d = L.mdone.includes(i), sh = L.shake && L.shake.l === i; return `<button class="opt ${d ? 'done' : ''} ${L.mleft === i ? 'sel' : ''} ${sh ? 'wrong shake' : ''}" ${d || L.answered ? 'disabled' : ''} onclick="pickLeft(${i})">${fmt(esc(p[0]))}</button>`; }).join('');
    const right = L.mright.map((r, i) => { const d = L.mdone.some(j => q.pairs[j][1] === r), sh = L.shake && L.shake.r === i; return `<button class="opt ${d ? 'done' : ''} ${L.mrightSel === i ? 'sel' : ''} ${sh ? 'wrong shake' : ''}" ${d || L.answered ? 'disabled' : ''} onclick="pickRight(${i})">${fmt(esc(r))}</button>`; }).join('');
    return `<p class="muted small" style="margin:0">點左邊和右邊對應的答案來配對。</p><div class="match"><div class="col">${left}</div><div class="col">${right}</div></div>`;
  }
  return '';
}
function canCheck(q) { if (q.t === 'spell') return L.spell.length === q.w.length; if (q.t === 'fill') return /\d$/.test(L.fill); return L.sel !== null; }
function key(k) {
  if (!L || L.answered) return;
  let f = L.fill;
  if (k === '⌫') f = f.slice(0, -1);
  else if (k === 'C') f = '';
  else if (k === '-') { f = f.startsWith('-') ? f.slice(1) : (f.length < 9 ? '-' + f : f); }
  else if (k === '/') { if (/\d$/.test(f) && !f.includes('/') && f.length < 9) f += '/'; }
  else if (k === '.') {
    const part = f.split('/').pop();
    if (!part.includes('.') && f.length < 9) {
      if (!part || part === '-') f += '0.';
      else if (/\d$/.test(part)) f += '.';
    }
  }
  else if (f.length < 9) f += k;
  L.fill = f; render();
}
function tryMatch(li, ri) {
  const q = L.queue[L.idx].q;
  clearTimeout(shakeTimer);
  if (q.pairs[li][1] === L.mright[ri]) {
    L.mdone.push(li); L.mleft = null; L.mrightSel = null; L.shake = null;
    if (L.mdone.length === q.pairs.length) { L.ok = L.merr === 0; finishQ(); render(); focusNext(); return; }
    sfx('pair');
  } else {
    L.merr++; L.shake = { l: li, r: ri }; L.mleft = null; L.mrightSel = null;
    sfx('bad');
    shakeTimer = setTimeout(() => { if (L && L.shake) { L.shake = null; if (view === 'lesson') render(); } }, 450);
  }
  render();
}
function pickLeft(li) {
  if (!L || L.answered || L.mdone.includes(li)) return;
  if (L.mrightSel !== null) return tryMatch(li, L.mrightSel);
  L.mleft = L.mleft === li ? null : li; L.shake = null; render();
}
function pickRight(ri) {
  if (!L || L.answered) return;
  const q = L.queue[L.idx].q;
  if (L.mdone.some(j => q.pairs[j][1] === L.mright[ri])) return;
  if (L.mleft !== null) return tryMatch(L.mleft, ri);
  L.mrightSel = L.mrightSel === ri ? null : ri; L.shake = null; render();
}
function numVal(s) {
  s = String(s).trim().replace(/−/g, '-').replace(/\s/g, '');
  const m = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (m) return +m[2] ? +m[1] / +m[2] : NaN;
  return /^-?\d*\.?\d+$/.test(s) ? +s : NaN;
}
function check() {
  if (!L || L.answered) return;
  const q = L.queue[L.idx].q;
  if (!canCheck(q)) return;
  if (q.t === 'mc' || q.t === 'listen') L.ok = L.sel === q.a;
  else if (q.t === 'spell') L.ok = L.spell.map(i => L.tiles[i]).join('') === q.w;
  else if (q.t === 'fill') { const a = numVal(L.fill), b = numVal(q.a); L.ok = isFinite(b) ? Math.abs(a - b) < 1e-9 : L.fill.trim() === q.a; }
  else if (q.t === 'line') L.ok = L.sel === q.k;
  finishQ(); render(); focusNext();
}
function finishQ() {
  const it = L.queue[L.idx], d = day(dkey()), sk = it.s || L.s;
  L.answered = true; d.t++; (S.subj[sk] ||= { c: 0, t: 0 }).t++;
  if (L.ok) {
    d.c++; S.subj[sk].c++;
    if (L.review && !it.retry && S.mist[it.q.id]) {
      S.mist[it.q.id]--;
      if (S.mist[it.q.id] <= 0) delete S.mist[it.q.id];
    }
    sfx('ok');
  } else {
    S.mist[it.q.id] = (S.mist[it.q.id] || 0) + 1; L.wrong.add(it.q.id);
    if (!L.battle) L.hearts--;
    sfx('bad');
  }
  save();
}
function next() {
  if (!L || !L.answered) return;
  const it = L.queue[L.idx];
  if (L.battle) {
    L.done++; if (L.ok) L.score++;
    B.mine = { i: L.done, s: L.score, d: L.done >= L.total ? 1 : 0 }; pollRoom();
    if (L.done >= L.total) return finishBattle();
    L.idx++; L.autoplay = true; prepQ(); render(); window.scrollTo(0, 0); return;
  }
  if (L.ok || it.q.t === 'match') L.done++; else L.queue.push({ ...it, retry: true });
  if (L.hearts <= 0) { touch(); return go('fail'); }
  if (L.done >= L.total) return finishLesson();
  L.idx++; L.autoplay = true; prepQ(); render(); window.scrollTo(0, 0);
}
document.addEventListener('keydown', e => {
  if (view !== 'lesson' || !L || isTyping() || e.ctrlKey || e.metaKey || e.altKey) return;
  const q = L.queue && L.queue[L.idx] && L.queue[L.idx].q; if (!q) return;
  if (e.key === 'Escape') { e.preventDefault(); L.quit = !L.quit; render(); return; }
  if (L.quit) return;
  if (e.key === 'Enter') {
    if (L.answered) { e.preventDefault(); next(); }
    else if (q.t !== 'match' && canCheck(q)) { e.preventDefault(); check(); }
    return;
  }
  if (L.answered) return;
  if (q.t === 'fill') {
    if (/^[0-9./-]$/.test(e.key)) { e.preventDefault(); key(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); key('⌫'); }
    else if (e.key === 'Delete') { e.preventDefault(); key('C'); }
  } else if (q.t === 'spell') {
    if (e.key === 'Backspace' && L.spell.length) { e.preventDefault(); L.spell.pop(); render(); }
    else if (/^[a-zA-Z]$/.test(e.key) && L.spell.length < q.w.length) {
      const ch = e.key.toUpperCase();
      const idx = L.tiles.findIndex((c, i) => c === ch && !L.spell.includes(i));
      if (idx >= 0) { e.preventDefault(); L.spell.push(idx); render(); }
    }
  }
});
function finishLesson() {
  const beforeBadges = new Set(badgesForGrade(S.grade).filter(b => b.on).map(b => b.id));
  const sec = Math.round((Date.now() - L.start) / 1000), first = L.total - L.wrong.size, perfect = L.wrong.size === 0;
  const xp = first * 10 + (L.total - first) * 5 + (perfect ? (L.review ? 15 : 20) : 0);
  const k = dkey(), d = day(k), before = d.xp;
  d.xp += xp; d.sec += sec; S.xp += xp;
  const stars = perfect ? 3 : L.wrong.size <= 2 ? 2 : 1;
  if (!L.review && L.u) {
    const p = S.prog[L.u] ||= []; p[L.li] = Math.max(p[L.li] || 0, stars);
    for (let i = 0; i < p.length; i++) p[i] = p[i] || 0;
  }
  let streakUp = false;
  if (before < S.goal && d.xp >= S.goal) { S.streak = S.last === addDays(-1) ? S.streak + 1 : (S.last === k ? S.streak : 1); S.last = k; streakUp = true; }
  const afterBadges = badgesForGrade(S.grade).filter(b => b.on);
  const earn = [];
  for (const b of afterBadges) {
    if (!S.badges.includes(b.id)) S.badges.push(b.id);
    if (!beforeBadges.has(b.id)) earn.push({ g: b.g, name: b.name });
  }
  touch(); sfx('done');
  D = { xp, sec, acc: Math.round(L.total / L.queue.length * 100), stars, earn, streakUp, perfect, review: !!L.review, back: L.review ? (L.from || 'home') : 'map' };
  go('done');
}
VIEWS.done = () => {
  if (!D) { view = 'home'; return VIEWS.home(); }
  const m = Math.floor(D.sec / 60), s = D.sec % 60;
  return `<div class="scr center" style="justify-content:center;padding-bottom:32px">
   ${cat('joy', 130, 'bob')}
   <div class="big-title">${D.review ? '錯題複習完成！' : D.perfect ? '全對過關！' : '過關！'}</div>
   <div class="bigstars">${[1, 2, 3].map(n => star(n <= D.stars, '')).join('')}</div>
   <div class="tiles3"><div class="stat"><b style="color:var(--gold)">+${D.xp}</b><span>經驗值</span></div><div class="stat"><b style="color:var(--ok)">${D.acc}%</b><span>正確率</span></div><div class="stat"><b>${m}:${String(s).padStart(2, '0')}</b><span>用時</span></div></div>
   ${D.streakUp ? `<div class="newbadge">${ICON.fire.replace('currentColor', 'var(--brand)')}今天的目標達成！連續 ${streakNow()} 天</div>` : ''}
   ${D.earn.map(b => `<div class="newbadge"><span class="badge"><span class="medal" style="width:40px;height:40px;font-size:15px">${esc(b.g)}</span></span>獲得新徽章：${esc(b.name)}</div>`).join('')}
   <button class="btn" style="margin-top:8px" onclick="go('${D.back || 'map'}')">繼續</button>
  </div>`;
};
VIEWS.fail = () => {
  if (!L) { view = 'home'; return VIEWS.home(); }
  return `<div class="scr center" style="justify-content:center;padding-bottom:32px">
   ${cat('sad', 130)}
   <div class="big-title" style="color:var(--bad)">愛心用完了</div>
   <p class="muted" style="margin:0">沒關係，錯的題目就是要學的地方。再試一次吧！</p>
   <button class="btn" onclick="${L.review ? `startMistakeReview('${L.from || 'home'}',${L.gradeOnly !== false})` : 'startLesson(L.u,L.li)'}">再試一次</button>
   <button class="btn ghost" onclick="go('${L.review ? (L.from || 'home') : 'map'}')">${L.review ? '返回' : '回到地圖'}</button></div>`;
};

/* ---------- 排行 ---------- */
let LB = null, LBtab = 'week', LBgrade = false, LBerr = '', LBat = 0, LBloading = false, LBcacheKey = '';
function resetLB() { LB = null; LBerr = ''; LBat = 0; LBloading = false; LBcacheKey = ''; }
const AVC = ['#E2725B', '#5B8DE2', '#C26BD6', '#3FAE7A', '#D9A21B', '#2BA3B5', '#D9577F'];
const avColor = n => AVC[Array.from(String(n)).reduce((a, c) => a + c.codePointAt(0), 0) % AVC.length];
const avatar = n => `<span class="av" style="background:${avColor(n)}">${esc(Array.from(n)[0] || '?')}</span>`;
async function loadLB(force) {
  const key = LBgrade ? String(S.grade) : 'all';
  if (!API || !SESSION || LBloading || (!force && LB && LBcacheKey === key && Date.now() - LBat < 60000)) return;
  LBloading = true; LBat = Date.now(); LBerr = '';
  if (view === 'rank') render();
  try {
    const payload = { token: SESSION.token };
    if (LBgrade) payload.grade = S.grade;
    const r = await api('leaderboard', payload);
    if (r && r.ok && Array.isArray(r.week) && Array.isArray(r.total)) {
      LB = r; LBcacheKey = key; LBerr = '';
    } else {
      LBerr = r && r.ok ? ERR.not_json : errMsg(r); LBat = 0;
      if (r && r.error === 'auth') setSync('auth');
    }
  } catch (e) {
    LBerr = ERR.network; LBat = 0;
  } finally {
    LBloading = false;
    if (view === 'rank') render();
  }
}
function setLBGrade(on) {
  LBgrade = !!on;
  const key = LBgrade ? String(S.grade) : 'all';
  if (LB && LBcacheKey !== key && (LBcacheKey !== 'all' || (LB.count || 0) > 50)) loadLB(true);
  render();
}
VIEWS.rank = () => {
  const key = LBgrade ? String(S.grade) : 'all';
  const needReload = LB && LBloading && LBcacheKey !== 'all' && LBcacheKey !== key;
  let body;
  if (!API || !SESSION) body = `<div class="card sect"><p style="margin:0">${API ? '登入帳號後，就能看到大家的成績。' : '連線並登入帳號後，就能看到大家的成績。'}</p>
    ${API ? `<button class="btn" onclick="F={name:'',pin:''};go('login')">登入</button>` : `<button class="btn" onclick="F={code:''};go('connect')">輸入連線碼</button>`}</div>`;
  else if (SYNC === 'auth') body = `<div class="card sect"><p class="err" style="margin:0">${ERR.auth}</p><button class="btn" onclick="F={name:SESSION.name,pin:''};go('login')">重新登入</button></div>`;
  else if (!LB || needReload) body = LBerr && !LBloading ? `<div class="card sect"><p class="err" style="margin:0">${esc(LBerr)}</p><button class="btn ghost" onclick="loadLB(true)">再試一次</button></div>` : '<div class="card"><p class="muted" style="margin:0">載入排行榜中…</p></div>';
  else {
    const mine = LBtab === 'week' ? weekXP() : S.xp;
    const base = (LBtab === 'week' ? LB.week : LB.total) || [];
    let raw = base.map(p => p.me ? Object.assign({}, p, { v: Math.max(p.v, mine), g: S.grade }) : p);
    if (LBgrade) raw = raw.filter(p => p.g === S.grade);
    const hasOutOfTop = !LBgrade && (raw.length > 50 || raw.some((p, i) => p.r !== i + 1));
    const list = hasOutOfTop ? raw : raw.slice().sort((a, b) => b.v - a.v || a.r - b.r).map((p, i) => Object.assign({}, p, { r: i + 1 }));
    body = `${LBerr ? `<p class="err">${esc(LBerr)}</p>` : ''}
    <div class="rank-bar">
     <div class="chips"><button class="chip ${LBtab === 'week' ? 'on' : ''}" onclick="LBtab='week';render()">本週</button><button class="chip ${LBtab === 'total' ? 'on' : ''}" onclick="LBtab='total';render()">總經驗值</button></div>
     <div class="chips"><button class="chip ${LBgrade ? '' : 'on'}" onclick="setLBGrade(false)">全部</button><button class="chip ${LBgrade ? 'on' : ''}" onclick="setLBGrade(true)">${GRADES[S.grade] || '同年級'}</button></div>
    </div>
    <div class="card lb">${list.map(p => `<div class="lbr ${p.me ? 'me' : ''}"><span class="num" style="font-weight:700;color:${p.r <= 3 ? 'var(--brand)' : 'var(--muted)'}">${p.r}</span>${avatar(p.n)}<span style="font-weight:700;min-width:0">${esc(p.n)}${p.me ? '（你）' : ''}<span class="muted small" style="font-weight:500">　${GRADES[p.g] || ''}</span></span><span class="num" style="font-weight:700">${p.v} 點</span></div>`).join('') || `<p class="muted" style="margin:0">${LBgrade ? `${GRADES[S.grade]}還沒有人上榜。` : '還沒有人上榜。'}</p>`}</div>
    <p class="muted small" style="margin:0">${LBgrade ? `${GRADES[S.grade]}共 ${LBcacheKey === key && LB.gradeCount !== undefined ? LB.gradeCount : list.length} 人` : `共 ${LB.count || list.length} 人`}・每 2 分鐘更新一次${LBtab === 'week' ? '・本週＝最近 7 天' : ''}</p>`;
  }
  const curBadges = badgesForGrade(S.grade);
  return `<div class="scr">
   <div class="gradebar"><h1 style="font-size:24px">排行榜</h1>${SESSION && API ? `<button class="linkbtn" onclick="loadLB(true)" ${LBloading ? 'disabled' : ''}>${LBloading ? '更新中…' : '重新整理'}</button>` : ''}</div>
   ${body}
   <div class="sect"><h2>我的徽章（${GRADES[S.grade] || ''}）</h2>
    <div class="card badges">${curBadges.map(b => `<div class="badge ${b.on ? '' : 'off'}" title="${esc(b.desc)}"><span class="medal">${esc(b.g)}</span>${esc(b.name)}</div>`).join('')}</div></div>
  </div>${nav('rank')}`;
};

/* ---------- 連線對戰 ---------- */
// 房間放在伺服器快取；每 2.5 秒問一次伺服器，順便回報自己的進度
let B = null, polling = false, pollPending = false;
const BERR = {
  no_room: '找不到這個房間，請確認房號。', room_started: '這場對戰已經開始了，等下一場吧。', room_full: '房間已經滿了（最多 4 人）。',
  need_players: '至少要 2 個人才能開始。', not_host: '只有開房間的人可以按開始。', slow_down: '操作太快了，請稍等一下。',
  auth: '登入已過期，請重新登入。', mismatch: '你和房主的題庫版本不同，請兩邊都重新整理網頁。',
};
const bErr = r => BERR[r && r.error] || errMsg(r);
const bNow = () => Date.now() + (B && B.off || 0);
function bState() { if (!B) B = { subj: ORDER.find(k => visibleUnitsOf(k).length) || 'en', unit: '', code: '', err: '' }; return B; }
VIEWS.battle = () => {
  const b = bState();
  if (!API || !SESSION) return `<div class="scr"><h1 style="font-size:24px">連線對戰</h1>
   <div class="card sect"><p style="margin:0">對戰要先登入帳號，才能和大家一起玩。</p>
   ${API ? `<button class="btn" onclick="F={name:'',pin:''};go('login')">登入</button>` : `<button class="btn" onclick="F={code:''};go('connect')">輸入連線碼</button>`}</div></div>${nav('battle')}`;
  const subs = ORDER.filter(k => visibleUnitsOf(k).length);
  if (!subs.includes(b.subj)) b.subj = subs[0] || 'en';
  const units = visibleUnitsOf(b.subj);
  if (b.unit && !units.some(u => u.id === b.unit)) b.unit = '';
  return `<div class="scr">
   <h1 style="font-size:24px">連線對戰</h1>
   <p class="muted" style="margin:0">2 到 4 人一起回答同一組題目，答對最多的人贏；一樣多就比誰先完成。</p>
   ${b.err ? `<p class="err">${esc(b.err)}</p>` : ''}
   <div class="card sect"><h2>加入房間</h2>
    <form class="row" onsubmit="event.preventDefault();joinRoom()" novalidate><input id="bcode" class="txt" inputmode="numeric" enterkeyhint="go" autocomplete="off" maxlength="4" placeholder="4 位數房號" value="${esc(b.code)}" oninput="B.code=this.value.replace(/\D/g,'').slice(0,4);this.value=B.code"><button class="btn" type="submit" style="width:auto;flex:none;padding-inline:24px" ${busy ? 'disabled' : ''}>加入</button></form></div>
   <div class="card sect"><h2>開新房間</h2>
    <div class="chips">${subs.map(k => `<button class="chip ${b.subj === k ? 'on' : ''}" onclick="B.subj='${k}';B.unit='';render()">${subjName(k)}</button>`).join('')}</div>
    <div class="opts">${units.map(u => `<button class="opt ${b.unit === u.id ? 'sel' : ''}" onclick="B.unit='${u.id}';render()">${esc(u.name)}<span class="muted small" style="font-weight:500">　${esc(u.grade)}</span></button>`).join('')}</div>
    <button class="btn" onclick="newRoom()" ${!b.unit || busy ? 'disabled' : ''}>${b.unit ? '開房間' : '先選一個單元'}</button></div>
  </div>${nav('battle')}`;
};
async function newRoom() {
  const u = unitById(B.unit); if (!u || busy) return;
  const qids = shuffle(u.levels.flatMap(l => l.qs)).slice(0, 8).map(q => q.id);
  busy = true; B.err = ''; render();
  const r = await api('battle_new', { token: SESSION.token, unit: u.id, qids });
  busy = false;
  if (r && r.ok) enterRoom(r); else { B.err = bErr(r); render(); }
}
async function joinRoom() {
  if (busy) return;
  if (!/^\d{4}$/.test(B.code)) { B.err = '房號是 4 位數字。'; return render(); }
  busy = true; B.err = ''; render();
  const r = await api('battle_join', { token: SESSION.token, code: B.code });
  busy = false;
  if (r && r.ok) enterRoom(r); else { B.err = bErr(r); render(); }
}
function enterRoom(r) {
  if (r.qids.some(id => !QID[id])) { B.err = BERR.mismatch; api('battle_leave', { token: SESSION.token, code: r.code }); return render(); }
  Object.assign(B, { room: r, code: r.code, off: r.now - Date.now(), started: false, mine: null, reward: null, err: '' });
  clearInterval(B.timer); B.timer = setInterval(pollRoom, 2500);
  clearInterval(B.cd); B.cd = setInterval(() => { if (view === 'room' && B.room && B.room.st === 'go') render(); }, 250);
  go('room');
}
function stopBattle() { pollPending = false; if (!B) return; clearInterval(B.timer); clearInterval(B.cd); B.timer = B.cd = null; }
function leaveBattle(fromPop) {
  if (B && B.room && !(B.room.st === 'end')) api('battle_leave', { token: SESSION.token, code: B.room.code });
  stopBattle(); if (B) { B.room = null; B.code = ''; } L = null; go('battle', undefined, { fromPop: !!fromPop, replace: true });
}
async function pollRoom() {
  if (!B || !B.room) return;
  if (!['room', 'lesson', 'bresult'].includes(view) || (view === 'lesson' && !(L && L.battle))) return stopBattle();
  if (polling) { pollPending = true; return; }
  polling = true; pollPending = false;
  let r;
  try { r = await api('battle_tick', Object.assign({ token: SESSION.token, code: B.room.code }, B.started && B.mine ? B.mine : {})); }
  finally { polling = false; }
  if (!B || !B.room) return;
  if (r && r.ok) {
    B.room = r; B.off = r.now - Date.now();
    if (view === 'room' || view === 'bresult') render(); else updateRivals();
    if (view === 'bresult' && r.st === 'end') settleBattle();
  } else if (r && r.error === 'no_room') { stopBattle(); B.room = null; B.err = '房間已經關閉了。'; go('battle'); return; }
  if (pollPending && B && B.room) { pollPending = false; pollRoom(); }
}
async function hostStart() {
  if (busy) return; busy = true; render();
  const r = await api('battle_start', { token: SESSION.token, code: B.room.code });
  busy = false;
  if (r && r.ok) { B.room = r; B.off = r.now - Date.now(); B.err = ''; } else B.err = bErr(r);
  render();
}
const rankPlayers = ps => ps.slice().sort((a, b) => b.s - a.s || (a.d || 9e15) - (b.d || 9e15));
function playerRows(r, showScore) {
  const n = r.qids.length;
  return rankPlayers(r.players).map((p, i) => `<div class="lbr ${p.me ? 'me' : ''}"><span class="num" style="font-weight:700;color:var(--muted)">${showScore ? i + 1 : ''}</span>${avatar(p.n)}<span style="font-weight:700;min-width:0">${esc(p.n)}${p.me ? '（你）' : ''}${p.host ? '<span class="muted small" style="font-weight:500">　房主</span>' : ''}</span><span class="num" style="font-weight:700">${showScore ? `${p.s} / ${n}` : ''}</span></div>`).join('');
}
VIEWS.room = () => {
  if (!B || !B.room) { view = 'battle'; return VIEWS.battle(); }
  const r = B.room, u = unitById(r.unit);
  const cd = r.st === 'go' ? Math.ceil((r.t0 - bNow()) / 1000) : null;
  if (cd !== null && cd <= 0) { setTimeout(startBattle, 0); }
  return `<div class="scr">
   <div class="maphead" style="background:${u ? SUBJECTS[u.subject].color : 'var(--brand)'}"><div><div class="small" style="opacity:.9;font-weight:700">連線對戰・${r.qids.length} 題</div><h2>${esc(u ? u.name : '')}</h2></div><button class="back" onclick="leaveBattle()">離開</button></div>
   <div class="card center" style="padding:20px">${cd !== null ? `<div class="muted">準備開始</div><div class="roomcode num">${cd > 0 ? cd : 'GO!'}</div>`
      : `<div class="muted">房號</div><div class="roomcode num">${r.code}</div><button type="button" class="copy-btn" onclick="copyText('${r.code}',this)">複製房號</button><p class="muted small" style="margin:0">請對方到「對戰」頁輸入這個房號</p>`}</div>
   ${B.err ? `<p class="err">${esc(B.err)}</p>` : ''}
   <div class="sect"><h2>已加入（${r.players.length} / 4）</h2><div class="card lb">${playerRows(r, false)}</div></div>
   ${cd === null ? (r.host ? `<button class="btn" onclick="hostStart()" ${r.players.length < 2 || busy ? 'disabled' : ''}>${r.players.length < 2 ? '等待其他人加入…' : '開始對戰'}</button>` : '<p class="muted" style="text-align:center;margin:0">等房主按「開始對戰」…</p>') : ''}
  </div>`;
};
function startBattle() {
  if (!B || !B.room || B.started || view !== 'room') return;
  clearInterval(B.cd); B.cd = null;
  B.started = true;
  const qs = B.room.qids.map(id => QID[id].q), u = unitById(B.room.unit);
  L = { battle: true, u: B.room.unit, s: u ? u.subject : 'en', li: -1, queue: qs.map(q => ({ q, retry: false })), idx: 0, hearts: 99, done: 0, score: 0, total: qs.length, wrong: new Set(), start: Date.now(), autoplay: true };
  B.mine = { i: 0, s: 0, d: 0 };
  prepQ(); go('lesson');
}
function rivalsHtml() {
  if (!B || !B.room) return '';
  const n = B.room.qids.length;
  return B.room.players.map(p => { const i = p.me ? L.done : p.i, sc = p.me ? L.score : p.s; return `<div class="rv ${p.me ? 'me' : ''}"><span class="rvn">${esc(p.n)}${p.me ? '（你）' : ''}</span><div class="pbar"><i style="width:${i / n * 100}%;background:${p.me ? 'var(--ok)' : avColor(p.n)}"></i></div><b class="num">${sc}</b></div>`; }).join('');
}
function updateRivals() { const el = document.getElementById('rivals'); if (el) el.innerHTML = rivalsHtml(); }
function gainXP(xp, sec) {
  const k = dkey(), d = day(k), before = d.xp;
  d.xp += xp; d.sec += sec; S.xp += xp;
  if (before < S.goal && d.xp >= S.goal) { S.streak = S.last === addDays(-1) ? S.streak + 1 : (S.last === k ? S.streak : 1); S.last = k; }
  if (S.xp >= 500 && !S.badges.includes('xp500')) S.badges.push('xp500');
  touch();
}
function finishBattle() {
  B.base = L.score * 5; gainXP(B.base, Math.round((Date.now() - L.start) / 1000));
  go('bresult'); pollRoom();
}
function settleBattle() {
  if (B.reward) return;
  const ps = rankPlayers(B.room.players), rank = ps.findIndex(p => p.me) + 1, win = rank === 1 && ps.length > 1;
  if (win) gainXP(10, 0);
  B.reward = { rank, xp: B.base + (win ? 10 : 0) };
  sfx('done');
  stopBattle(); render();
}
VIEWS.bresult = () => {
  if (!B || !B.room) { view = 'battle'; return VIEWS.battle(); }
  const r = B.room, end = r.st === 'end' && B.reward, win = end && B.reward.rank === 1;
  return `<div class="scr center" style="justify-content:center;padding-bottom:32px">
   ${cat(win ? 'joy' : 'happy', 110, 'bob')}
   <div class="big-title">${!end ? '等其他人完成…' : win ? '你贏了！' : `第 ${B.reward.rank} 名`}</div>
   <div class="card lb" style="align-self:stretch">${playerRows(r, true)}</div>
   ${end ? `<div class="newbadge">${ICON.bolt.replace('currentColor', 'var(--gold)')}獲得 ${B.reward.xp} 點經驗值${win ? '（含勝利獎勵 10 點）' : ''}</div>` : `<p class="muted small" style="margin:0">你答對 ${L ? L.score : 0} 題，已經先拿到 ${B.base} 點經驗值。</p>`}
   <button class="btn" onclick="leaveBattle()">${end ? '再來一場' : '先離開'}</button>
  </div>`;
};

/* ---------- 家長 ---------- */
VIEWS.parent = () => {
  const days = []; for (let i = 6; i >= 0; i--) { const k = addDays(-i), d = new Date(); d.setDate(d.getDate() - i); const sec = (S.days[k] || {}).sec || 0; days.push({ lab: i === 0 ? '今天' : '週' + '日一二三四五六'[d.getDay()], min: sec > 0 ? Math.max(1, Math.round(sec / 60)) : 0 }); }
  const max = Math.max(10, ...days.map(d => d.min)), total = days.reduce((a, d) => a + d.min, 0), active = days.filter(d => d.min > 0).length;
  const gSubjs = ORDER.filter(k => unitsOf(k).some(u => u.range[0] <= S.grade && S.grade <= u.range[1]));
  const acc = (gSubjs.length ? gSubjs : ORDER.filter(k => unitsOf(k).length)).map(k => { const s = S.subj[k] || { c: 0, t: 0 }, p = s.t ? Math.round(s.c / s.t * 100) : null; return `<div class="acc"><b>${subjName(k)}</b><div class="accbar"><i style="width:${p || 0}%;background:${SUBJECTS[k].color}"></i></div><span class="num" style="text-align:right;font-weight:700">${p === null ? '—' : p + '%'}</span></div>`; }).join('');
  const gMistIds = mistakeIds(true);
  const top = gMistIds.slice(0, 3).map(id => {
    const n = S.mist[id], { q, unit } = QID[id], u = unitById(unit), s = SUBJECTS[u ? u.subject : 'en'];
    const ans = q.t === 'listen' ? `${q.a} ${q.say}` : q.a !== undefined ? q.a : q.w !== undefined ? q.w : q.k !== undefined ? q.k + '/' + q.d : q.pairs ? q.pairs.map(p => `${p[0]}=${p[1]}`).join('、') : '配對題';
    return `<div class="mist"><span class="tag" style="background:${s.color}">${u ? subjName(u.subject, u.range[0]) : s.name}</span><div style="flex:1;min-width:0">${fmt(esc(q.p))}<div class="muted small">錯 ${n} 次・正確答案：${fmt(esc(ans))}</div></div></div>`;
  }).join('');
  const account = SESSION
    ? `<p style="margin:0">登入身分：<b>${esc(SESSION.name)}</b>　${syncBadge()}</p><p class="note">進度存在雲端，換裝置用同一組暱稱和密碼登入就能接著玩。</p>${SYNC === 'auth' ? `<button class="btn" onclick="F={name:SESSION.name,pin:''};go('login')">重新登入</button>` : ''}<button class="btn ghost" onclick="logout()">登出</button>`
    : API ? `<p class="note">目前沒有登入，紀錄只存在這台裝置。</p><button class="btn" onclick="openRegister()">建立帳號</button><button class="btn ghost" onclick="F={name:'',pin:''};go('login')">登入已有帳號</button>`
      : `<p class="note">目前沒有登入，紀錄只存在這台裝置。連線後就能建立帳號。</p>`;
  return `<div class="scr">
   <h1 style="font-size:24px">${esc(S.name)}的學習報告</h1>
   ${S.demo ? '<div class="demo">目前顯示的是示範資料，今天的練習會加在上面。</div>' : ''}
   <div class="tiles3"><div class="stat"><b>${total}</b><span>本週分鐘</span></div><div class="stat"><b>${active}<span style="font-size:15px;color:var(--muted)"> / 7</span></b><span>有練習的天數</span></div><div class="stat"><b style="color:var(--brand)">${streakNow()}</b><span>連續天數</span></div></div>
   <div class="card sect"><h2>最近 7 天練習時間（分鐘）</h2>
    <div class="bars">${days.map(d => `<div class="barc"><span class="v">${d.min}</span><i class="${d.min ? '' : 'zero'}" style="height:${d.min / max * 110}px"></i><span class="muted">${d.lab}</span></div>`).join('')}</div></div>
   <div class="card sect"><h2>各科正確率（${GRADES[S.grade] || ''}）</h2>${acc}</div>
   <div class="card sect"><h2>最常錯的題目（${GRADES[S.grade] || ''}）</h2>${top || `<p class="muted" style="margin:0">${GRADES[S.grade] || ''}還沒有錯題紀錄。</p>`}${gMistIds.length ? `<button class="btn" onclick="startMistakeReview('parent',true)">馬上練習錯題（共 ${gMistIds.length} 題）</button>` : ''}</div>
   <div class="card sect"><h2>年級</h2>
    <div class="chips">${GRADES.map((g, i) => `<button class="chip ${S.grade === i ? 'on' : ''}" onclick="S.grade=${i};LBat=0;touch();render()">${g}</button>`).join('')}</div>
    <p class="note">首頁與徽章會跟著這個年級切換。</p></div>
   <div class="card sect"><h2>每日目標</h2>
    <div class="chips">${[30, 50, 100].map(n => `<button class="chip ${S.goal === n ? 'on' : ''}" onclick="S.goal=${n};touch();render()">${n} 點</button>`).join('')}</div>
    <p class="note">一關大約 5 分鐘，可拿 40 到 70 點。</p></div>
   <div class="card sect"><h2>作答音效</h2>
    <div class="chips"><button class="chip ${SFX ? 'on' : ''}" onclick="setSfx(true)">開啟</button><button class="chip ${SFX ? '' : 'on'}" onclick="setSfx(false)">靜音</button></div>
    <p class="note">答對、答錯與過關時會播放輕柔提示音。</p></div>
   <div class="card sect"><h2>畫面顏色</h2>
    <div class="chips">${[['auto', '跟著手機'], ['light', '淺色'], ['dark', '深色']].map(([k, n]) => `<button class="chip ${THEME === k ? 'on' : ''}" onclick="setTheme('${k}')">${n}</button>`).join('')}</div>
    <p class="note">手機開夜間模式時，畫面會自動變成深色。如果看不清楚，可以固定成淺色。</p></div>
   <div class="card sect"><h2>帳號</h2>${account}</div>
   <div class="card sect"><h2>連線</h2>${API && !CFG.apiUrl ? `<p class="note">這台裝置已經連上虎虎學堂伺服器。要讓另一台裝置連線，用它的相機掃下面的 QR 碼。</p>
    <div id="qr" style="display:flex;flex-direction:column;align-items:center"></div>
    <button class="btn ghost" onclick="showQR()">顯示連線 QR 碼</button>
    ${confirmDisconnect ? `<p style="margin:0">確定要取消這台裝置的伺服器連線嗎？取消後需要重新掃 QR 碼或輸入連線碼。</p><div class="row"><button class="btn bad" onclick="disconnect()">確定取消</button><button class="btn ghost" onclick="confirmDisconnect=false;render()">保留連線</button></div>`
      : `<button class="linkbtn" style="align-self:flex-start" onclick="confirmDisconnect=true;render()">取消這台裝置的連線</button>`}`
      : API ? '<p class="note">已連線。</p>' : `<p class="note">還沒連線，進度只存在這台裝置。</p><button class="btn ghost" onclick="F={code:''};go('connect')">輸入連線碼</button>`}</div>
   ${!SESSION ? `<div class="card sect"><h2>重新開始</h2>
    ${confirmReset ? `<p style="margin:0">確定要清除這台裝置上的紀錄，回到歡迎畫面嗎？</p><div class="row"><button class="btn bad" onclick="resetAll()">清除</button><button class="btn ghost" onclick="confirmReset=false;render()">取消</button></div>`
        : `<button class="btn ghost" onclick="confirmReset=true;render()">清除紀錄</button>`}</div>` : ''}
  </div>${nav('parent')}`;
};
function resetAll() { store.del(localKey()); S = blank(); confirmReset = false; go('welcome'); }

/* ---------- 啟動 ---------- */
function loadRemoteContent() {
  api('content').then(r => {
    if (r && r.ok && r.questions && r.questions.length) {
      store.set('huhu-content', { units: r.units, questions: r.questions, version: r.version });
      buildContent(r); if (['home', 'subject', 'map', 'rank', 'parent'].includes(view) && !isTyping()) render();
    }
  }).catch(() => { });
}
async function boot() {
  render();
  const cached = store.get('huhu-content');
  if (cached && cached.questions) buildContent(cached);
  await Promise.all([
    UNITS.length ? null : fetch('data/content.json', { cache: 'no-cache' }).then(r => r.json()).then(c => buildContent(c)).catch(() => { }),
    fetch('data/adult_en.json', { cache: 'no-cache' }).then(r => r.json()).then(v => { ADULT_VOCAB = v; appendAdultEn(); }).catch(() => { }),
  ]);
  // 連線連結：…/#c=連線碼 → 存到這台裝置，並把網址列的連線碼清掉
  const m = location.hash.match(/[#&]c=([A-Za-z0-9_-]+)/);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search);
    const url = codeToUrl(m[1]);
    if (url && url !== API) await connectWith(url);
  }
  view = S.started ? 'home' : 'welcome'; pushNav(true); render();
  if (!API) return;
  loadRemoteContent();
  if (SESSION) {
    try {
      const r = await api('load', { token: SESSION.token });
      if (r && r.ok) { await adoptServer(r, true); if (view === 'welcome' || view === 'loading') view = 'home'; if (['home', 'subject', 'map', 'rank', 'parent'].includes(view) && !isTyping()) render(); }
      else if (r && r.error === 'auth') { setSync('auth'); if (['home', 'rank', 'parent'].includes(view) && !isTyping()) render(); }
      else setSync('bad');
    } catch (e) { setSync('bad'); }
  }
}
boot();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
