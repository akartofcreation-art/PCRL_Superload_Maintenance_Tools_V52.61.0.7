/* ===== OPTUM · Alpha NextGen Eclipse · PCRL SUPERLOAD MAINTENANCE TOOLS V7.0.7 · page =====
   Sign in (MSID or EMP ID) → live tools → download a protected 24-hour Excel copy.
   Everything the Admin changes is done in Control Room V7.7.7. */
(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { sessionStorage.removeItem(k); } catch (e) {} } };
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
let T = ls.get('as54_t') || '', ME = null, IDLE = 120, LAST = Date.now(), TICK = null;

/* this PC's own key (one user · one PC) */
function dev() { let d = ls.get('as54_dev'); if (!d || d.length < 20) { const a = new Uint8Array(16); crypto.getRandomValues(a); d = 'pc-' + [...a].map(b => b.toString(16).padStart(2, '0')).join(''); ls.set('as54_dev', d); } return d; }

async function api(a, p) {
  const r = await fetch('/api/x', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a, p: p || {} }), cache: 'no-store' });
  let j; try { j = await r.json(); } catch (e) { throw new Error('Server answer was not readable (' + r.status + '). Please try again.'); }
  if (!j.ok) { const e = new Error(j.err || 'Error'); e.code = j.code; throw e; }
  return j.r;
}
function toast(m, bad) { const t = $('#toast'); t.textContent = m; t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 3800); }
function pop(o) {
  $('#popI').textContent = o.icon || '✔'; $('#popI').className = 'pic' + (o.bad ? ' bad' : '');
  $('#popH').textContent = o.h || ''; $('#popP').innerHTML = o.html || '';
  $('#popA').innerHTML = (o.btns || [{ t: 'OK', k: 'ok' }]).map(b => '<button class="go' + (b.gh ? ' gh2' : '') + '" data-pk="' + b.k + '"><span>' + esc(b.t) + '</span></button>').join('');
  $('#pop').hidden = false;
  return new Promise(res => { $('#popA').onclick = (e) => { const b = e.target.closest('[data-pk]'); if (!b) return; if (o.check && b.dataset.pk === 'ok') { const er = o.check(); if (er) { const pe = $('#popP .perr'); if (pe) pe.textContent = er; return; } } $('#pop').hidden = true; res(b.dataset.pk); }; });
}
function busy(btn, on) { btn.disabled = on; btn.classList.toggle('busy', on); }

/* ---------- loudspeaker: thin strip, text moving right → left ---------- */
function spk(ann) {
  const on = ann && ann.on && ann.text;
  $('#spk').hidden = !on; if (on) $('#spkT').textContent = ann.text;
}

/* ---------- no copy / no dev tools ---------- */
document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input')) e.preventDefault(); });
document.addEventListener('copy', (e) => { if (!e.target.closest || !e.target.closest('input')) e.preventDefault(); });
document.addEventListener('keydown', (e) => {
  const k = (e.key || '').toLowerCase();
  if (k === 'f12' || (e.ctrlKey && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) || (e.ctrlKey && ['u', 's', 'p'].includes(k))) { e.preventDefault(); e.stopPropagation(); }
}, true);

/* ---------- sign in ---------- */
let BOOT = {}, FIRST = null, PANEL = 'main';
const fit = () => document.documentElement.style.setProperty('--s', String(Math.min(innerWidth / 1600, innerHeight / 900)));
addEventListener('resize', fit); fit();
$('#lqP').addEventListener('click', (e) => { e.preventDefault(); $('#lq').hidden = true; $('#lqP').hidden = true; $('#fMain').classList.remove('q'); ($('#lgId').value ? $('#lgPw') : $('#lgId')).focus(); });
/* the ten glass places on the sign-in page (only names, everything stays locked until sign-in) */
function slots(a) { (a || []).forEach((x, i) => { const t = document.querySelector('[data-slot="' + i + '"]'); if (!t) return; t.style.visibility = x.s ? '' : 'hidden'; t.classList.toggle('soon', x.s !== 1); t.querySelector('b').textContent = x.s === 1 ? x.n : 'Coming soon'; t.querySelector('small').textContent = x.s === 1 ? 'Sign in to open' : 'Place ' + (i + 1); }); }
const QK = () => { try { return JSON.parse(ls.get('as54_qk') || 'null'); } catch (e) { return null; } };
function contact(c) { if (!c) return; document.querySelectorAll('.ctN').forEach(x => { x.textContent = c.n || 'Akshay'; }); document.querySelectorAll('.ctM').forEach(x => { x.textContent = c.m || ''; x.href = 'mailto:' + (c.m || ''); x.hidden = !c.m; }); }
function panel(w) { PANEL = w; $('#fFirst').hidden = w !== 'first'; $('#fForgot').hidden = w !== 'forgot'; ['#lgErr', '#ffErr', '#fpErr'].forEach(k => { $(k).textContent = ''; }); }
function quickCard() { const q = QK(); const on = !!(q && q.qk && BOOT.quick !== 0); $('#lq').hidden = !on; $('#fMain').classList.toggle('q', on); $('#lqP').hidden = !on; if (on) { const n = (q.n || q.m || '').split(/\s+/)[0]; $('#lqN').textContent = n.charAt(0) + n.slice(1).toLowerCase(); $('#lqA').textContent = n.charAt(0).toUpperCase(); } }
async function boot() {
  dev();
  const rid = ls.get('as54_id'); if (rid) $('#lgId').value = rid;
  if (T) { try { ME = await api('me', { t: T }); return showApp(); } catch (e) { T = ''; ls.del('as54_t'); } }
  quickCard(); showLogin();
  const t0 = performance.now();
  try { const b = BOOT = await api('boot'); const ms = Math.round(performance.now() - t0); spk(b.ann); contact(b.contact); slots(b.slots); $('#lgFp').hidden = b.selfreset === false; $('#lgJn').hidden = b.join === false; quickCard(); $('#lgLive').textContent = 'Connected'; $('#lgPing').textContent = ms + ' ms'; }
  catch (e) { $('#lgLive').textContent = 'Server not reachable'; document.querySelector('.live').classList.add('bad'); $('#lgPing').textContent = ''; $('#lgErr').textContent = e.message; }
}
function showLogin(msg) {
  $('#vApp').hidden = true; $('#vLogin').hidden = false; clearInterval(TICK); panel('main');
  if (msg) $('#lgErr').textContent = msg;
  setTimeout(() => (!$('#lq').hidden ? $('#lqGo') : $('#lgId').value ? $('#lgPw') : $('#lgId')).focus(), 50);
}
function signedIn(r, id) {
  T = r.t; ls.set('as54_t', T); if (r.rk) ls.set('as54_rk', r.rk); ME = r.me; $('#lgPw').value = '';
  if (r.qk) ls.set('as54_qk', JSON.stringify({ qk: r.qk, m: r.me.user.msid, n: r.me.user.name }));
  if (id) { if ($('#lgRem').checked) ls.set('as54_id', id); else ls.del('as54_id'); }
  showApp();
  if (r.must) changePw(true);
}
$('#lgEye').onclick = () => { const p = $('#lgPw'); p.type = p.type === 'password' ? 'text' : 'password'; };
$('#lgForm').onsubmit = async (e) => {
  e.preventDefault(); if (PANEL !== 'main') return; const b = $('#lgGo'); $('#lgErr').textContent = '';
  const id = $('#lgId').value.trim(), pw = $('#lgPw').value;
  if (!id) { $('#lgErr').textContent = 'Enter your MSID or EMP ID.'; return; }
  busy(b, true);
  try {
    const r = await api('login', { id, pw, dev: dev(), rk: ls.get('as54_rk') || '', rem: $('#lgRem').checked });
    if (r.needPw) { $('#lgErr').textContent = 'Admin ID: type your password once. This PC remembers you after that.'; setTimeout(() => $('#lgPw').focus(), 30); busy(b, false); return; }
    if (r.setpw) { FIRST = { id, msid: r.msid }; panel('first'); $('#ffN').textContent = r.name || r.msid; $('#ffMr').hidden = !r.mc; ['#ffE', '#ffM', '#ffP', '#ffP2'].forEach(k => { $(k).value = ''; }); setTimeout(() => $('#ffE').focus(), 30); busy(b, false); return; }
    signedIn(r, id);
  } catch (er) { $('#lgErr').textContent = er.message; }
  busy(b, false);
};
$('#ffGo').onclick = async () => {
  const b = $('#ffGo'), e = $('#ffErr'); e.textContent = '';
  const emp = $('#ffE').value.trim(), m4 = $('#ffM').value.trim(), np = $('#ffP').value;
  if (!emp) return void (e.textContent = 'Enter your EMP ID.');
  if (!$('#ffMr').hidden && m4.length !== 4) return void (e.textContent = 'Enter the last 4 letters of your machine name.');
  if (np.length < 6) return void (e.textContent = 'Password must have at least 6 characters.');
  if (np !== $('#ffP2').value) return void (e.textContent = 'The two passwords are not the same.');
  busy(b, true);
  try { const r = await api('setpw', { id: FIRST.id, emp, m4, npw: np, dev: dev(), rem: $('#lgRem').checked }); ['#ffP', '#ffP2'].forEach(k => { $(k).value = ''; }); signedIn(r, FIRST.id); pop({ h: 'Password created', html: 'Your password is saved. Use it with your MSID or EMP ID next time.' }); }
  catch (er) { e.textContent = er.message; }
  busy(b, false);
};
$('#lgFp').onclick = (e) => { e.preventDefault(); panel('forgot'); const id = $('#lgId').value.trim(); $('#fpI').value = /^\d+$/.test(id) ? '' : id; ['#fpE', '#fpP', '#fpP2'].forEach(k => { $(k).value = ''; }); setTimeout(() => ($('#fpI').value ? $('#fpE') : $('#fpI')).focus(), 30); };
$('#fpGo').onclick = async () => {
  const b = $('#fpGo'), e = $('#fpErr'); e.textContent = '';
  const id = $('#fpI').value.trim(), emp = $('#fpE').value.trim(), np = $('#fpP').value;
  if (!id || !emp) return void (e.textContent = 'Enter your MSID and EMP ID.');
  if (np.length < 6) return void (e.textContent = 'Password must have at least 6 characters.');
  if (np !== $('#fpP2').value) return void (e.textContent = 'The two passwords are not the same.');
  busy(b, true);
  try { await api('selfReset', { id, emp, npw: np, dev: dev() }); ['#fpP', '#fpP2'].forEach(k => { $(k).value = ''; }); panel('main'); $('#lgId').value = id; $('#lgPw').value = ''; pop({ h: 'Password saved', html: 'Your new password is saved. Sign in with it now.' }).then(() => $('#lgPw').focus()); }
  catch (er) { e.textContent = er.message; }
  busy(b, false);
};
document.querySelectorAll('[data-back]').forEach(a => { a.onclick = (e) => { e.preventDefault(); panel('main'); }; });
$('#lqGo').onclick = async () => {
  const q = QK(), b = $('#lqGo'); if (!q) return; busy(b, true); $('#lgErr').textContent = '';
  try { const r = await api('quick', { qk: q.qk, dev: dev() }); signedIn(r, ''); }
  catch (er) { ls.del('as54_qk'); quickCard(); $('#lgId').value = q.m; $('#lgErr').textContent = er.message; $('#lgPw').focus(); }
  busy(b, false);
};
$('#lqX').onclick = async () => { const q = QK(); ls.del('as54_qk'); ls.del('as54_rk'); quickCard(); if (q) { try { await api('forget', { qk: q.qk }); } catch (e) {} } $('#lgId').value = ''; $('#lgId').focus(); };
/* manager name, manager mail and business justification: needed on every access request (no hints, the user writes them) */
function mgrFields() {
  return '<div class="g2"><div><label for="rqMg">Manager name</label><input id="rqMg" autocomplete="off"></div><div><label for="rqMm">Manager mail</label><input id="rqMm" type="email" autocomplete="off"></div></div>' +
    '<div><label for="rqBj">Business justification</label><textarea id="rqBj" rows="3" maxlength="500"></textarea></div>';
}
function mgrCheck() {
  if ($('#rqMg').value.trim().length < 2) return 'Enter your manager name.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('#rqMm').value.trim())) return 'Enter your manager mail.';
  if ($('#rqBj').value.trim().length < 10) return 'Write the business justification (at least 10 letters).';
  return '';
}
const mgrVals = () => ({ mg: $('#rqMg').value.trim(), mm: $('#rqMm').value.trim(), bj: $('#rqBj').value.trim() });
/* request access: full form, tool choice with SELECT ALL */
function toolTicks() {
  const L = BOOT.tools || []; if (!L.length) return '';
  return '<label>Which tool? <i>(tick one or more)</i></label><div class="tk">' + (L.length > 1 ? '<label class="all"><input type="checkbox" id="rqAll">Select all</label>' : '') + L.map(t => '<label><input type="checkbox" class="rqT" value="' + esc(t.k) + '">' + esc(t.n) + '</label>').join('') + '</div>';
}
$('#lgJoin').onclick = async (e) => {
  e.preventDefault();
  const f = (id, l, ph, opt, x) => '<div><label for="' + id + '">' + l + (opt ? ' <i>(optional)</i>' : '') + '</label><input id="' + id + '" placeholder="' + ph + '"' + (x || '') + '></div>';
  const html = 'Fill in your details. Your request goes to ' + esc((BOOT.contact || {}).n || 'Akshay') + ' (Admin). You can sign in once you are added.<div class="rqf">' +
    f('rqN', 'Full name', 'e.g. Radhey') + '<div class="g2">' + f('rqM', 'MSID', 'e.g. radhey') + f('rqE', 'EMP ID', 'e.g. 000777777', 1, ' inputmode="numeric"') + f('rqC', 'Machine name', 'e.g. LHTU05CG2122ABC', 1) + f('rqO', 'OPID', 'e.g. RAD', 1) + '</div>' +
    f('rqP', 'Process / team', 'e.g. PCRL', 1) + f('rqL', 'Outlook mail', 'e.g. radhey@uhc.com', 1) + mgrFields() + toolTicks() + '<div class="perr"></div></div>';
  const k = await pop({ icon: '🙋', h: 'Request access', html, btns: [{ t: 'Send request', k: 'ok' }, { t: 'Cancel', k: 'no', gh: 1 }],
    check: () => { if ($('#rqN').value.trim().length < 2) return 'Enter your full name.'; if (!$('#rqM').value.trim() || /^\d+$/.test($('#rqM').value.trim())) return 'Enter your MSID.'; return mgrCheck(); } });
  if (k !== 'ok') return;
  const sh = [...document.querySelectorAll('.rqT:checked')].map(x => x.value);
  try {
    await api('join', { dev: dev(), u: { name: $('#rqN').value, msid: $('#rqM').value, id: $('#rqE').value, mc: $('#rqC').value, op: $('#rqO').value, pr: $('#rqP').value, ml: $('#rqL').value, sh, ...mgrVals() } });
    pop({ h: 'Request sent', html: 'Your request is with the Admin. You will be able to sign in once you are added.' });
  } catch (er) { pop({ bad: true, icon: '!', h: 'Not sent', html: esc(er.message) }); }
};
document.addEventListener('change', (e) => { if (e.target.id === 'rqAll') document.querySelectorAll('.rqT').forEach(x => { x.checked = e.target.checked; }); else if (e.target.classList && e.target.classList.contains('rqT') && $('#rqAll')) { const all = [...document.querySelectorAll('.rqT')]; $('#rqAll').checked = all.every(x => x.checked); } });

/* ---------- inside ---------- */
const pad = (n) => String(n).padStart(2, '0');
const parseT = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() : 0; };
const fmtT = (s) => { const t = parseT(s); if (!t) return s || ''; const d = new Date(t); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const left = (ms) => { if (ms <= 0) return '00:00:00'; const s = Math.floor(ms / 1000); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); };
const initials = (t) => (t.icon || t.name.replace(/v?\d+(\.\d+)*/gi, '').split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 3) || 'XL').toUpperCase();

function showApp() {
  $('#vLogin').hidden = true; $('#vApp').hidden = false;
  spk(ME.ann); contact(ME.contact); IDLE = ME.idle || 120; LAST = Date.now();
  try { if (window.ULTRON && ULTRON.user) ULTRON.user({ msid: ME.user.msid, name: ME.user.name, id: ME.user.id || '', tool: 'PCRL SUPERLOAD MAINTENANCE TOOLS' }); } catch (e) {}
  $('#bPw').hidden = false;
  const u = ME.user, first = (u.name || u.msid).split(/\s+/)[0];
  const nice = first.charAt(0) + first.slice(1).toLowerCase();
  const h = new Date().getHours();
  $('#hello').innerHTML = (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + ', <em>' + esc(nice) + '</em>';
  $('#meAv').textContent = nice.charAt(0); $('#meN').textContent = nice;
  $('#meS').textContent = u.msid + (u.id ? ' · ' + u.id : '') + ' · ' + u.role;
  $('#bCr').hidden = !ME.cr; if (ME.cr) $('#bCr').href = ME.cr;
  document.querySelectorAll('#hHrs,.hh').forEach(x => { x.textContent = ME.hours; });
  document.querySelectorAll('.idm').forEach(x => { x.textContent = IDLE >= 60 && IDLE % 60 === 0 ? (IDLE / 60) + ' h' : IDLE + ' min'; });
  renderTools(); renderMine(); if (!ME.admin) api('mineReq', { t: T }).then(r => { ASKED = new Set(r.sh || []); renderTools(); }).catch(() => {});
  clearInterval(TICK); TICK = setInterval(tick, 1000); tick();
}
let ASKED = new Set();
function renderTools() {
  const tl = (ME.tools || []).filter(t => ME.admin || t.name || t.status === 'soon'), g = $('#tools');
  if (!tl.length) { g.innerHTML = '<div class="empty">No tools are live yet. Please check again later.</div>'; return; }
  const live = tl.filter(t => t.status === 'live'), mineN = live.filter(t => t.ok !== false).length;
  $('#toolsT').textContent = ME.admin ? live.length + ' live, ' + (10 - live.length) + ' places free. Change them in Control Room.' : mineN + ' of ' + live.length + ' tools open for you';
  const LK = '<svg class="i" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  g.innerHTML = tl.map((t) => {
    const on = t.status === 'live' && t.name, can = t.name && (on || ME.admin) && (!ME.admin || t.file) && t.ok !== false, deny = on && t.ok === false, sent = ASKED.has('t' + (t.i + 1));
    const act = can ? '<button class="dl" data-dl="' + t.i + '"' + (t.link ? ' data-link="1"' : '') + '><span>' + (t.link ? 'Open' : 'Download') + '</span></button>' + (on ? '' : '<span class="st">' + (t.status === 'soon' ? 'Coming soon' : 'Off') + ', only you see it</span>')
      : deny ? (sent ? '<button class="dl rq sent" disabled><span>Request sent</span></button>' : '<button class="dl rq" data-ask="' + t.i + '"><span>Request access</span></button>') + '<span class="st">' + LK + 'Access denied</span>'
      : '<span class="st">' + LK + (t.status === 'off' ? 'Empty place' : 'Coming soon') + '</span>';
    return '<div class="tool g' + (t.i % 10) + (on ? '' : ' dim') + (deny ? ' deny' : '') + '"><h3>' + esc(t.name || 'Coming soon') + '</h3><p>' + esc(t.name ? t.desc || '' : 'Place ' + (t.i + 1)) + '</p><div class="ft">' + act + (ME.admin && t.file ? '<span class="fl" title="' + esc(t.file) + '">' + esc(t.file) + '</span>' : '') + '</div></div>';
  }).join('');
}
function activeCopy() { const now = Date.now(); return (ME.mine || []).find(x => x.lock && parseT(x.till) > now) || null; }
function renderMine() {
  const m = ME.mine || [], now = Date.now(), d = new Date(), td = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  
  if (!$('#dl')) return; /* My downloads removed: logs are in Control Room */
  $('#dl').innerHTML = m.length ? m.slice(0, 6).map(x => { const ok = parseT(x.till) > now; const t = (ME.tools || []).find(y => y.i === x.i) || {};
    return '<div class="d"><span class="x ico c' + ((x.i || 0) % 5 + 1) + '" style="width:34px;height:34px;border-radius:10px;box-shadow:none"><b style="font-size:11px">' + esc(initials({ name: x.n, icon: t.icon })) + '</b></span><span><b>' + esc(x.n) + '</b><small>' + esc(fmtT(x.at)) + '</small></span><span class="pill ' + (!x.lock ? 'lk' : ok ? 'ok' : 'ex') + '">' + (!x.lock ? 'OPEN FILE' : ok ? 'ACTIVE' : 'EXPIRED') + '</span></div>'; }).join('')
    : '<div class="none">No downloads yet.</div>';
}
function tick() {
  /* idle sign-out */
  const idleLeft = IDLE * 60000 - (Date.now() - LAST);
  if (idleLeft <= 0) return signOut('idle');
  const s = Math.ceil(idleLeft / 1000); $('#tmTxt').textContent = (s >= 3600 ? Math.floor(s / 3600) + ':' + pad(Math.floor(s % 3600 / 60)) : pad(Math.floor(s / 60))) + ':' + pad(s % 60);
  $('#tmRing').style.strokeDashoffset = String(94.2 * (1 - idleLeft / (IDLE * 60000)));
  /* active copy (panel removed) */
  const a = $('#cpTxt') ? activeCopy() : null;
  if (!$('#cpTxt')) return;
  if (a) {
    const ms = parseT(a.till) - Date.now(), full = (ME.hours || 24) * 3600000;
    
    $('#cpTxt').innerHTML = esc(left(ms).slice(0, 5)) + '<small>LEFT</small>';
    $('#cpRing').style.strokeDashoffset = String(264 * (1 - Math.max(0, Math.min(1, ms / full))));
    $('#cpName').textContent = a.n; $('#cpInfo').textContent = 'Your copy from ' + fmtT(a.at) + ' is active. It stops opening on ' + fmtT(a.till) + '.';
  } else {
    
    $('#cpTxt').innerHTML = '—<small>LEFT</small>'; $('#cpRing').style.strokeDashoffset = '264';
    $('#cpName').textContent = 'No active copy'; $('#cpInfo').textContent = 'Download a tool to start. Your copy works for ' + (ME.hours || 24) + ' hours.';
  }
}
['mousemove', 'keydown', 'mousedown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { LAST = Date.now(); }, { passive: true }));

$('#tools').onclick = async (e) => {
  const ak = e.target.closest('[data-ask]');
  if (ak) { const t = (ME.tools || []).find(x => x.i === +ak.dataset.ask) || {};
    const k = await pop({ icon: '🔒', h: 'Request access', html: 'You do not have access to <b>' + esc(t.name || 'this tool') + '</b> yet. Your request goes to ' + esc((ME.contact || {}).n || 'Akshay') + ' (Admin).<div class="rqf">' + mgrFields() + '<div class="perr"></div></div>', btns: [{ t: 'Send request', k: 'ok' }, { t: 'Cancel', k: 'no', gh: 1 }], check: mgrCheck });
    if (k !== 'ok') return; const mv = mgrVals(); busy(ak, true);
    try { const r = await api('ask', Object.assign({ t: T, tool: +ak.dataset.ask, dev: dev() }, mv)); ASKED.add('t' + (+ak.dataset.ask + 1)); renderTools(); pop({ h: r.has ? 'You already have access' : 'Request sent', html: r.has ? 'Refresh the page to see the Download button.' : 'The Admin will see your request. The Download button appears once access is given.' }); }
    catch (er) { if (er.code === 401) return showLogin(er.message); pop({ bad: true, icon: '!', h: 'Not sent', html: esc(er.message) }); busy(ak, false); }
    return; }
  const b = e.target.closest('[data-dl]'); if (!b) return;
  busy(b, true);
  /* a link opens in a new tab: the tab must be opened by the click itself */
  const w = b.dataset.link ? window.open('about:blank', '_blank') : null;
  try {
    const r = await api('download', { t: T, tool: +b.dataset.dl, tz: new Date().getTimezoneOffset(), dev: dev(), origin: location.origin });
    if (r.url) { if (w) { try { w.opener = null; } catch (x) {} w.location.replace(r.url); } else location.href = r.url; busy(b, false); return; }
    const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: 'application/vnd.ms-excel.sheet.macroEnabled.12' }));
    const a = document.createElement('a'); a.href = url; a.download = r.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
    ME.mine = r.mine; renderMine(); tick();
    pop({ h: 'Excel downloaded', html: 'Saved as <b>' + esc(r.name) + '</b>' + (r.till ? '<br>Works till <b>' + esc(fmtT(r.till)) + '</b> on your Windows ID.' : '') });
    /* closes by itself after 3 seconds */
    setTimeout(() => { const ok = document.querySelector('#popA [data-pk="ok"]'); if (!$('#pop').hidden && $('#popH').textContent === 'Excel downloaded' && ok) ok.click(); }, 3000);
  } catch (er) { if (w) w.close(); if (er.code === 401) return showLogin(er.message); pop({ bad: true, icon: '!', h: 'Download stopped', html: esc(er.message) }); }
  busy(b, false);
};

/* ---------- password + sign out ---------- */
async function changePw(must) {
  const html = (must ? 'First Admin sign-in: set your own password now (8+ characters).' : 'Change your password.') +
    '<input id="pwO" type="password" placeholder="Current password"><input id="pwN" type="password" placeholder="New password"><input id="pwN2" type="password" placeholder="New password again"><div class="perr"></div>';
  const k = await pop({ icon: '🔑', h: must ? 'Set your password' : 'Change password', html, btns: [{ t: 'Save', k: 'ok' }].concat(must ? [] : [{ t: 'Cancel', k: 'no', gh: 1 }]),
    check: () => { const n = $('#pwN').value; if (n.length < 6) return 'Use at least 6 characters.'; if (n !== $('#pwN2').value) return 'The two new passwords are not the same.'; return ''; } });
  if (k !== 'ok') return;
  try { const r = await api('changePw', { t: T, dev: dev(), old: $('#pwO') ? $('#pwO').value : '', nw: $('#pwN') ? $('#pwN').value : '' }); if (r.qk) ls.set('as54_qk', JSON.stringify({ qk: r.qk, m: ME.user.msid, n: ME.user.name })); pop({ h: 'Password saved', html: 'Use the new password next time you sign in.' }); }
  catch (er) { pop({ bad: true, icon: '!', h: 'Not saved', html: esc(er.message) }).then(() => { if (must) changePw(true); }); }
}
$('#bPw').onclick = () => changePw(false);
async function signOut(why) {
  const t = T, rk = ls.get('as54_rk') || '', q = QK(); T = ''; ls.del('as54_t'); /* the one-click card stays on this PC; "Not you?" removes it */ if (why !== 'idle' && !q) ls.del('as54_rk'); ME = null; clearInterval(TICK);
  try { if (t || rk) await api('logout', { t, rk: why === 'idle' || q ? '' : rk, why }); } catch (e) {}
  quickCard(); showLogin(why === 'idle' ? 'You were signed out after ' + (IDLE >= 60 && IDLE % 60 === 0 ? IDLE / 60 + ' hours' : IDLE + ' minutes') + ' without activity. Please sign in again.' : '');
}
$('#bOut').onclick = () => signOut('');
/* other tab / PC lock: check the session again when the page comes back */
document.addEventListener('visibilitychange', () => { if (!document.hidden && T && ME && Date.now() - LAST > IDLE * 60000) signOut('idle'); });

boot();
})();
