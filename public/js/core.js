// core.js — shared state and helpers used by every other script. Money is in lakhs.
/* global io */
const socket = io({ transports: ['websocket', 'polling'] });
const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`);
const moneyWords = (l) => (l >= 100 ? `${+(l / 100).toFixed(2)} crore` : `${l} lakh`);
const isOverseas = (p) => String(p.country || '').trim().toLowerCase() !== 'india';
const ROLE_SHORT = { Batter: 'BAT', Wicketkeeper: 'WK', 'All-rounder': 'AR', Bowler: 'BOWL' };
const ROLE_COLOR = { Batter: 'var(--cyan)', Wicketkeeper: 'var(--amber)', 'All-rounder': 'var(--violet)', Bowler: 'var(--magenta)' };
const UI = {};            // click handlers: <button data-a="name" data-x="..."> calls UI.name(dataset, el)

let S = null;             // latest state from the server
let P = null;             // previous state (for alerts)
let CAT = null;           // player details from the server's 'catalog' message; states only carry what changed
let recvAt = 0;           // when S arrived (local countdowns)
let code = null;          // current room code
let tab = 'auction';
const params = new URLSearchParams(location.search);
const TV = params.get('tv') === '1';
const prefs = Object.assign({ sound: false, voice: false, theme: 'dark' }, safeJSON(localStorage.getItem('arena-prefs')));
function safeJSON(s, d = {}) { try { return JSON.parse(s) || d; } catch { return d; } }
function savePrefs() { localStorage.setItem('arena-prefs', JSON.stringify(prefs)); }

// Who you are in each room. Each tab keeps its own identity (sessionStorage), so one browser can have the
// auctioneer in one tab and a team owner in another. The device also remembers it (localStorage), so a closed
// tab or a restarted browser comes back as the same person.
const authKey = (c) => `arena-auth-${c}`;
const tabKey = (c) => `arena-tab-${c}`;
const savedAuth = (c) => safeJSON(localStorage.getItem(authKey(c)));
const tabAuth = (c) => { try { return JSON.parse(sessionStorage.getItem(tabKey(c)) || 'null'); } catch { return null; } };
const setTabAuth = (c, a) => { try { sessionStorage.setItem(tabKey(c), JSON.stringify(a)); } catch { /* storage blocked */ } };
const getAuth = (c) => tabAuth(c) || savedAuth(c);
const setAuth = (c, a) => {
  setTabAuth(c, { ...getAuth(c), ...a });
  localStorage.setItem(authKey(c), JSON.stringify({ ...savedAuth(c), ...a }));
};
const claimLabel = (t) => (t.hasPin ? '🔒 Join with PIN' : t.bot ? 'Take over from the computer' : 'Claim team');
const claimBtn = (t, cls = '') => `<button class="${cls} ${t.hasPin ? '' : 'btn-primary'}" data-a="claim" data-team="${t.id}">${claimLabel(t)}</button>`;

const team = (id) => (S ? S.teams.find((t) => t.id === id) : null);
const squad = (t) => S.players.filter((p) => p.soldTo === t.id);
const isHost = () => !!S && S.role === 'host';
const myTeam = () => (S && S.teamId ? team(S.teamId) : null);
const lotPlayer = () => (S && S.lot ? S.players[S.lot.pid] : null);
const topBid = (lot) => (lot && lot.trail.length ? lot.trail[lot.trail.length - 1] : null);
const tname = (id) => { const t = team(id); return t ? `<span class="tname" style="--c:${esc(t.color)}">${esc(t.code)}</span>` : '—'; };
// A team's logo when it has one (uploaded in the lobby), otherwise a dot in its colour.
const tlogo = (t, cls = '') => (t && t.logo ? `<img class="tlogo ${cls}" src="${esc(t.logo)}" alt="" loading="lazy">` : '');
const tdot = (t) => (t && t.logo ? tlogo(t) : `<i class="tdot" style="--c:${esc(t ? t.color : '#888')}"></i>`);
const inviteUrl = () => `${location.origin}/?room=${S.code}`;

function toast(msg, kind = 'err') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`; el.textContent = msg;
  $('toasts').appendChild(el);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => el.remove(), kind === 'err' ? 4200 : 3000);
}
function act(type, data = {}) {
  return new Promise((resolve) => {
    socket.timeout(8000).emit('act', { ...data, type }, (err, res) => {
      if (err) { toast('No answer from the server. Check your connection.'); return resolve({ error: 'timeout' }); }
      if (res && res.error) toast(res.error);
      resolve(res || {});
    });
  });
}
// Replace an element's HTML only when it changed, and never while the user is typing inside it.
function patch(el, html) {
  if (!el) return;
  const a = document.activeElement;
  if (a && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  if (el._html === html) return;
  el._html = html; el.innerHTML = html;
}
// Rebuild only when the "mode" changes (keeps what the user typed inside forms).
function patchMode(el, mode, html) {
  if (!el || el._mode === mode) return false;
  el._mode = mode; el.innerHTML = html;
  return true;
}
function setOptions(sel, html) {
  if (!sel || document.activeElement === sel || sel._html === html) return;
  const v = sel.value; sel.innerHTML = html; sel._html = html;
  if ([...sel.options].some((o) => o.value === v)) sel.value = v;
}
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const csvCell = (c) => `"${String(c ?? '').replace(/"/g, '""')}"`;
const toCSV = (rows) => rows.map((r) => r.map(csvCell).join(',')).join('\n');
const clock = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function hue(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; }
const ROLE_ICON = { Batter: '🏏', Wicketkeeper: '🧤', 'All-rounder': '⚡', Bowler: '🎯' };
const SILHOUETTE = '<svg class="sil" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="12"/><path d="M8 66c0-15 10.7-26 24-26s24 11 24 26z"/></svg>';
// A player's picture: their photo, or a silhouette in their previous team's colours with a role badge.
function avatar(p, cls = '') {
  const prev = S && p.prevTeam ? S.teams.find((t) => t.code === p.prevTeam) : null;
  const color = prev ? prev.color : `hsl(${hue(p.prevTeam || p.name)} 70% 45%)`;
  const img = p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '';
  const badge = /\bsm\b/.test(cls) ? '' : `<b class="role-badge" title="${esc(p.role)}">${ROLE_ICON[p.role] || ''}</b>`;
  return `<div class="avatar-wrap ${cls}"><div class="avatar ${cls}" style="--tc:${esc(color)}">${SILHOUETTE}${img}</div>${badge}</div>`;
}
// Player points from rating.js, remembered until the player details change.
const PTS = new Map(); let ptsRev = -1;
function pts(p) {
  const rev = CAT ? CAT.rev : 0;
  if (rev !== ptsRev) { PTS.clear(); ptsRev = rev; }
  let v = PTS.get(p.id);
  if (!v) PTS.set(p.id, v = Rating.points(p));
  return v;
}
const rateTeam = (t) => Rating.rate(squad(t), pts);
const botTag = (t) => (t && t.bot ? ' <span class="bot" title="Run by the computer">🤖</span>' : '');
function rankTags(p) {
  return `${p.rank ? `<span class="tag rank" title="All-time IPL rank by runs, wickets and impact">#${p.rank} all-time</span>` : ''}${p.formRank ? `<span class="tag hot" title="Rank over IPL 2024–2026">🔥 #${p.formRank} in 2024–26</span>` : ''}`;
}
const formLine = (p) => (p.form ? `<div class="form-line"><span class="label">Recent form</span> ${esc(p.form)}</div>` : '');
function ratingBars(p) {
  const r = pts(p);
  return `<div class="rating-bars" title="Player rating from their stats (out of 100)"><span>Bat <i style="--w:${r.bat}%"></i><b>${r.bat}</b></span><span>Bowl <i style="--w:${r.bowl}%"></i><b>${r.bowl}</b></span><span>Rating <i class="q" style="--w:${r.q}%"></i><b>${r.q}</b></span></div>`;
}
// Stat boxes for a player card; long values (a career span such as 2008–2026) take two columns.
function statBoxes(p) {
  return Object.entries(p.stats || {}).map(([k, v]) => `<div class="stat-box${String(v).length > 6 ? ' wide' : ''}"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('');
}
function photoCredit(p) {
  return p.photo && p.credit ? `<div class="photo-credit">📷 ${esc(p.credit)}</div>` : '';
}
function playerTags(p) {
  const prev = p.prevTeam && S.teams.find((t) => t.code === p.prevTeam);
  return [
    `<span class="tag" style="border-color:${ROLE_COLOR[p.role]};color:${ROLE_COLOR[p.role]}">${esc(p.role)}</span>`,
    `<span class="tag ${isOverseas(p) ? 'os' : ''}">${esc(p.country)}${isOverseas(p) ? ' ✈' : ''}</span>`,
    `<span class="tag ${p.capped ? 'cap' : ''}">${p.capped ? 'Capped' : 'Uncapped'}</span>`,
    `<span class="tag">Base ${money(p.base)}</span>`,
    prev && S.cfg.rtm ? `<span class="tag rtm">RTM ${esc(prev.code)} · ${prev.rtmLeft} left</span>` : '',
    S.wishlist && S.wishlist[p.id] ? `<span class="tag wish">★ Wishlist${S.wishlist[p.id].max ? ` ≤ ${money(S.wishlist[p.id].max)}` : ''}${S.wishlist[p.id].auto ? ' · auto' : ''}</span>` : '',
  ].join('');
}

// ---------- modal ----------
function openModal(title, html, onMount) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = html;
  $('modal').classList.remove('hidden');
  if (onMount) onMount($('modal-body'));
  const f = $('modal-body').querySelector('input:not([type=hidden]),select,textarea');
  if (f) setTimeout(() => f.focus(), 40);
}
function closeModal() { $('modal').classList.add('hidden'); $('modal-body').innerHTML = ''; }
UI.closeModal = closeModal;
function ask(title, fields, submitLabel = 'OK') { // fields: [{id,label,type,value,placeholder}] -> Promise<values|null>
  return new Promise((resolve) => {
    openModal(title, `${fields.map((f) => `<label>${esc(f.label)} <input id="ask-${f.id}" type="${f.type || 'text'}" value="${esc(f.value ?? '')}" placeholder="${esc(f.placeholder || '')}" ${f.step ? `step="${f.step}"` : ''}></label>`).join('')}
      <div class="row"><button class="btn-primary" id="ask-ok">${esc(submitLabel)}</button><button class="btn-ghost" id="ask-cancel">Cancel</button></div>`, (b) => {
      const done = (v) => { closeModal(); resolve(v); };
      b.querySelector('#ask-ok').onclick = () => done(Object.fromEntries(fields.map((f) => [f.id, b.querySelector(`#ask-${f.id}`).value.trim()])));
      b.querySelector('#ask-cancel').onclick = () => done(null);
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter') b.querySelector('#ask-ok').click(); });
    });
  });
}

// ---------- sound, voice, vibration ----------
let audioCtx = null;
function beep(freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + delay;
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(audioCtx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch { /* no audio */ }
}
const SFX = {
  bid: () => { beep(880, 0.07, 'square', 0.05); beep(1320, 0.06, 'square', 0.04, 0.05); },
  outbid: () => { beep(520, 0.12, 'sawtooth', 0.07); beep(360, 0.18, 'sawtooth', 0.07, 0.12); },
  sold: () => [392, 523, 659, 784, 1046].forEach((f, i) => beep(f, 0.4, 'triangle', 0.13, i * 0.08)),
  unsold: () => { beep(220, 0.3, 'sawtooth', 0.07); beep(140, 0.5, 'sawtooth', 0.07, 0.2); },
  alert: () => [880, 1175, 1568].forEach((f, i) => beep(f, 0.12, 'sine', 0.1, i * 0.1)),
  tick: () => beep(1500, 0.03, 'square', 0.025),
  start: () => [262, 392, 523].forEach((f, i) => beep(f, 0.25, 'triangle', 0.1, i * 0.12)),
};
function sfx(name) { if (prefs.sound && SFX[name]) SFX[name](); }
function speak(text, urgent) {
  if (!prefs.voice || !('speechSynthesis' in window)) return;
  if (urgent) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.05; u.pitch = 0.95;
  speechSynthesis.speak(u);
}
function vibrate(pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch { /* not supported */ } }
