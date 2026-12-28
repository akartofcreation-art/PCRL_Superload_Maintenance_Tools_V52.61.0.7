/* ===== OPTUM · Alpha NextGen Eclipse · PCRL SUPERLOAD MAINTENANCE TOOLS V52.61.0.7 · server =====
   One link, up to 10 protected Excel tools. Data on Neon (DATABASE_URL).
   Users, passwords, PC lock, loudspeaker, tools list, settings and every download log:
   Control Room V7.7.7 (CONTROL_KEY). Nothing to change in this file. */
import { neon } from './_neon.js';
import { SEED_TOOLS, SEED_USERS, SEED_VER, SEED_REMOVE } from './_seed.js';

const VER = 'V52.61.0.7';
const TITLE = 'PCRL SUPERLOAD MAINTENANCE TOOLS';
const ROLES = ['Employee', 'SME', 'Manager', 'Admin'];
const SLOTS = 10;
const ST = ['live', 'soon', 'off'];
const TK = (i) => 't' + (i + 1); /* access key of tool place i (Ultron USERS column) */
const CONT0 = { n: 'Akshay', m: 'akshay.ranjan@uhc.com' };

let SQL = null, URL0 = '', READY = null, ENV = {}, LATER = (pr) => { pr.catch(() => {}); };
const later = (fn) => LATER(Promise.resolve().then(fn));
const q = (t, v) => SQL.query(t, v || []);
const E = (m, code) => { const e = new Error(m); e.code = code || 400; return e; };
const S = (v, n) => String(v == null ? '' : v).slice(0, n || 200);
const J = (s) => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
const now = () => new Date().toISOString();
const today = () => now().slice(0, 10);
const digits = (s) => String(s || '').replace(/\D/g, '').replace(/^0+/, '');
const hex = (b) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const enc = new TextEncoder();
async function pwHash(msid, pw) {
  const k = await crypto.subtle.importKey('raw', enc.encode(String(pw)), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('ADSH|' + String(msid).toLowerCase()), iterations: 20000, hash: 'SHA-256' }, k, 256));
}

/* ---------- database ---------- */
async function init(env) {
  ENV = env || {}; const url = ENV.DATABASE_URL || ENV.POSTGRES_URL || ENV.NEON_DATABASE_URL || '';
  if (!url) throw E('DATABASE_URL is not set in the hosting settings.', 500);
  if (!SQL || url !== URL0) { SQL = neon(url); URL0 = url; READY = null; }
  if (READY) return; /* only the word "done" is shared between requests: Cloudflare drops a job that belongs to a finished request */
  await (async () => {
    const r = await q("SELECT to_regclass('public.as54_log') AS t");
    if (r[0] && r[0].t) return;
    await q('CREATE TABLE IF NOT EXISTS as54_kv (k text PRIMARY KEY, v text NOT NULL, exp timestamptz)');
    await q('CREATE TABLE IF NOT EXISTS as54_hash (k text NOT NULL, f text NOT NULL, v text NOT NULL, PRIMARY KEY (k, f))');
    await q('CREATE TABLE IF NOT EXISTS as54_log (id bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), u text, a text, d text, pc text)');
    await q('CREATE INDEX IF NOT EXISTS as54_log_at ON as54_log (at)');
  })();
  READY = true;
}
const kget = async (k) => { const r = await q('SELECT v FROM as54_kv WHERE k = $1 AND (exp IS NULL OR exp > now())', [k]); return r[0] ? r[0].v : null; };
const kset = (k, v, sec) => q('INSERT INTO as54_kv (k, v, exp) VALUES ($1, $2, CASE WHEN $3::int > 0 THEN now() + ($3::int * interval \'1 second\') ELSE NULL END) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, exp = EXCLUDED.exp', [k, String(v), sec ? Math.floor(sec) : 0]);
const kdel = (k) => q('DELETE FROM as54_kv WHERE k = $1', [k]);
const hget = async (k, f) => { const r = await q('SELECT v FROM as54_hash WHERE k = $1 AND f = $2', [k, f]); return r[0] ? r[0].v : null; };
const hset = (k, f, v) => q('INSERT INTO as54_hash (k, f, v) VALUES ($1, $2, $3) ON CONFLICT (k, f) DO UPDATE SET v = EXCLUDED.v', [k, f, String(v)]);
const hdel = (k, f) => q('DELETE FROM as54_hash WHERE k = $1 AND f = $2', [k, f]);
const hall = async (k) => { const r = await q('SELECT f, v FROM as54_hash WHERE k = $1', [k]); const o = {}; r.forEach(x => { o[x.f] = x.v; }); return o; };

/* ---------- settings + users + tools (kept 15 s in memory) ---------- */
let CFG = null, CFGAT = 0;
const blankSlot = () => ({ name: '', file: '', status: 'off', desc: '', tags: '', icon: '', lock: '24H' });
function fixTools(t) {
  const a = Array.isArray(t) ? t.slice(0, SLOTS) : [];
  while (a.length < SLOTS) a.push(blankSlot());
  return a.map(x => Object.assign(blankSlot(), x || {}));
}
async function cfg() {
  if (CFG && Date.now() - CFGAT < 15000) return CFG;
  let c = J(await kget('cfg'));
  if (!c) { c = { users: (SEED_USERS.users || []).map(u => Object.assign({}, u)), ann: { on: true, text: 'Welcome to PCRL Superload Maintenance Tools. Each downloaded Excel works for 12 hours.' }, opt: {}, tools: fixTools(SEED_TOOLS.tools) }; await kset('cfg', JSON.stringify(c)); }
  c.opt = c.opt || {}; c.tools = fixTools(c.tools); c.users = c.users || [];
  /* new users in _seed.js (SEED_VER changed): add the missing ones once, fill an empty PC NAME */
  if (SEED_VER && c.seedV !== SEED_VER) {
    /* people in SEED_REMOVE are taken off once (never the Admin, never somebody who is in SEED_USERS) */
    const off = (SEED_REMOVE || []).filter(m => !(SEED_USERS.users || []).some(x => x.msid === m));
    c.users = c.users.filter(x => x.role === 'Admin' || !off.includes(x.msid));
    for (const s of (SEED_USERS.users || [])) {
      const x = c.users.find(y => y.msid === s.msid);
      if (!x) c.users.push(Object.assign({}, s)); else { if (!x.pcname && s.pcname) x.pcname = s.pcname; if (!x.id && s.id) x.id = s.id; }
    }
    c.seedV = SEED_VER; await kset('cfg', JSON.stringify(c));
  }
  /* 24 hours -> 12 hours: once on the live link, after that Control Room -> TOOL OPTIONS decides */
  if (!c.h12) {
    c.h12 = 1; c.opt.hours = 12;
    if (c.ann && c.ann.text) c.ann.text = String(c.ann.text).replace(/\b24 hours\b/gi, '12 hours');
    await kset('cfg', JSON.stringify(c));
  }
  /* tools added to _seed.js later (e.g. Mass Maintenance): put each missing one once in the first free place */
  let addT = false;
  /* the Excel got a new version: same place, same people, new file (a name you changed yourself stays) */
  for (const st of (SEED_TOOLS.tools || [])) {
    const o = st.was && c.tools.find(x => st.was.includes(x.file));
    if (o) { o.file = st.file; if (st.force || st.wasName.includes(o.name)) o.name = st.name; if (st.force) o.desc = st.desc; c.addT = (c.addT || []).concat(st.file); addT = true; }
  }
  for (const st of (SEED_TOOLS.tools || [])) {
    if (!st.file || !st.add || (c.addT || []).includes(st.file)) continue;
    if (!c.tools.some(x => x.file === st.file)) { const i = c.tools.findIndex(x => !x.file); if (i >= 0) c.tools[i] = Object.assign(blankSlot(), st); }
    c.addT = (c.addT || []).concat(st.file); addT = true;
  }
  if (addT) await kset('cfg', JSON.stringify(c));
  CFG = c; CFGAT = Date.now(); return c;
}
let BULK = false, BDEL = []; /* true while SAVE ALL runs: written once at the end */
const saveCfg = (c) => { CFG = c; CFGAT = Date.now(); return BULK ? Promise.resolve() : kset('cfg', JSON.stringify(c)); };
const rules = (c) => ({
  hours: +c.opt.hours || 12, idle: +c.opt.idle || 120, copy: !!c.opt.copy, till: c.opt.till || '2050-12-31',
  dl: c.opt.dl !== undefined ? !!c.opt.dl : true, logDays: +c.opt.logDays || 365,
  quick: c.opt.quick != null ? Math.max(0, Math.min(90, +c.opt.quick || 0)) : 30, selfreset: c.opt.selfreset !== false, join: c.opt.join !== false,
  cont: { n: c.opt.cname || CONT0.n, m: c.opt.cmail != null ? c.opt.cmail : CONT0.m }
});
const keysOf = (c) => c.tools.map((t, i) => t.name && t.file ? TK(i) : '').filter(Boolean);
const hasT = (u, i) => isA(u) || (u.tools || []).includes(TK(i));
const isA = (u) => u.role === 'Admin';
const pub = (u, c) => ({ msid: u.msid, name: u.name, id: u.id || '', mc: u.pcname || '', op: u.op || '', pr: u.pr || '', ml: u.ml || '', role: u.role, active: u.active !== false, sheets: c ? (u.tools || []).filter(k => keysOf(c).includes(k)) : [] });
const findUser = (c, id) => { const s = String(id || '').trim().toLowerCase(), d = digits(id); return c.users.find(u => u.msid === s) || (d ? c.users.find(u => digits(u.id) === d) : null) || null; };
/* the salt of a tool's Excel (from config/tools.json, by file name) */
const seedOf = (t) => (SEED_TOOLS.tools || []).find(x => x.file === t.file) || {};
const isLink = (t) => /^https:\/\//i.test(String(t.file || ''));
const saltOf = (t) => t.lock === 'NONE' ? '' : 'AK|NGE|ADSH|CRYSTAL';
const srcOf = (t) => t.src || seedOf(t).src || 'ADSH';

/* manager name + manager mail + business justification: needed on every access request */
function mgrOf(p) {
  const m = { mg: S(p.mg, 80).trim(), mm: S(p.mm, 120).trim(), bj: S(p.bj, 500).trim() };
  if (m.mg.length < 2) throw E('Enter your manager name.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.mm)) throw E('Enter your manager mail.');
  if (m.bj.length < 10) throw E('Write the business justification (at least 10 letters).');
  return m;
}
/* ---------- logs: here + live in Control Room ---------- */
let BLOG = null; /* during SAVE ALL: logs are kept here and written in one go */
function log(u, a, d, pc) { if (BLOG) { BLOG.push([u, a, d, pc]); return; } later(() => logNow(u, a, d, pc)); }
async function logNow(u, a, d, pc) {
  await q('INSERT INTO as54_log (u, a, d, pc) VALUES ($1,$2,$3,$4)', [S(u, 80).toLowerCase(), S(a, 40).toUpperCase(), S(d, 300), S(pc, 60)]);
  const key = ENV.CONTROL_KEY, hub = String(ENV.CONTROL_ROOM_URL || 'https://alpha-maintenance-management.pages.dev').replace(/\/$/, '');
  if (key) { try { await fetch(hub + '/api/log', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ tool: ENV.TOOL_NAME || TITLE, key, who: S(u, 80), act: S(a, 40), res: S(d, 300), pc: S(pc, 60) }), signal: AbortSignal.timeout(4000) }); } catch (e) { /* Control Room busy: the log stays here */ } }
  if (Math.random() < 0.02) { const c = await cfg(); await q("DELETE FROM as54_log WHERE at < now() - ($1 || ' days')::interval", [String(rules(c).logDays)]); await q('DELETE FROM as54_kv WHERE exp IS NOT NULL AND exp < now()'); }
}

/* ---------- sessions (end after N minutes with no activity) ---------- */
const CR = { msid: 'control-room', name: 'CONTROL ROOM', role: 'Admin', active: true };
async function auth(p) {
  const ck = ENV.CONTROL_KEY || '';
  if (p && p.ck && ck.length >= 12 && String(p.ck) === ck) return { c: await cfg(), u: CR, cr: true };
  const t = p && p.t; if (!t || !/^[0-9a-f]{48}$/.test(t)) throw E('Please sign in.', 401);
  const [sv, c] = await Promise.all([kget('s:' + t), cfg()]);
  const s = J(sv); if (!s) throw E('You were signed out after ' + rules(c).idle + ' minutes without activity. Please sign in again.', 401);
  const u = c.users.find(x => x.msid === s.m);
  if (!u || u.active === false) throw E('Your access is OFF. Contact your Admin.', 401);
  if (Date.now() - (s.at || 0) > 60000) { s.at = Date.now(); later(() => kset('s:' + t, JSON.stringify(s), rules(c).idle * 60)); }
  return { c, u, t };
}
async function admin(p) { const r = await auth(p); if (!isA(r.u)) throw E('Admin only.'); return r; }

/* ---------- Excel stamp (stored sharedStrings entry: same size, new CRC) ---------- */
const CRCT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRCT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const TAG = [65, 75, 83, 84, 65, 77, 80, 91]; /* AKSTAMP[ */
function stampXlsm(src, inner) {
  const buf = new Uint8Array(src); const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (inner.length > 300) throw E('Stamp too long');
  let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) return null;
  const cnt = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  for (let i = 0; i < cnt; i++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
    if (method === 0) {
      const ds = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
      for (let j = ds; j < ds + csize - TAG.length; j++) {
        let ok = true; for (let k = 0; k < TAG.length; k++) if (buf[j + k] !== TAG[k]) { ok = false; break; }
        if (!ok) continue;
        const fill = (inner + '~'.repeat(300)).slice(0, 300);
        for (let k = 0; k < 300; k++) buf[j + 8 + k] = fill.charCodeAt(k) & 255;
        const crc = crc32(buf.subarray(ds, ds + csize));
        dv.setUint32(lho + 14, crc, true); dv.setUint32(p + 16, crc, true);
        return buf;
      }
    }
    p += 46 + nl + xl + cl;
  }
  return null; /* no stamp place: the Excel goes as it is */
}
/* Excel saved the file again (Admin opened + saved it): sharedStrings is packed (deflate).
   Unpack it, write the stamp, put it back stored, and rebuild the zip with new offsets. */
async function inflateRaw(u8) { const ds = new DecompressionStream('deflate-raw'); const out = new Response(new Blob([u8]).stream().pipeThrough(ds)); return new Uint8Array(await out.arrayBuffer()); }
async function stampPacked(src, inner) {
  const buf = new Uint8Array(src); const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) return null;
  const cnt = dv.getUint16(e + 10, true), cdo = dv.getUint32(e + 16, true), cds = dv.getUint32(e + 12, true);
  const ents = []; let p = cdo;
  for (let i = 0; i < cnt; i++) {
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    ents.push({ p, len: 46 + nl + xl + cl, nl, lho: dv.getUint32(p + 42, true), method: dv.getUint16(p + 10, true), csize: dv.getUint32(p + 20, true), name: new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nl)) });
    p += 46 + nl + xl + cl;
  }
  const tg = ents.find(x => x.name === 'xl/sharedStrings.xml' && x.method === 8); if (!tg) return null;
  const lnl = dv.getUint16(tg.lho + 26, true), lxl = dv.getUint16(tg.lho + 28, true), ds = tg.lho + 30 + lnl + lxl;
  const raw = await inflateRaw(buf.subarray(ds, ds + tg.csize));
  let at = -1; for (let j = 0; j < raw.length - TAG.length && at < 0; j++) { let ok = true; for (let k = 0; k < TAG.length; k++) if (raw[j + k] !== TAG[k]) { ok = false; break; } if (ok) at = j; }
  if (at < 0) return null;
  const fill = (inner + '~'.repeat(300)).slice(0, 300); for (let k = 0; k < 300; k++) raw[at + 8 + k] = fill.charCodeAt(k) & 255;
  const crc = crc32(raw);
  const byOff = ents.slice().sort((a, b) => a.lho - b.lho); const parts = []; const newOff = new Map(); let pos = 0;
  byOff.forEach((x, i) => {
    const end = i + 1 < byOff.length ? byOff[i + 1].lho : cdo; newOff.set(x, pos);
    if (x === tg) {
      const h = new Uint8Array(30 + lnl); h.set(buf.subarray(x.lho, x.lho + 30 + lnl)); const hv = new DataView(h.buffer);
      hv.setUint16(6, hv.getUint16(6, true) & ~8, true); hv.setUint16(8, 0, true); hv.setUint32(14, crc, true); hv.setUint32(18, raw.length, true); hv.setUint32(22, raw.length, true); hv.setUint16(28, 0, true);
      parts.push(h, raw); pos += h.length + raw.length;
    } else { const seg = buf.subarray(x.lho, end); parts.push(seg); pos += seg.length; }
  });
  const cdStart = pos;
  ents.forEach(x => { const c = new Uint8Array(buf.subarray(x.p, x.p + x.len)); const cv = new DataView(c.buffer); cv.setUint32(42, newOff.get(x), true);
    if (x === tg) { cv.setUint16(8, cv.getUint16(8, true) & ~8, true); cv.setUint16(10, 0, true); cv.setUint32(16, crc, true); cv.setUint32(20, raw.length, true); cv.setUint32(24, raw.length, true); }
    parts.push(c); pos += c.length; });
  const eo = new Uint8Array(buf.subarray(e, buf.length)); const ev = new DataView(eo.buffer); ev.setUint32(12, pos - cdStart, true); ev.setUint32(16, cdStart, true); parts.push(eo); pos += eo.length;
  const out = new Uint8Array(pos); let o = 0; parts.forEach(x => { out.set(x, o); o += x.length; }); return out;
}
function sig(s, salt) { s += salt; let h = 0; for (let i = 0; i < s.length; i++) { h = h * 31 + s.charCodeAt(i); h = h % 1000000007; } return String(h); }
const pad = (n) => String(n).padStart(2, '0');
const stTime = (d) => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
const clean = (s) => String(s || '').replace(/[|~\][<>&"']/g, '');
function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }

/* tools a person may see: users only LIVE ones, Admin every slot */
function toolsFor(c, u) {
  return c.tools.map((t, i) => ({ i, name: t.name, link: isLink(t), desc: t.desc, tags: t.tags, icon: t.icon, status: t.status, ok: hasT(u, i), file: isA(u) ? t.file : undefined, ext: (String(t.file).match(/\.\w+$/) || ['.xlsm'])[0] }))
    .filter(t => isA(u) ? true : ((t.status === 'live' && t.name) || t.status === 'soon'));
}
async function mine(msid) { return (J(await hget('udl', msid)) || []).slice(0, 15); }
function meOf(c, u, my) {
  const R = rules(c);
  return { user: pub(u, c), admin: isA(u), ann: c.ann, contact: R.cont, ver: VER, title: TITLE, hours: R.hours, idle: R.idle, till: R.till, dl: R.dl, tools: toolsFor(c, u), mine: my, cr: isA(u) ? (ENV.CONTROL_ROOM_URL || 'https://alpha-maintenance-management.pages.dev') : '' };
}

const ph0 = () => '';
/* session + optional quick key (remember me) */
async function finish(c, u, p, fk, act, rk, h) {
  const R = rules(c), dev = S(p.dev, 64), t = rnd(24);
  let qk = '';
  if (p.rem && R.quick) {
    const hh = h || (await hget('pw', u.msid) || '').slice(0, 16);
    if (hh) { qk = rnd(20); await kset('qk:' + qk, JSON.stringify({ m: u.msid, dev, h: hh }), R.quick * 86400); }
  }
  await Promise.all([fk ? kdel(fk) : null, kset('s:' + t, JSON.stringify({ m: u.msid, at: Date.now() }), R.idle * 60)]);
  log(u.msid, act, isA(u) ? 'Admin' : 'ok', dev);
  const must = isA(u) && !(await hget('pw', u.msid));
  return { t, rk, qk, must, me: meOf(c, u, await mine(u.msid)) };
}
const A = {
  async ping() { return { ok: 1, ver: VER }; },
  async boot() { const c = await cfg(), R = rules(c); return { ann: c.ann, ver: VER, title: TITLE, live: c.tools.filter(t => t.status === 'live' && t.name).length, contact: R.cont, join: R.join, selfreset: R.selfreset, quick: R.quick,
    tools: c.tools.map((t, i) => ({ k: TK(i), n: t.name })).filter((t, i) => c.tools[i].status === 'live' && c.tools[i].name),
    slots: c.tools.map(t => t.status === 'live' && t.name ? { n: t.name, s: 1 } : t.status === 'off' ? { s: 0 } : { n: t.name || '', s: 2 }) }; },
  async login(p) {
    const id = S(p.id, 60).trim(), pw = String(p.pw || ''), dev = S(p.dev, 64);
    if (!id) throw E('Enter your MSID or EMP ID.');
    const fk = 'fail:' + id.toLowerCase();
    const [fv, c] = await Promise.all([kget(fk), cfg()]); const f = +(fv || 0);
    if (f >= 5) throw E('Too many wrong tries. Please wait 5 minutes.');
    const u = findUser(c, id);
    if (!u) { log(id, 'WRONG ID', 'Not on the user list', dev); throw E('This ID has no access. Use "Request access" below.'); }
    if (u.active === false) { log(u.msid, 'LOGIN BLOCKED', 'Access OFF', dev); throw E('Your access is OFF. Contact your Admin.'); }
    const R = rules(c);
    let rk = '';
    if (isA(u)) {
      /* Admin: password once; this browser keeps a key (never the password) until Sign out or cache clear */
      const rkIn = /^[0-9a-f]{48}$/.test(String(p.rk || '')) ? String(p.rk) : '';
      const known = rkIn && (await kget('rk:' + rkIn)) === u.msid;
      if (known) rk = rkIn;
      else {
        if (!pw) return { needPw: true };
        const ph = await hget('pw', u.msid), ck = ENV.CONTROL_KEY || '';
        const ok = ph ? (await pwHash(u.msid, pw)) === ph : (ck.length >= 12 && pw === ck);
        if (!ok) { await kset(fk, String(f + 1), 300); log(u.msid, 'WRONG PASSWORD', 'Admin', dev); throw E('Wrong password.' + (ph ? '' : ' First time: use your CONTROL_KEY, then set your own password.')); }
        rk = rnd(24); await kset('rk:' + rk, u.msid, 400 * 86400);
      }
    } else {
      /* Users: own password · first time EMP ID (+ last 4 of machine name) · one user = one PC */
      if (today() > R.till) { log(u.msid, 'LOGIN BLOCKED', 'Portal expired ' + R.till, dev); throw E('This portal has expired. Contact your Admin.'); }
      if (!dev) throw E('Please refresh the page and try again.');
      const [ph, bound] = await Promise.all([hget('pw', u.msid), hget('dev', u.msid)]);
      if (!ph) return { setpw: 1, mc: !!u.pcname, name: u.name, msid: u.msid };
      if (bound && bound !== dev) { log(u.msid, 'NEW PC', 'Tried to sign in from another PC', dev); throw E('This ID is linked to another PC. Ask your Admin to reset the PC in Control Room.'); }
      if (!pw) throw E('Enter your password.');
      if ((await pwHash(u.msid, pw)) !== ph) { await kset(fk, String(f + 1), 300); log(u.msid, 'WRONG PASSWORD', 'try ' + (f + 1) + ' of 5', dev); throw E('Wrong password.' + (R.selfreset ? ' Use "Forgot password?" if you do not remember it.' : '')); }
      if (!bound) { await hset('dev', u.msid, dev); log(u.msid, 'PC LINKED', 'ID linked to this PC', dev); }
    }
    return finish(c, u, p, f ? fk : '', 'LOGIN', rk, ph0(u));
  },
  /* first sign-in: EMP ID (+ last 4 of the machine name when Admin has it) → own password */
  async setpw(p) {
    const id = S(p.id, 60).trim(), dev = S(p.dev, 64), c = await cfg(); const u = findUser(c, id);
    if (!u || isA(u)) throw E('Not allowed.');
    if (u.active === false) throw E('Your access is OFF. Contact your Admin.');
    if (!dev) throw E('Please refresh the page and try again.');
    const fk = 'fail:' + u.msid; const f = +(await kget(fk) || 0); if (f >= 5) throw E('Too many wrong tries. Please wait 5 minutes.');
    const [ph, bound] = await Promise.all([hget('pw', u.msid), hget('dev', u.msid)]);
    if (ph) throw E('Your password is already set. Sign in with it.');
    if (bound && bound !== dev) throw E('This ID is linked to another PC. Ask your Admin to reset the PC.');
    const emp = digits(p.emp), m4 = String(p.m4 || '').trim().toUpperCase();
    if (!emp) throw E('Enter your EMP ID.');
    if (!u.id && !u.pcname) throw E('Your details are not complete on the list. Ask your Admin to add your EMP ID.');
    const bad = (u.id && digits(u.id) !== emp) || (u.pcname && String(u.pcname).toUpperCase().slice(-4) !== m4);
    if (bad) { await kset(fk, String(f + 1), 300); log(u.msid, 'FIRST LOGIN FAILED', 'EMP ID / machine did not match', dev); throw E(u.pcname ? 'EMP ID or the last 4 letters of the machine name do not match.' : 'EMP ID does not match.'); }
    const np = String(p.npw || ''); if (np.length < 6) throw E('Password must have at least 6 characters.');
    if (np.toLowerCase() === u.msid || digits(np) === emp) throw E('Choose a password that is not your MSID or EMP ID.');
    if (!u.id) { u.id = String(p.emp).replace(/\D/g, '').slice(0, 15); await saveCfg(c); }
    const h = await pwHash(u.msid, np);
    await Promise.all([hset('pw', u.msid, h), bound ? null : hset('dev', u.msid, dev)]);
    log(u.msid, 'FIRST LOGIN', 'Password set · PC linked', dev);
    return finish(c, u, p, f ? fk : '', 'LOGIN', '', h.slice(0, 16));
  },
  /* quick login: random key in this browser (never the password); ends on password change, PC reset or Sign out */
  async quick(p) {
    const qk = String(p.qk || ''), dev = S(p.dev, 64); if (!/^[0-9a-f]{40}$/.test(qk)) throw E('Quick sign-in expired. Sign in with your password.');
    const c = await cfg(), R = rules(c); const v = J(await kget('qk:' + qk)); const u = v && c.users.find(x => x.msid === v.m);
    const ph = u ? await hget('pw', u.msid) : '', bound = u ? await hget('dev', u.msid) : '';
    if (!v || !u || !R.quick || v.dev !== dev || !ph || ph.slice(0, 16) !== v.h || (!isA(u) && bound !== dev)) { if (v) await kdel('qk:' + qk); throw E('Quick sign-in expired. Sign in with your password.'); }
    if (u.active === false) throw E('Your access is OFF. Contact your Admin.');
    if (today() > R.till) throw E('This portal has expired. Contact your Admin.');
    const r = await finish(c, u, Object.assign({}, p, { rem: false }), '', 'QUICK LOGIN', '', ''); r.qk = qk; return r;
  },
  async forget(p) { const qk = String(p.qk || ''); if (/^[0-9a-f]{40}$/.test(qk)) await kdel('qk:' + qk); return {}; },
  /* forgot password: MSID + EMP ID, only from the user's own linked PC */
  async selfReset(p) {
    const c = await cfg(), R = rules(c); if (!R.selfreset) throw E('Self reset is switched off. Ask ' + R.cont.n + '.');
    const u = findUser(c, p.id), dev = S(p.dev, 64);
    const fk = 'rfail:' + String(p.id || '').toLowerCase(); const f = +(await kget(fk) || 0); if (f >= 5) throw E('Too many wrong tries. Please wait 5 minutes.');
    if (!u || isA(u) || !u.id || digits(u.id) !== digits(p.emp) || u.msid !== String(p.id || '').trim().toLowerCase()) { await kset(fk, String(f + 1), 300); log(S(p.id, 40) || '-', 'RESET FAILED', 'MSID / EMP ID did not match', dev); throw E('MSID and EMP ID do not match.'); }
    const bound = await hget('dev', u.msid);
    if (!bound || bound !== dev) throw E('Use your own PC (the one linked to your ID), or ask ' + R.cont.n + ' to reset your password.');
    const np = String(p.npw || ''); if (np.length < 6) throw E('Password must have at least 6 characters.');
    if (np.toLowerCase() === u.msid || digits(np) === digits(u.id)) throw E('Choose a password that is not your MSID or EMP ID.');
    await hset('pw', u.msid, await pwHash(u.msid, np)); log(u.msid, 'PASSWORD RESET', 'Self reset (MSID + EMP ID)', dev); return { ok: 1 };
  },
  /* request access (login page) or ask for one more tool (signed in) */
  async join(p) {
    const c = await cfg(), R = rules(c); if (!R.join) throw E('Requests are switched off. Ask ' + R.cont.n + '.');
    const x = p.u || {}, dev = S(p.dev, 64);
    const okK = keysOf(c), sh = (Array.isArray(x.sh) ? x.sh : []).map(String).filter(k => okK.includes(k));
    const r = { k: S(x.msid, 40).trim().toLowerCase(), n: S(x.name, 80).trim().toUpperCase(), i: S(x.id, 20).replace(/\D/g, ''), mc: S(x.mc, 40).trim().toUpperCase(), op: S(x.op, 20).trim().toUpperCase(), pr: S(x.pr, 200).trim(), ml: S(x.ml, 120).trim(), sh, at: now(), pc: dev };
    if (r.n.length < 2) throw E('Enter your full name.');
    Object.assign(r, mgrOf(x));
    if (!/^[a-z0-9._-]{2,40}$/.test(r.k) || /^\d+$/.test(r.k)) throw E('Enter your MSID.');
    if (r.ml && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.ml)) throw E('Outlook mail looks wrong.');
    if (c.users.some(u => u.msid === r.k)) throw E('You are already on the list. Sign in and ask for a tool from its card.');
    let rq = J(await kget('reqs')) || []; rq = rq.filter(q => q.k !== r.k);
    if (dev && rq.filter(q => q.pc === dev).length >= 5) throw E('Too many requests from this PC. Ask ' + R.cont.n + '.');
    rq.push(r); await kset('reqs', JSON.stringify(rq.slice(-200)));
    log(r.k, 'ACCESS REQUEST', r.n + (r.i ? ' · ' + r.i : '') + (sh.length ? ' · ' + sh.map(k => c.tools[+k.slice(1) - 1].name).join(', ') : ''), dev); return { ok: 1 };
  },
  async ask(p) {
    const { c, u, cr } = await auth(p); if (cr) throw E('Not for Control Room.');
    const i = +p.tool, t = c.tools[i]; if (!t || !t.name || t.status !== 'live') throw E('This tool is not live.');
    if (hasT(u, i)) return { ok: 1, has: 1 };
    const mg = mgrOf(p);
    let rq = J(await kget('reqs')) || []; const old = rq.find(q => q.k === u.msid);
    const r = old || { k: u.msid, n: u.name, i: u.id || '', mc: u.pcname || '', op: u.op || '', pr: u.pr || '', ml: u.ml || '', sh: [], at: now(), pc: S(p.dev, 64), on: 1 };
    if (!r.sh.includes(TK(i))) r.sh.push(TK(i)); r.at = now(); Object.assign(r, mg);
    rq = rq.filter(q => q.k !== u.msid); rq.push(r); await kset('reqs', JSON.stringify(rq.slice(-200)));
    log(u.msid, 'TOOL REQUEST', t.name, p.dev || ''); return { ok: 1 };
  },
  async mineReq(p) { const { u } = await auth(p); const q = (J(await kget('reqs')) || []).find(x => x.k === u.msid); return { sh: q ? q.sh || [] : [] }; },
  async logout(p) { if (p.why !== 'idle' && /^[0-9a-f]{48}$/.test(String(p.rk || ''))) await kdel('rk:' + p.rk); if (p.t && /^[0-9a-f]{48}$/.test(p.t)) { const s = J(await kget('s:' + p.t)); await kdel('s:' + p.t); if (s) log(s.m, 'LOGOUT', p.why === 'idle' ? 'Idle sign-out' : ''); } return {}; },
  async me(p) { const { c, u, cr } = await auth(p); if (cr) throw E('Not for Control Room.'); return meOf(c, u, await mine(u.msid)); },
  async changePw(p) {
    const { u, cr } = await auth(p); if (cr) throw E('Not for Control Room.');
    const ph = await hget('pw', u.msid), old = String(p.old || ''), nw = String(p.nw || '');
    const ck = ENV.CONTROL_KEY || '';
    const okOld = ph ? (await pwHash(u.msid, old)) === ph : (isA(u) && ck.length >= 12 && old === ck);
    if (!okOld) throw E('Current password is wrong.');
    if (nw.length < (isA(u) ? 8 : 6)) throw E('Use at least ' + (isA(u) ? 8 : 6) + ' characters.');
    if (nw.toLowerCase() === u.msid || nw === ck) throw E('Choose a different password.');
    await hset('pw', u.msid, await pwHash(u.msid, nw)); log(u.msid, 'PASSWORD', 'Changed');
    /* the one-click card of this PC goes on with the new password */
    const R = rules(await cfg()), dv = S(p.dev, 64); if (!dv || !R.quick) return {};
    const qk = rnd(20); await kset('qk:' + qk, JSON.stringify({ m: u.msid, dev: dv, h: (await hget('pw', u.msid)).slice(0, 16) }), R.quick * 86400); return { qk };
  },
  async download(p) {
    const { c, u, cr } = await auth(p); if (cr) throw E('Not for Control Room.');
    const R = rules(c); const i = +p.tool; const t = c.tools[i];
    if (!t || !t.name || !t.file) throw E('This tool is not ready yet.');
    if (!isA(u)) {
      if (t.status !== 'live') throw E('This tool is not live yet.');
      if (!hasT(u, i)) { log(u.msid, 'DOWNLOAD BLOCKED', 'No access · ' + t.name, p.dev || ''); throw E('Access denied. You do not have access to ' + t.name + '. Use "Request access" on its card.'); }
      if (!R.dl) { log(u.msid, 'DOWNLOAD BLOCKED', 'Downloads OFF · ' + t.name); throw E('Downloads are paused by Admin. Please try later.'); }
      if (today() > R.till) throw E('This portal has expired.');
    }
    if (isLink(t)) { const d = today(); later(async () => { const m = +(await hget('dl', d + '|' + TK(i)) || 0); await hset('dl', d + '|' + TK(i), String(m + 1)); }); log(u.msid, 'OPEN LINK', t.name, p.dev || ''); return { url: t.file, name: t.name }; }
    if (!OPT.tpl) throw E('Excel files are not reachable on this server.');
    const src = await OPT.tpl(t.file);
    if (!src) { log(u.msid, 'DOWNLOAD FAILED', 'File missing: ' + t.file); throw E('The Excel file of this tool is missing on the server. Tell your Admin.'); }
    const tz = Math.max(-840, Math.min(840, +p.tz || 0));
    const nowL = new Date(Date.now() - tz * 60000), expL = new Date(nowL.getTime() + R.hours * 3600000);
    const sx = srcOf(t) === 'link' ? clean(String(p.origin || '').replace(/^https?:\/\//, '')).slice(0, 80) || 'ADSH' : srcOf(t);
    const parts = [clean(u.msid), clean(u.id || '-'), stTime(nowL), stTime(expL), R.copy ? 'C1Y' : 'C1', sx];
    const salt = saltOf(t);
    const stampTxt = parts.join('|') + '|' + sig(parts.join('|'), salt);
    let out = salt ? stampXlsm(src, stampTxt) : null;
    if (salt && !out) { try { out = await stampPacked(src, stampTxt); } catch (er) { out = null; } }
    if (salt && !out) { log(u.msid, 'DOWNLOAD FAILED', 'No licence place in ' + t.file + ' (use the .xlsm made for the hub)'); throw E('This Excel file cannot be locked for you. Tell your Admin (the tool file must be the .xlsm made for the hub).'); }
    const bytes = out || new Uint8Array(src);
    const ext = (String(t.file).match(/\.\w+$/) || ['.xlsm'])[0];
    const name = t.name.replace(/[\\/:*?"<>|]+/g, ' ').trim() + ext;
    const rec = { i, n: t.name, at: stTime(nowL), till: stTime(expL), lock: !!out };
    const list = [rec].concat(J(await hget('udl', u.msid)) || []).slice(0, 15);
    const d = rec.at.slice(0, 10);
    later(async () => { await hset('udl', u.msid, JSON.stringify(list)); const n = +(await hget('dl', d) || 0); await hset('dl', d, String(n + 1)); const kd = d + '|' + TK(i), m = +(await hget('dl', kd) || 0); await hset('dl', kd, String(m + 1)); });
    log(u.msid, 'DOWNLOAD', t.name + (out ? ' · valid till ' + rec.till : ' · file sent as it is'), p.dev || '');
    return { b64: b64(bytes), name, till: out ? rec.till : '', rec, mine: list };
  },

  /* ---------- Control Room ---------- */
  async info(p) {
    const { c } = await admin(p); const R = rules(c);
    const sheets = {}, heads = {}; c.tools.forEach((t, i) => { if (t.name && t.file) { sheets[TK(i)] = t.name.replace(/\s+V?\d+(\.\d+)+$/i, '').toUpperCase(); heads[TK(i)] = []; } });
    const rq = J(await kget('reqs')) || [];
    return { title: TITLE, ver: { main: VER }, sheets, roles: ROLES, heads, ann: c.ann, users: c.users.length, keepDays: R.logDays, logDays: R.logDays, toolOpts: true, bulkUsers: true,
      features: ['users', 'resetPc', 'resetPw', 'loudspeaker', 'logs', 'settings', 'stats'], ufields: [{ k: 'mc', n: 'MACHINE NAME' }, { k: 'op', n: 'OPID' }, { k: 'pr', n: 'PROCESS / TEAM' }, { k: 'ml', n: 'OUTLOOK MAIL' }],
      rules: R, idLabel: 'EMP ID', firstPw: 'created by the user at next sign-in (EMP ID + last 4 of machine name)', joinReq: 1, reqs: rq.length, pwUser: 1, noAutoSheets: 1, contact: R.cont, join: R.join,
      userNote: 'Tool columns: ON = the user can download that tool (OFF = the card shows ACCESS DENIED). Users sign in with MSID or EMP ID + their own password. First sign-in: EMP ID + last 4 letters of the MACHINE NAME, then they create their password. Forgot password: MSID + EMP ID from their own PC. One user = one PC: Reset PC lets them use a new PC.' };
  },
  async toolGet(p) {
    const { c } = await admin(p); const R = rules(c); const v = { hours: R.hours, copy: R.copy, idle: R.idle, till: R.till, dl: R.dl, logDays: R.logDays, quick: R.quick, selfreset: R.selfreset, join: R.join };
    c.tools.forEach((t, i) => { const k = 't' + (i + 1) + '.'; v[k + 'name'] = t.name; v[k + 'file'] = t.file; v[k + 'status'] = t.status; v[k + 'lock'] = t.lock || '24H'; v[k + 'desc'] = t.desc; v[k + 'tags'] = t.tags; v[k + 'icon'] = t.icon; });
    const cell = (i, k, t, w, opts) => ({ k: 't' + (i + 1) + '.' + k, t, w, opts });
    return { vals: v, fields: [
      { k: 'hours', n: 'EXCEL COPY WORKS (HOURS)', t: 'number', min: 1, max: 720, w: 5, note: 'Each downloaded copy stops opening after this' },
      { k: 'copy', n: 'COPY (CTRL+C) OUT OF THE EXCEL', t: 'bool', on: 'ALLOWED', off: 'BLOCKED', note: 'Applies to copies downloaded after the change' },
      { k: 'idle', n: 'SIGN-OUT AFTER IDLE (MINUTES)', t: 'number', min: 5, max: 480, w: 5, note: '120 = 2 hours' },
      { k: 'till', n: 'PORTAL WORKS TILL (YYYY-MM-DD)', t: 'text' },
      { k: 'dl', n: 'DOWNLOADS', t: 'bool', on: 'ON', off: 'PAUSED' },
      { k: 'logDays', n: 'LOGS KEPT (DAYS)', t: 'number', min: 7, max: 3650, w: 5 },
      { k: 'quick', n: 'QUICK SIGN-IN / REMEMBER ME (DAYS, 0 = OFF)', t: 'number', min: 0, max: 90, w: 5 },
      { k: 'selfreset', n: 'FORGOT PASSWORD (MSID + EMP ID, OWN PC)', t: 'bool', on: 'ON', off: 'OFF' },
      { k: 'join', n: 'REQUEST ACCESS BUTTON', t: 'bool', on: 'ON', off: 'OFF' },
      { g: '🧰 TOOLS ON THE HUB (10 places)' },
      { t: 'grid', note: 'LIVE = users see and open it · SOON = shown as Coming soon · OFF = hidden. FILE = the Excel name inside the template folder on GitHub OR a full https:// link of another tool. EXCEL LOCK: 24H = locked copy (hours as set above), needs an Excel made for this hub, NONE = any Excel is sent as it is, with no lock. NAME = what users see and the name the Excel is saved with.',
        cols: ['NAME (saved as)', 'EXCEL FILE (template folder) OR https:// LINK', 'STATUS', 'EXCEL LOCK', 'SHORT DESCRIPTION', 'TAGS', 'ICON'],
        rows: c.tools.map((t, i) => ({ n: 'Tool ' + (i + 1), cells: [cell(i, 'name', 'text', 26), cell(i, 'file', 'text', 30), cell(i, 'status', 'sel', 8, ST), cell(i, 'lock', 'sel', 7, ['24H', 'NONE']), cell(i, 'desc', 'text', 40), cell(i, 'tags', 'text', 18), cell(i, 'icon', 'text', 5)] })) }] };
  },
  async toolSet(p) {
    const { c, u } = await admin(p); const v = p.vals || {};
    if (v.hours != null) c.opt.hours = Math.max(1, Math.min(720, Math.round(+v.hours) || 12));
    if (v.copy != null) c.opt.copy = !!v.copy;
    if (v.idle != null) c.opt.idle = Math.max(5, Math.min(480, Math.round(+v.idle) || 120));
    if (v.till != null) { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v.till))) throw E('PORTAL WORKS TILL: use YYYY-MM-DD'); c.opt.till = String(v.till); }
    if (v.dl != null) c.opt.dl = !!v.dl;
    if (v.logDays != null) c.opt.logDays = Math.max(7, Math.min(3650, Math.round(+v.logDays) || 365));
    if (v.quick != null) c.opt.quick = Math.max(0, Math.min(90, Math.round(+v.quick) || 0));
    if (v.selfreset != null) c.opt.selfreset = !!v.selfreset;
    if (v.join != null) c.opt.join = !!v.join;
    c.tools = c.tools.map((t, i) => {
      const k = 't' + (i + 1) + '.', g = (n, m) => v[k + n] != null ? S(v[k + n], m).trim() : t[n];
      const x = Object.assign({}, t, { name: g('name', 80), file: g('file', 300), lock: ['24H', 'NONE'].includes(v[k + 'lock']) ? v[k + 'lock'] : (t.lock || '24H'), status: ST.includes(v[k + 'status']) ? v[k + 'status'] : t.status, desc: g('desc', 240), tags: g('tags', 60), icon: g('icon', 6) });
      if (x.file && !/^[\w .()-]+\.(xlsm|xlsx|xlsb|xls)$/i.test(x.file) && !/^https:\/\/[^\s"'<>]+$/i.test(x.file)) throw E('Tool ' + (i + 1) + ': write an Excel file name (.xlsm / .xlsx, no folders) or a full https:// link');
      if (x.status === 'live' && (!x.name || !x.file)) throw E('Tool ' + (i + 1) + ': a LIVE tool needs a NAME and an EXCEL FILE');
      return x;
    });
    await saveCfg(c); const R = rules(c);
    log(u.msid, 'ADMIN', 'Options · copy ' + R.hours + ' h · copy-out ' + (R.copy ? 'ALLOWED' : 'BLOCKED') + ' · idle ' + R.idle + ' min · till ' + R.till + ' · downloads ' + (R.dl ? 'ON' : 'OFF') + ' · live: ' + (c.tools.filter(t => t.status === 'live').map(t => t.name).join(', ') || 'none'));
    return { ok: 1 };
  },
  async setOpts(p) {
    if (p.cname !== undefined || p.cmail !== undefined) {
      const { c, u } = await admin(p);
      if (p.cname !== undefined) c.opt.cname = S(p.cname, 80).trim() || CONT0.n;
      if (p.cmail !== undefined) { const m = S(p.cmail, 120).trim(); if (m && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) throw E('Contact mail looks wrong.'); c.opt.cmail = m; }
      if (p.join !== undefined) c.opt.join = !!p.join;
      await saveCfg(c); log(u.msid, 'ADMIN', 'Contact: ' + rules(c).cont.n + ' · ' + rules(c).cont.m);
    }
    const v = {}; if (+p.logDays || +p.keepDays) v.logDays = +p.logDays || +p.keepDays; for (const k of ['hours', 'till', 'dl']) if (p[k] !== undefined) v[k] = p[k]; return A.toolSet(Object.assign({}, p, { vals: v }));
  },
  async reqs(p) { await admin(p); return J(await kget('reqs')) || []; },
  async reqDel(p) { await admin(p); const k = String(p.e || p.k || p.msid || '').toLowerCase(); await kset('reqs', JSON.stringify((J(await kget('reqs')) || []).filter(q => q.k !== k))); return {}; },
  async stats(p) {
    const { c } = await admin(p); const d = /^\d{4}-\d{2}-\d{2}$/.test(p.d || '') ? p.d : today();
    const all = await hall('dl'); const month = {};
    for (const k in all) if (k.startsWith(d.slice(0, 7))) month[k] = +all[k];
    const sheets = {}; c.tools.forEach((t, i) => { if (t.name && t.file) sheets[TK(i)] = { name: t.name, expected: c.users.filter(x => (x.tools || []).includes(TK(i))).length, saved: 0, leave: 0, rows: +(all[d + '|' + TK(i)] || 0), missing: [] }; });
    for (const k in month) if (k.includes('|')) delete month[k];
    return { d, users: c.users.filter(x => x.active !== false).length, sheets, month };
  },
  async users(p) {
    const { c } = await admin(p); const [pw, dev] = await Promise.all([hall('pw'), hall('dev')]);
    return c.users.map(x => Object.assign(pub(x, c), { pwSet: !!pw[x.msid], pc: !!dev[x.msid], pcn: x.pcname || '' }));
  },
  async saveUser(p) {
    const { c, u } = await admin(p);
    const x = p.user || {}; const msid = S(x.msid, 30).trim().toLowerCase(); const name = S(x.name, 80).trim().toUpperCase() || msid.toUpperCase();
    if (!/^[a-z0-9_.-]{2,20}$/.test(msid)) throw E('Enter a valid MSID.');
    const id = S(x.id, 20).trim().replace(/\s+/g, '');
    if (id && !/^\d{3,15}$/.test(id)) throw E('EMP ID must be digits only.');
    let t = c.users.find(y => y.msid === (p.old || msid));
    if (p.isNew) { if (c.users.some(y => y.msid === msid)) throw E('This MSID already exists.'); t = { msid }; }
    if (!t) throw E('User not found.');
    if (id && c.users.some(y => y !== t && digits(y.id) === digits(id))) throw E('This EMP ID is already used by another user.');
    if (t.msid === u.msid && x.role !== 'Admin') throw E('You cannot remove your own Admin role.');
    if (p.isNew) c.users.push(t); /* only after every check is fine */
    Object.assign(t, { msid, name, id, role: ROLES.includes(x.role) ? x.role : 'Employee', active: x.active !== false });
    const mcv = x.mc !== undefined ? x.mc : x.pcname; if (mcv != null) t.pcname = S(mcv, 40).trim().toUpperCase();
    if (x.op !== undefined) t.op = S(x.op, 20).trim().toUpperCase(); if (x.pr !== undefined) t.pr = S(x.pr, 200).trim(); if (x.ml !== undefined) t.ml = S(x.ml, 120).trim();
    if (Array.isArray(x.sheets)) { const ok = keysOf(c); t.tools = x.sheets.map(String).filter(k => ok.includes(k)); } else if (p.isNew) t.tools = [];
    await saveCfg(c); log(u.msid, 'ADMIN', (p.isNew ? 'User added: ' : 'User changed: ') + name + ' (' + msid + ')' + (id ? ' · ' + id : '') + ' · ' + t.role + (t.active ? '' : ' · OFF') + ' · tools: ' + ((t.tools || []).map(k => (c.tools[+k.slice(1) - 1] || {}).name).filter(Boolean).join(', ') || 'none'));
    if (!BULK) later(async () => { const rq = J(await kget('reqs')) || []; const q = rq.find(z => z.k === msid); if (q && (p.isNew || (q.on && (q.sh || []).every(k => (t.tools || []).includes(k))))) await kset('reqs', JSON.stringify(rq.filter(z => z.k !== msid))); });
    return {};
  },
  /* SAVE ALL of the Control Room: every changed row in one call, one write */
  async saveUsers(p) {
    /* Cloudflare allows ~50 outside calls per click: everything here is done in a handful of database calls */
    const { u: who } = await admin(p); const bad = []; let n = 0; BULK = true; BDEL = []; BLOG = [];
    try {
      for (const it of (p.items || []).slice(0, 2000)) { try { await A.saveUser(Object.assign({}, it, { ck: p.ck, t: p.t })); n++; } catch (e) { bad.push((it.user && (it.user.name || it.user.msid) || 'Row') + ': ' + e.message); } }
      for (const m of p.remove || []) { try { await A.removeUser({ msid: String(m), ck: p.ck, t: p.t }); n++; } catch (e) { bad.push(m + ': ' + e.message); } }
    } finally { BULK = false; }
    const logs = BLOG; BLOG = null; const dels = BDEL; BDEL = [];
    const c = await cfg(); await saveCfg(c);
    if (dels.length) await q('DELETE FROM as54_hash WHERE k = ANY($1::text[]) AND f = ANY($2::text[])', [['pw', 'dev', 'udl'], dels]);
    /* requests: drop the ones that are now done (added user, or every asked tool given) */
    const dn = (p.doneReqs || []).map((x) => String(x).toLowerCase());
    const rq0 = J(await kget('reqs')) || [];
    const rq = rq0.filter(r => { if (dn.includes(r.k)) return false; const t = c.users.find(x => x.msid === r.k); return !(t && (!r.on || (r.sh || []).every(k => (t.tools || []).includes(k)))); });
    if (rq.length !== rq0.length) await kset('reqs', JSON.stringify(rq));
    if (logs.length) {
      await q('INSERT INTO as54_log (u, a, d, pc) SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[])', [logs.map(l => S(l[0], 80).toLowerCase()), logs.map(l => S(l[1], 40).toUpperCase()), logs.map(l => S(l[2], 300)), logs.map(l => S(l[3], 60))]);
      const key = ENV.CONTROL_KEY, hub = String(ENV.CONTROL_ROOM_URL || 'https://alpha-maintenance-management.pages.dev').replace(/\/$/, '');
      if (key) later(() => fetch(hub + '/api/log', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ tool: ENV.TOOL_NAME || TITLE, key, who: S(who.msid, 80), act: 'ADMIN', res: S('Users saved: ' + n + ' change' + (n === 1 ? '' : 's') + (bad.length ? ' · ' + bad.length + ' not saved' : ''), 300), pc: '' }), signal: AbortSignal.timeout(4000) }).catch(() => {}));
    }
    return { n, bad };
  },
  async removeUser(p) {
    const { c, u } = await admin(p); if (p.msid === u.msid) throw E('You cannot remove yourself.');
    c.users = c.users.filter(x => x.msid !== p.msid); await saveCfg(c);
    if (BULK) BDEL.push(p.msid); else await Promise.all([hdel('pw', p.msid), hdel('dev', p.msid), hdel('udl', p.msid)]);
    log(u.msid, 'ADMIN', 'User removed: ' + p.msid); return {};
  },
  async resetPw(p) { const { u } = await admin(p); await hdel('pw', p.msid); log(u.msid, 'ADMIN', 'Password reset (sets a new one at next sign-in): ' + p.msid); return {}; },
  async resetPc(p) { const { u } = await admin(p); await hdel('dev', p.msid); log(u.msid, 'ADMIN', 'PC reset: ' + p.msid); return {}; },
  async setAnn(p) {
    const { c, u } = await admin(p);
    c.ann = { on: !!p.on, text: S(p.text, 400), at: now() }; await saveCfg(c);
    log(u.msid, 'ADMIN', 'Loudspeaker ' + (c.ann.on ? 'ON: ' + c.ann.text : 'OFF')); return {};
  },
  async logs(p) {
    const { c } = await admin(p);
    const r = await q("SELECT at, u, a, d, pc FROM as54_log WHERE at > now() - ($1 || ' days')::interval ORDER BY id DESC LIMIT 5000", [String(rules(c).logDays)]);
    return r.map(x => ({ at: new Date(x.at).toISOString(), u: x.u, a: x.a, d: x.d, pc: x.pc }));
  },
  /* no data sheets / headings / backup here: same answer shape, empty */
  async setHeads(p) { await admin(p); return {}; },
  async server(p) { const { c } = await admin(p); return { idx: { main: {} }, bk: {}, rs: {}, keepDays: rules(c).logDays, cfgBytes: JSON.stringify(c).length }; },
  async range(p) { await admin(p); return { days: [], heads: [], expected: [] }; },
  async day(p) { await admin(p); return { ent: {}, leave: {}, expected: [] }; },
  async edit(p) { await admin(p); return {}; },
  async markBk(p) { await admin(p); return {}; },
  async delDate(p) { await admin(p); return {}; },
  async restore(p) { await admin(p); return { rows: 0 }; }
};

let OPT = {};
export async function handle(env, b, waitUntil, tpl) {
  if (waitUntil) LATER = waitUntil;
  OPT = { tpl };
  await init(env);
  const a = String((b && b.a) || '');
  if (!Object.prototype.hasOwnProperty.call(A, a)) throw E('Unknown action');
  return A[a]((b && b.p) || {});
}