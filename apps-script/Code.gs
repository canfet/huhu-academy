/**
 * 虎虎學堂 後端（Google Apps Script）
 *
 * 這份程式要「綁在」Google 試算表上：打開試算表 → 擴充功能 → Apps Script → 貼上。
 * 第一次使用請執行 setup()，詳細步驟見 docs/DEPLOY.md。
 *
 * 防濫用保護：
 *  - 全站每分鐘請求上限、每小時註冊上限、每位學生存檔頻率上限
 *  - 註冊需要瀏覽器先做一小段運算（proof of work），擋掉大量自動註冊
 *  - 同一個暱稱密碼錯 5 次鎖 15 分鐘；全站短時間錯太多次，暫停所有登入 5 分鐘
 *  - 可設定邀請碼（INVITE_CODE），沒有邀請碼不能註冊
 *  - 可一鍵暫停註冊（REGISTER_OPEN=0）或暫停寫入（MAINTENANCE=1）
 *  - 密碼加鹽、加密鑰（PEPPER）多次雜湊後才存，試算表裡看不到密碼
 *  - 登入權杖只存雜湊值；存檔資料會檢查格式與大小，經驗值暴增會被拒絕
 */

const SHEETS = {
  units: { name: '單元', headers: ['科目', '單元代號', '單元名稱', '年級', '排序', '關卡名稱', '啟用'], text: 6, check: 7 },
  questions: { name: '題庫', headers: ['題號', '單元代號', '關卡', '題型', '題目', '圖片', '答案', '錯誤選項', '補充', '解說', '啟用'], text: 10, check: 11 },
  users: { name: '帳號', headers: ['帳號ID', '暱稱', '暱稱索引', '鹽', '密碼雜湊', '年級', '每日目標', '建立時間', '最後登入', '版本', '總經驗值', '連續天數', '更新時間', '進度資料'], text: 5 },
  sessions: { name: '登入紀錄', headers: ['權杖雜湊', '帳號ID', '建立時間', '到期時間'], text: 2 },
};
const U = { id: 0, name: 1, key: 2, salt: 3, hash: 4, grade: 5, goal: 6, created: 7, last: 8, rev: 9, xp: 10, streak: 11, updated: 12, data: 13 };
const UCOLS = 14;

const LIMITS = {
  globalPerMin: 1000,       // 全站每分鐘最多請求數（對戰時每人約每 3 秒一次）
  registerPerHour: 30,      // 每小時最多註冊數（可用 REGISTER_PER_HOUR 覆蓋）
  loginFailPerName: 5,      // 同一暱稱連續錯幾次就鎖
  lockSeconds: 900,         // 鎖多久（秒）
  loginFailGlobalPerMin: 60,// 全站每分鐘登入失敗上限，超過暫停登入 5 分鐘
  savePer10Min: 40,         // 每位學生 10 分鐘內最多存檔次數
  maxBodyChars: 60000,      // 單次請求大小上限
  maxDataChars: 40000,      // 進度資料大小上限
  maxXpPerSave: 600,        // 單次存檔經驗值最多增加多少
  maxXpFirstSave: 20000,    // 新帳號第一次存檔（帶入試玩進度）最多多少
  sessionDays: 30,          // 登入有效天數
  powPrefix: '000',         // 註冊運算難度（0 越多越難）
  hashRounds: 300,          // 密碼雜湊次數
  contentCacheSec: 600,     // 題庫快取秒數
  battlePer10Min: 300,      // 每位學生 10 分鐘內最多對戰請求數
  battleQuestions: 8,       // 對戰題數
  battleMaxPlayers: 4,      // 一個房間最多幾人
  battleSeconds: 300,       // 對戰開始後最多幾秒就結算
};

/* ================= 網址進入點 ================= */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'ping';
  return out_(route_({ action: action === 'content' ? 'content' : 'ping' }));
}
function doPost(e) {
  let req;
  try {
    const body = (e && e.postData && e.postData.contents) || '';
    if (body.length > LIMITS.maxBodyChars) return out_(err_('too_big'));
    req = JSON.parse(body);
  } catch (x) { return out_(err_('bad_request')); }
  return out_(route_(req || {}));
}
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
const ok_ = (o) => Object.assign({ ok: true }, o || {});
const err_ = (code, extra) => Object.assign({ ok: false, error: code }, extra || {});

function route_(req) {
  try {
    if (!rateOk_('g', LIMITS.globalPerMin, 60)) return err_('busy');
    const p = props_();
    const writesOff = p.getProperty('MAINTENANCE') === '1';
    switch (String(req.action || '')) {
      case 'ping': return ok_({ service: 'huhu' });
      case 'content': return ok_(getContent_());
      case 'config': return ok_({ inviteRequired: !!p.getProperty('INVITE_CODE'), powPrefix: LIMITS.powPrefix, registerOpen: p.getProperty('REGISTER_OPEN') !== '0' });
      case 'register': return writesOff ? err_('maintenance') : register_(req);
      case 'login': return login_(req);
      case 'load': return load_(req);
      case 'save': return writesOff ? err_('maintenance') : save_(req);
      case 'logout': return logout_(req);
      case 'leaderboard': return leaderboard_(req);
      case 'battle_new': return battleNew_(req);
      case 'battle_join': return battleJoin_(req);
      case 'battle_start': return battleStart_(req);
      case 'battle_tick': return battleTick_(req);
      case 'battle_leave': return battleLeave_(req);
      default: return err_('unknown_action');
    }
  } catch (x) {
    console.error(x && x.stack || x);
    return err_('server');
  }
}

/* ================= 題庫 ================= */
function getContent_() {
  const cache = CacheService.getScriptCache();
  const hit = getChunked_(cache, 'content');
  if (hit) return JSON.parse(hit);
  const on = v => { const s = String(v).trim().toUpperCase(); return s !== 'FALSE' && s !== '否' && s !== '0'; };
  const units = rows_('units').filter(r => r[1] && on(r[6])).map(r => ({
    subject: String(r[0]).trim(), unit: String(r[1]).trim(), name: String(r[2]), grade: String(r[3]), order: Number(r[4]) || 0, levels: String(r[5]),
  }));
  const questions = rows_('questions').filter(r => r[0] && on(r[10])).map(r => ({
    id: String(r[0]).trim(), unit: String(r[1]).trim(), level: Number(r[2]) || 1, type: String(r[3]).trim(), prompt: String(r[4]), pic: String(r[5]),
    answer: String(r[6]), options: String(r[7]), extra: String(r[8]), explain: String(r[9]),
  }));
  const data = { version: Date.now(), units: units, questions: questions };
  putChunked_(cache, 'content', JSON.stringify(data), LIMITS.contentCacheSec);
  return data;
}
function rows_(key) {
  const sh = sheet_(key), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, SHEETS[key].headers.length).getDisplayValues();
}

/* ================= 帳號 ================= */
function register_(r) {
  const p = props_();
  if (p.getProperty('REGISTER_OPEN') === '0') return err_('closed');
  const name = cleanName_(r.name); if (!name) return err_('bad_name');
  const pin = String(r.pin || ''); if (!/^\d{4}$/.test(pin)) return err_('bad_pin');
  const invite = p.getProperty('INVITE_CODE');
  if (invite && String(r.invite || '').trim() !== invite) return err_('bad_invite');

  // proof of work：瀏覽器必須先算出讓雜湊開頭為 000 的數字
  const ts = Number(r.ts), nonce = String(r.nonce || '');
  if (!ts || Math.abs(Date.now() - ts) > 10 * 60 * 1000 || !/^\d{1,8}$/.test(nonce)) return err_('bad_pow');
  if (sha256_(name + '|' + ts + '|' + nonce).indexOf(LIMITS.powPrefix) !== 0) return err_('bad_pow');
  const cache = CacheService.getScriptCache(), powKey = 'pow:' + sha256_(name + ts + nonce);
  if (cache.get(powKey)) return err_('bad_pow');
  cache.put(powKey, '1', 900);

  const perHour = Number(p.getProperty('REGISTER_PER_HOUR')) || LIMITS.registerPerHour;
  if (!rateOk_('reg', perHour, 3600)) return err_('busy_register');

  const grade = clampInt_(r.grade, 0, 7, 0), goal = [30, 50, 100].indexOf(Number(r.goal)) >= 0 ? Number(r.goal) : 50;
  const key = name.toLowerCase();
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  let id;
  try {
    const sh = sheet_('users');
    if (findRow_(sh, U.key, key)) return err_('name_taken');
    id = 'u' + Utilities.getUuid().replace(/-/g, '').slice(0, 15);
    const salt = Utilities.getUuid(), now = new Date();
    sh.appendRow([id, name, key, salt, hashPin_(pin, salt), grade, goal, now, now, 0, 0, 0, now, '']);
  } finally { lock.releaseLock(); }
  return ok_({ token: newSession_(id), profile: { id: id, name: name, grade: grade, goal: goal }, rev: 0, data: null });
}

function login_(r) {
  const name = cleanName_(r.name), pin = String(r.pin || '');
  if (!name || !/^\d{4}$/.test(pin)) return err_('bad_login', { left: 0 });
  const cache = CacheService.getScriptCache();
  if (cache.get('lockall')) return err_('busy');
  const key = name.toLowerCase(), fk = 'fail:' + sha256_(key);
  const fails = Number(cache.get(fk) || 0);
  if (fails >= LIMITS.loginFailPerName) return err_('locked');
  const sh = sheet_('users'), row = findRow_(sh, U.key, key);
  let v = null, good = false;
  if (row) { v = sh.getRange(row, 1, 1, UCOLS).getValues()[0]; good = hashPin_(pin, v[U.salt]) === v[U.hash]; }
  else hashPin_(pin, 'x'); // 讓「沒有這個人」和「密碼錯」花一樣的時間
  if (!good) {
    cache.put(fk, String(fails + 1), LIMITS.lockSeconds);
    if (!rateOk_('lf', LIMITS.loginFailGlobalPerMin, 60)) cache.put('lockall', '1', 300);
    return err_('bad_login', { left: LIMITS.loginFailPerName - fails - 1 });
  }
  cache.remove(fk);
  sh.getRange(row, U.last + 1).setValue(new Date());
  return ok_(Object.assign({ token: newSession_(v[U.id]) }, userPayload_(v)));
}

function load_(r) {
  const uid = auth_(r.token); if (!uid) return err_('auth');
  const sh = sheet_('users'), row = findRow_(sh, U.id, uid); if (!row) return err_('auth');
  return ok_(userPayload_(sh.getRange(row, 1, 1, UCOLS).getValues()[0]));
}

function save_(r) {
  const uid = auth_(r.token); if (!uid) return err_('auth');
  if (!rateOk_('s:' + uid, LIMITS.savePer10Min, 600)) return err_('slow_down');
  if (!r.data || typeof r.data !== 'object') return err_('bad_data');
  const clean = sanitize_(r.data), json = JSON.stringify(clean);
  if (json.length > LIMITS.maxDataChars) return err_('too_big');
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const sh = sheet_('users'), row = findRow_(sh, U.id, uid); if (!row) return err_('auth');
    const v = sh.getRange(row, 1, 1, UCOLS).getValues()[0];
    const rev = Number(v[U.rev]) || 0;
    if (Number(r.baseRev) !== rev) return err_('conflict', { rev: rev, data: parse_(v[U.data]) });
    // 第一次存檔可能帶著試玩時的進度，額度放寬
    if (clean.xp - (Number(v[U.xp]) || 0) > (rev === 0 ? LIMITS.maxXpFirstSave : LIMITS.maxXpPerSave)) return err_('bad_data');
    sh.getRange(row, U.grade + 1, 1, 2).setValues([[clean.grade, clean.goal]]);
    sh.getRange(row, U.rev + 1, 1, 5).setValues([[rev + 1, clean.xp, clean.streak, new Date(), json]]);
    return ok_({ rev: rev + 1 });
  } finally { lock.releaseLock(); }
}

function logout_(r) {
  const t = String(r.token || ''); if (!/^[0-9a-f]{64}$/.test(t)) return ok_();
  const h = sha256_(t), sh = sheet_('sessions'), row = findRow_(sh, 0, h);
  if (row) sh.deleteRow(row);
  CacheService.getScriptCache().remove('tok:' + h);
  return ok_();
}

function userPayload_(v) {
  return { profile: { id: v[U.id], name: v[U.name], grade: Number(v[U.grade]) || 0, goal: Number(v[U.goal]) || 50 }, rev: Number(v[U.rev]) || 0, data: parse_(v[U.data]) };
}
function parse_(s) { try { return s ? JSON.parse(s) : null; } catch (x) { return null; } }

/* ================= 排行榜 ================= */
// 只回傳暱稱、年級、經驗值；每 2 分鐘重新計算一次
function leaderboard_(r) {
  const uid = auth_(r.token); if (!uid) return err_('auth');
  const cache = CacheService.getScriptCache();
  let lb = null;
  try { lb = parse_(getChunked_(cache, 'lb')); } catch (e) { lb = null; }
  if (!Array.isArray(lb)) {
    const sh = sheet_('users'), n = sh.getLastRow() - 1, keys = [];
    for (let i = 0; i < 7; i++) keys.push(new Date(Date.now() + 8 * 3600e3 - i * 864e5).toISOString().slice(0, 10)); // 臺灣時間最近 7 天
    const rows = n > 0 ? sh.getRange(2, 1, n, UCOLS).getValues() : [];
    lb = rows.filter(v => v[U.id] && v[U.name]).map(v => {
      const p = parse_(v[U.data]), d = p && typeof p === 'object' ? p : {}, days = d.days && typeof d.days === 'object' ? d.days : {};
      return { id: String(v[U.id]), n: String(v[U.name]), g: Number(v[U.grade]) || 0, w: keys.reduce((a, k) => a + ((days[k] && Number(days[k].xp)) || 0), 0), x: Number(v[U.xp]) || 0 };
    });
    try { putChunked_(cache, 'lb', JSON.stringify(lb), 120); } catch (e) { }
  }
  const hasGrade = r.grade !== undefined && r.grade !== '' && r.grade !== null && isFinite(Number(r.grade));
  const gFilter = hasGrade ? clampInt_(r.grade, 0, 7, -1) : -1;
  const pool = gFilter >= 0 ? lb.filter(p => p.g === gFilter) : lb;
  const pack = (key) => {
    const all = pool.slice().sort((a, b) => (b[key] - a[key]) || String(a.n).localeCompare(String(b.n)));
    const top = all.slice(0, 50).map((p, i) => ({ r: i + 1, n: p.n, g: p.g, v: p[key], me: p.id === uid }));
    const mi = all.findIndex(p => p.id === uid);
    if (mi >= 50) top.push({ r: mi + 1, n: all[mi].n, g: all[mi].g, v: all[mi][key], me: true });
    return top;
  };
  return ok_({ week: pack('w'), total: pack('x'), count: lb.length, gradeCount: pool.length });
}

/* ================= 連線對戰 ================= */
// 房間只放在快取（20 分鐘自動消失），不寫進試算表
function battleUser_(r) {
  const uid = auth_(r.token); if (!uid) return { e: err_('auth') };
  if (!rateOk_('b:' + uid, LIMITS.battlePer10Min, 600)) return { e: err_('slow_down') };
  return { uid: uid };
}
function roomGet_(code) { return /^\d{4}$/.test(String(code || '')) ? parse_(CacheService.getScriptCache().get('room:' + code)) : null; }
function roomPut_(room) { CacheService.getScriptCache().put('room:' + room.code, JSON.stringify(room), 1200); }
function roomView_(room, uid) {
  const now = Date.now();
  if (room.st === 'go' && now > room.t0 + LIMITS.battleSeconds * 1000) room.st = 'end';
  const ps = Object.keys(room.p).map(k => { const p = room.p[k]; return { n: p.n, i: p.i, s: p.s, d: p.d, me: k === uid, host: k === room.host }; });
  if (room.st === 'go' && ps.every(p => p.d)) room.st = 'end';
  return ok_({ code: room.code, unit: room.unit, qids: room.qids, st: room.st, t0: room.t0, now: now, host: room.host === uid, players: ps });
}
function userName_(uid) {
  const sh = sheet_('users'), row = findRow_(sh, U.id, uid);
  return row ? String(sh.getRange(row, U.name + 1).getValue()) : null;
}
function battleNew_(r) {
  const u = battleUser_(r); if (u.e) return u.e;
  const qids = Array.isArray(r.qids) ? r.qids.map(String).filter(x => /^[A-Za-z0-9_-]{1,40}$/.test(x)).slice(0, LIMITS.battleQuestions) : [];
  if (qids.length < 3 || !/^[A-Za-z0-9_-]{1,30}$/.test(String(r.unit || ''))) return err_('bad_data');
  const name = userName_(u.uid); if (!name) return err_('auth');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    let code = '';
    for (let k = 0; k < 20 && !code; k++) { const c = String(1000 + Math.floor(Math.random() * 9000)); if (!roomGet_(c)) code = c; }
    if (!code) return err_('busy');
    const room = { code: code, unit: String(r.unit), qids: qids, host: u.uid, st: 'wait', t0: 0, p: {} };
    room.p[u.uid] = { n: name, i: 0, s: 0, d: 0 };
    roomPut_(room);
    return roomView_(room, u.uid);
  } finally { lock.releaseLock(); }
}
function battleJoin_(r) {
  const u = battleUser_(r); if (u.e) return u.e;
  if (!rateOk_('bj:' + u.uid, 20, 60)) return err_('slow_down'); // 防止亂猜房號
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const room = roomGet_(r.code); if (!room) return err_('no_room');
    if (!room.p[u.uid]) {
      if (room.st !== 'wait') return err_('room_started');
      if (Object.keys(room.p).length >= LIMITS.battleMaxPlayers) return err_('room_full');
      const name = userName_(u.uid); if (!name) return err_('auth');
      room.p[u.uid] = { n: name, i: 0, s: 0, d: 0 };
      roomPut_(room);
    }
    return roomView_(room, u.uid);
  } finally { lock.releaseLock(); }
}
function battleStart_(r) {
  const u = battleUser_(r); if (u.e) return u.e;
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const room = roomGet_(r.code); if (!room || !room.p[u.uid]) return err_('no_room');
    if (room.host !== u.uid) return err_('not_host');
    if (room.st === 'wait') {
      if (Object.keys(room.p).length < 2) return err_('need_players');
      room.st = 'go'; room.t0 = Date.now() + 4000; roomPut_(room);
    }
    return roomView_(room, u.uid);
  } finally { lock.releaseLock(); }
}
function battleTick_(r) {
  const u = battleUser_(r); if (u.e) return u.e;
  let room = roomGet_(r.code); if (!room || !room.p[u.uid]) return err_('no_room');
  const me = room.p[u.uid], n = room.qids.length;
  if (room.st === 'go' && r.i !== undefined) {
    const i = clampInt_(r.i, 0, n, me.i), s = clampInt_(r.s, 0, i, me.s);
    if (i > me.i || s > me.s || (r.d && !me.d)) {
      const lock = LockService.getScriptLock(); lock.waitLock(10000);
      try {
        room = roomGet_(r.code); const p = room && room.p[u.uid]; if (!p) return err_('no_room');
        p.i = Math.max(p.i, i); p.s = Math.max(p.s, Math.min(s, p.i)); if (r.d || p.i >= n) p.d = p.d || Date.now();
        roomPut_(room);
      } finally { lock.releaseLock(); }
    }
  }
  return roomView_(room, u.uid);
}
function battleLeave_(r) {
  const u = battleUser_(r); if (u.e) return u.e;
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const room = roomGet_(r.code); if (!room || !room.p[u.uid]) return ok_();
    if (room.st === 'wait') {
      delete room.p[u.uid];
      const left = Object.keys(room.p);
      if (!left.length) { CacheService.getScriptCache().remove('room:' + room.code); return ok_(); }
      if (room.host === u.uid) room.host = left[0];
    } else room.p[u.uid].d = room.p[u.uid].d || Date.now();
    roomPut_(room);
    return ok_();
  } finally { lock.releaseLock(); }
}

/* ================= 登入權杖 ================= */
function newSession_(uid) {
  maybeCleanupSessions_();
  const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  const h = sha256_(token), now = new Date();
  sheet_('sessions').appendRow([h, uid, now, new Date(now.getTime() + LIMITS.sessionDays * 864e5)]);
  CacheService.getScriptCache().put('tok:' + h, uid, 21600);
  return token;
}
function maybeCleanupSessions_() {
  try {
    const p = props_(), now = Date.now(), last = Number(p.getProperty('LAST_SESSION_CLEANUP') || 0);
    if (now - last < 864e5) return;
    p.setProperty('LAST_SESSION_CLEANUP', String(now));
    cleanupSessions();
  } catch (e) { }
}
function auth_(token) {
  token = String(token || ''); if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const h = sha256_(token), cache = CacheService.getScriptCache(), hit = cache.get('tok:' + h);
  if (hit) return hit;
  const sh = sheet_('sessions'), row = findRow_(sh, 0, h); if (!row) return null;
  const v = sh.getRange(row, 1, 1, 4).getValues()[0];
  if (new Date(v[3]) < new Date()) return null;
  cache.put('tok:' + h, v[1], 21600);
  return v[1];
}

/* ================= 資料檢查 ================= */
function sanitize_(d) {
  const num = (x, max) => { x = Number(x); return isFinite(x) && x >= 0 ? Math.min(Math.floor(x), max) : 0; };
  const o = {
    name: '', xp: num(d.xp, 1e7), streak: num(d.streak, 10000), last: /^\d{4}-\d\d-\d\d$/.test(d.last) ? d.last : '',
    goal: [30, 50, 100].indexOf(Number(d.goal)) >= 0 ? Number(d.goal) : 50, grade: num(d.grade, 7),
    days: {}, prog: {}, subj: {}, mist: {}, badges: [],
  };
  o.name = cleanName_(d.name) || '';
  const days = d.days && typeof d.days === 'object' ? Object.keys(d.days).filter(k => /^\d{4}-\d\d-\d\d$/.test(k)).sort().slice(-90) : [];
  days.forEach(k => { const x = d.days[k] || {}; o.days[k] = { xp: num(x.xp, 5000), sec: num(x.sec, 86400), c: num(x.c, 5000), t: num(x.t, 5000) }; });
  if (d.prog && typeof d.prog === 'object') Object.keys(d.prog).filter(k => /^[A-Za-z0-9_-]{1,30}$/.test(k)).slice(0, 300).forEach(k => {
    const a = Array.isArray(d.prog[k]) ? d.prog[k].slice(0, 20) : []; o.prog[k] = a.map(x => num(x, 3));
  });
  if (d.subj && typeof d.subj === 'object') Object.keys(d.subj).filter(k => /^[a-z]{2}$/.test(k)).slice(0, 10).forEach(k => {
    const x = d.subj[k] || {}; o.subj[k] = { c: num(x.c, 1e6), t: num(x.t, 1e6) };
  });
  if (d.mist && typeof d.mist === 'object') Object.keys(d.mist).filter(k => /^[A-Za-z0-9_-]{1,40}$/.test(k)).slice(0, 400).forEach(k => { o.mist[k] = num(d.mist[k], 1e5); });
  if (Array.isArray(d.badges)) o.badges = d.badges.filter(b => /^[a-z0-9]{1,20}$/.test(b)).slice(0, 80);
  return o;
}
function cleanName_(s) {
  s = String(s || '').trim().replace(/\s+/g, ' ');
  if (s.length < 1 || s.length > 12) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(s)) return null; // 開頭不能是 = + - @，避免被試算表當成公式
  return s;
}
function clampInt_(x, lo, hi, dflt) { x = Math.floor(Number(x)); return isFinite(x) ? Math.max(lo, Math.min(hi, x)) : dflt; }

/* ================= 共用小工具 ================= */
function props_() { return PropertiesService.getScriptProperties(); }
function sheet_(key) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS[key].name);
  if (!sh) throw new Error('找不到工作表「' + SHEETS[key].name + '」，請先執行 setup()');
  return sh;
}
function findRow_(sh, col, val) {
  const last = sh.getLastRow(); if (last < 2) return 0;
  const f = sh.getRange(2, col + 1, last - 1, 1).createTextFinder(String(val)).matchEntireCell(true).matchCase(true).findNext();
  return f ? f.getRow() : 0;
}
function sha256_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function hashPin_(pin, salt) {
  const pepper = props_().getProperty('PEPPER') || '';
  let h = salt + ':' + pin;
  for (let i = 0; i < LIMITS.hashRounds; i++) h = sha256_(h + pepper);
  return h;
}
function rateOk_(key, limit, windowSec) {
  const cache = CacheService.getScriptCache();
  const k = 'rl:' + key + ':' + Math.floor(Date.now() / 1000 / windowSec);
  const n = Number(cache.get(k) || 0) + 1;
  cache.put(k, String(n), windowSec + 5);
  return n <= limit;
}
function putChunked_(cache, key, str, ttl) {
  const size = 25000, n = Math.ceil(str.length / size), obj = {};
  for (let i = 0; i < n; i++) obj[key + ':' + i] = str.substr(i * size, size);
  obj[key + ':n'] = String(n);
  cache.putAll(obj, ttl);
}
function getChunked_(cache, key) {
  const n = Number(cache.get(key + ':n') || 0); if (!n) return null;
  const keys = []; for (let i = 0; i < n; i++) keys.push(key + ':' + i);
  const m = cache.getAll(keys); let s = '';
  for (const k of keys) { if (m[k] == null) return null; s += m[k]; }
  return s;
}

/* ================= 管理功能（在編輯器或試算表選單執行） ================= */

/** 第一次使用：建立工作表、產生密鑰、匯入預設題庫。可以重複執行，不會刪資料。 */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('請從試算表的「擴充功能 > Apps Script」開啟這份程式再執行。');
  Object.keys(SHEETS).forEach(k => {
    const def = SHEETS[k];
    let sh = ss.getSheetByName(def.name) || ss.insertSheet(def.name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold').setBackground('#FDEBD8');
      sh.setFrozenRows(1);
    }
    // 純文字格式：避免 3/4 被試算表自動改成日期
    sh.getRange(2, 1, sh.getMaxRows() - 1, def.text).setNumberFormat('@');
  });
  const p = props_();
  if (!p.getProperty('PEPPER')) p.setProperty('PEPPER', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  if (!p.getProperty('SITE_URL')) p.setProperty('SITE_URL', 'https://canfet.github.io/huhu-academy');
  const first = ss.getSheets()[0];
  if (first.getName() !== SHEETS.units.name && first.getLastRow() === 0 && ss.getSheets().length > 4) ss.deleteSheet(first);
  if (sheet_('questions').getLastRow() < 2) importContent_();
  clearCache();
  console.log('完成！接下來請按「部署 > 新增部署作業」，類型選「網頁應用程式」。');
}

/** 從網站的 data/content.json 匯入預設題庫（會覆蓋「單元」和「題庫」工作表）。 */
function importContent_() {
  const url = props_().getProperty('SITE_URL') + '/data/content.json';
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('讀不到預設題庫：' + url + '（網站上線了嗎？）');
  const c = JSON.parse(res.getContentText('UTF-8'));
  const write = (key, rows) => {
    const sh = sheet_(key), def = SHEETS[key];
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, def.headers.length).clearContent().removeCheckboxes();
    if (!rows.length) return;
    sh.getRange(2, 1, rows.length, def.text).setNumberFormat('@');
    sh.getRange(2, 1, rows.length, def.headers.length).setValues(rows);
    sh.getRange(2, def.check, rows.length, 1).insertCheckboxes().check();
  };
  write('units', c.units.map(u => [u.subject, u.unit, u.name, u.grade, String(u.order), u.levels, true]));
  write('questions', c.questions.map(q => [q.id, q.unit, String(q.level), q.type, q.prompt, q.pic, q.answer, q.options, q.extra, q.explain, true]));
  sheet_('questions').autoResizeColumns(1, 4);
  console.log('匯入 ' + c.units.length + ' 個單元、' + c.questions.length + ' 道題目');
}

/** 只匯入試算表裡還沒有的單元和題目（依單元代號、題號判斷），不會改到已經存在的內容。 */
function importNewContent() {
  const url = props_().getProperty('SITE_URL') + '/data/content.json';
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('讀不到題庫：' + url);
  const c = JSON.parse(res.getContentText('UTF-8'));
  const append = (key, rows, idOf, idCol) => {
    const sh = sheet_(key), def = SHEETS[key], n = sh.getLastRow() - 1;
    const have = new Set(n > 0 ? sh.getRange(2, idCol + 1, n, 1).getDisplayValues().map(r => String(r[0]).trim()) : []);
    const add = rows.filter(r => !have.has(idOf(r)));
    if (!add.length) return 0;
    const start = sh.getLastRow() + 1;
    sh.getRange(start, 1, add.length, def.text).setNumberFormat('@');
    sh.getRange(start, 1, add.length, def.headers.length).setValues(add);
    sh.getRange(start, def.check, add.length, 1).insertCheckboxes().check();
    return add.length;
  };
  const u = append('units', c.units.map(u => [u.subject, u.unit, u.name, u.grade, String(u.order), u.levels, true]), r => r[1], 1);
  // 已經有的單元：如果預設題庫的關卡比較多，只把多出來的關卡名稱接在後面（手動改過的名稱不動）
  const ush = sheet_('units'), un = ush.getLastRow() - 1;
  if (un > 0) {
    const def = {}; c.units.forEach(x => { def[x.unit] = String(x.levels).split('|'); });
    const rng = ush.getRange(2, 1, un, 6), vals = rng.getDisplayValues(); let grown = 0;
    vals.forEach((row, i) => {
      const d = def[String(row[1]).trim()], have = String(row[5]).split('|').filter(String);
      if (d && d.length > have.length) { ush.getRange(i + 2, 6).setValue(have.concat(d.slice(have.length)).join('|')); grown++; }
    });
    if (grown) console.log('擴充關卡的單元數：' + grown);
  }
  const q = append('questions', c.questions.map(q => [q.id, q.unit, String(q.level), q.type, q.prompt, q.pic, q.answer, q.options, q.extra, q.explain, true]), r => r[0], 0);
  clearCache();
  return { units: u, questions: q };
}
function menuImportNew_() {
  const r = importNewContent();
  SpreadsheetApp.getUi().alert(r.questions || r.units ? '新增了 ' + r.units + ' 個單元、' + r.questions + ' 道題目，學生重新整理網頁就看得到。' : '沒有需要新增的題目，試算表已經是最新的。');
}

/** 改完題目想馬上生效：清除題庫快取（不然最多 10 分鐘後自動更新）。 */
function clearCache() {
  const cache = CacheService.getScriptCache();
  const keys = ['content:n', 'lb:n'];
  for (const pre of ['content', 'lb']) {
    const n = Number(cache.get(pre + ':n') || 0);
    for (let i = 0; i < n; i++) keys.push(pre + ':' + i);
  }
  cache.removeAll(keys);
}

/** 刪除已過期的登入紀錄（系統也會每天自動清理一次，不需手動排程）。 */
function cleanupSessions() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const sh = sheet_('sessions'), n = sh.getLastRow() - 1; if (n < 1) return;
    const now = new Date(), vals = sh.getRange(2, 1, n, 4).getValues();
    const keep = vals.filter(v => v[0] && new Date(v[3]) >= now);
    if (keep.length === n) return;
    sh.getRange(2, 1, n, 4).clearContent();
    if (keep.length) sh.getRange(2, 1, keep.length, 4).setValues(keep);
  } finally { lock.releaseLock(); }
}

/* ---- 試算表選單 ---- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('虎虎學堂')
    .addItem('產生連線連結與 QR 碼', 'menuConnect_')
    .addItem('立即套用題庫修改', 'menuClearCache_')
    .addItem('重設學生密碼', 'menuResetPin_')
    .addItem('設定邀請碼', 'menuInvite_')
    .addItem('暫停／開放註冊', 'menuToggleRegister_')
    .addSeparator()
    .addItem('清除過期登入紀錄', 'cleanupSessions')
    .addItem('匯入新增題目（不覆蓋已改內容）', 'menuImportNew_')
    .addItem('重新匯入預設題庫（會覆蓋題庫）', 'menuImport_')
    .addToUi();
}
function menuConnect_() {
  const ui = SpreadsheetApp.getUi(), p = props_();
  let url = p.getProperty('API_URL') || '';
  const ask = ui.prompt('連線連結', (url ? '目前的網頁應用程式網址：\n' + url + '\n\n要換網址請貼上新的；不用換直接按確定。' : '請貼上「部署」後拿到的網頁應用程式網址（結尾是 /exec）：'), ui.ButtonSet.OK_CANCEL);
  if (ask.getSelectedButton() !== ui.Button.OK) return;
  const typed = ask.getResponseText().trim();
  if (typed) url = typed;
  const m = url.match(/^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]+)\/exec$/);
  if (!m) return ui.alert('網址格式不對，要是 https://script.google.com/macros/s/…/exec');
  p.setProperty('API_URL', url);
  const link = p.getProperty('SITE_URL') + '/#c=' + m[1];
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;text-align:center">' +
    '<p>把這個連結或 QR 碼給學生或家長。每台裝置打開一次就會記住連線。</p>' +
    '<div id="qr" style="display:inline-block"></div>' +
    '<p><b>連線連結</b></p><textarea readonly style="width:100%;height:64px">' + link + '</textarea>' +
    '<p><b>連線碼</b>（不能掃碼時手動輸入）</p><textarea readonly style="width:100%;height:48px">' + m[1] + '</textarea>' +
    '<p style="color:#a33;font-size:12px">請只分享給自己的學生，不要貼在公開的網站或社群。</p></div>' +
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>' +
    '<script>new QRCode(document.getElementById("qr"),{text:' + JSON.stringify(link) + ',width:220,height:220});</script>'
  ).setWidth(420).setHeight(560);
  ui.showModalDialog(html, '虎虎學堂連線連結');
}
function menuClearCache_() { clearCache(); SpreadsheetApp.getUi().alert('完成！學生重新整理網頁就會看到新題目。'); }
function menuResetPin_() {
  const ui = SpreadsheetApp.getUi();
  const a = ui.prompt('重設密碼', '請輸入學生的暱稱：', ui.ButtonSet.OK_CANCEL); if (a.getSelectedButton() !== ui.Button.OK) return;
  const name = cleanName_(a.getResponseText()); if (!name) return ui.alert('暱稱格式不對。');
  const sh = sheet_('users'), row = findRow_(sh, U.key, name.toLowerCase()); if (!row) return ui.alert('找不到「' + name + '」。');
  const b = ui.prompt('重設密碼', '請輸入新的 4 位數密碼：', ui.ButtonSet.OK_CANCEL); if (b.getSelectedButton() !== ui.Button.OK) return;
  const pin = b.getResponseText().trim(); if (!/^\d{4}$/.test(pin)) return ui.alert('密碼要剛好 4 個數字。');
  const salt = Utilities.getUuid();
  sh.getRange(row, U.salt + 1, 1, 2).setValues([[salt, hashPin_(pin, salt)]]);
  CacheService.getScriptCache().remove('fail:' + sha256_(name.toLowerCase()));
  ui.alert('「' + name + '」的密碼已重設。');
}
function menuInvite_() {
  const ui = SpreadsheetApp.getUi(), p = props_(), cur = p.getProperty('INVITE_CODE') || '（目前沒有）';
  const a = ui.prompt('邀請碼', '目前：' + cur + '\n輸入新的邀請碼；留空按確定＝取消邀請碼（任何人都能註冊）。', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  const v = a.getResponseText().trim();
  if (v) p.setProperty('INVITE_CODE', v); else p.deleteProperty('INVITE_CODE');
  ui.alert(v ? '已設定邀請碼：' + v : '已取消邀請碼。');
}
function menuToggleRegister_() {
  const p = props_(), closed = p.getProperty('REGISTER_OPEN') === '0';
  p.setProperty('REGISTER_OPEN', closed ? '1' : '0');
  SpreadsheetApp.getUi().alert(closed ? '已開放註冊。' : '已暫停註冊，已有帳號的學生仍可登入。');
}
function menuImport_() {
  const ui = SpreadsheetApp.getUi();
  if (ui.alert('確定要重新匯入嗎？', '「單元」和「題庫」工作表會被預設內容覆蓋，學生帳號和進度不受影響。', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  importContent_(); clearCache(); ui.alert('匯入完成。');
}
