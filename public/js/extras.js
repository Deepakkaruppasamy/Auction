// extras.js — confetti, squad-card images, keyboard shortcuts, auto-backup & recovery, PWA, theme, TV mode.

// ---------- confetti ----------
function confetti(color) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = $('fx'); const ctx = c.getContext('2d'); const dpr = window.devicePixelRatio || 1;
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const colors = [color, '#00e5ff', '#ff2bd6', '#39ff88', '#ffbe1a'];
  const parts = Array.from({ length: 170 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 260, y: innerHeight * 0.38, vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 15 - 4,
    s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[Math.floor(Math.random() * colors.length)],
  }));
  const t0 = performance.now(); let last = t0;
  (function frame(t) {
    const dt = Math.min(2, (t - last) / 16.7); last = t;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.34 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 10;
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
    }
    if (t - t0 < 2800) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

// ---------- squad card (PNG to share) ----------
function rgba(hex, a) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function fitText(g, text, font, size, maxW) {
  let s = size;
  do { g.font = font.replace('{s}', s); s -= 2; } while (g.measureText(text).width > maxW && s > 12);
}
UI.squadCard = async (d) => {
  const t = team(d.team); const sq = squad(t).sort((a, b) => b.price - a.price);
  try { await document.fonts.ready; } catch { /* fonts API missing */ }
  const W = 1080; const H = Math.max(1350, 470 + sq.length * 50 + 120);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#04050d'); bg.addColorStop(1, '#0d1438');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,229,255,0.07)'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 54) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 54) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const glow = g.createRadialGradient(W * 0.85, 140, 10, W * 0.85, 140, 560); glow.addColorStop(0, rgba(t.color, 0.5)); glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  const logo = await loadImg(t.logo);
  if (logo) { const k = Math.min(130 / logo.width, 130 / logo.height); g.drawImage(logo, W - 60 - logo.width * k, 62, logo.width * k, logo.height * k); }
  g.shadowColor = t.color; g.shadowBlur = 30; g.fillStyle = t.color; g.fillRect(60, 70, 12, 120);
  g.fillStyle = '#ffffff'; fitText(g, t.name.toUpperCase(), '900 {s}px Orbitron, sans-serif', 66, W - (logo ? 310 : 160)); g.fillText(t.name.toUpperCase(), 100, 135);
  g.shadowBlur = 0; g.font = '600 30px "Exo 2", sans-serif'; g.fillStyle = '#8fa0d0'; g.fillText(`${S.title} · squad`, 100, 182);
  const rt = rateTeam(t);
  const stats = [['PLAYERS', `${sq.length}/${S.cfg.max}`], ['SPENT', money(Math.max(0, S.cfg.purse - t.purse))], ['PURSE LEFT', money(t.purse)], ['RATING', sq.length ? `${rt.overall}/100` : '—']];
  stats.splice(3, 0, ['OVERSEAS', `${sq.filter(isOverseas).length}/${S.cfg.os}`]);
  stats.forEach(([k, v], i) => {
    const x = 60 + i * 194; const y = 230;
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.strokeStyle = rgba(t.color, 0.6); g.lineWidth = 2;
    g.beginPath(); g.roundRect ? g.roundRect(x, y, 178, 110, 16) : g.rect(x, y, 178, 110); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; fitText(g, v, '800 {s}px Orbitron, sans-serif', 32, 150); g.fillText(v, x + 16, y + 56);
    g.fillStyle = '#8fa0d0'; g.font = '600 18px "Exo 2", sans-serif'; g.fillText(k, x + 16, y + 90);
  });
  let y = 400;
  sq.forEach((p, i) => {
    if (i % 2 === 0) { g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(50, y - 34, W - 100, 50); }
    g.fillStyle = rgba(t.color, 1); g.font = '800 22px Orbitron, sans-serif'; g.fillText(String(i + 1).padStart(2, '0'), 66, y);
    g.fillStyle = '#ffffff'; fitText(g, p.name, '700 {s}px "Exo 2", sans-serif', 30, 520); g.fillText(p.name + (isOverseas(p) ? ' ✈' : ''), 120, y);
    g.fillStyle = '#8fa0d0'; g.font = '600 22px "Exo 2", sans-serif'; g.fillText(`${p.role}${p.via === 'rtm' ? ' · RTM' : p.via === 'retention' ? ' · retained' : p.via === 'trade' ? ' · trade' : ''}`, 660, y);
    g.fillStyle = '#39ff88'; g.font = '800 24px Orbitron, sans-serif'; g.textAlign = 'right'; g.fillText(money(p.price), W - 66, y); g.textAlign = 'left';
    y += 50;
  });
  if (!sq.length) { g.fillStyle = '#8fa0d0'; g.font = '600 30px "Exo 2", sans-serif'; g.fillText('No players yet', 100, y); }
  g.fillStyle = '#00e5ff'; g.font = '900 24px Orbitron, sans-serif'; g.fillText('◈ AUCTION ARENA', 60, H - 50);
  g.fillStyle = '#8fa0d0'; g.font = '600 22px "Exo 2", sans-serif'; g.textAlign = 'right'; g.fillText(new Date().toLocaleDateString(), W - 60, H - 50);
  c.toBlob((b) => b && download(`${t.code}-squad.png`, b), 'image/png');
};

// ---------- keyboard shortcuts (auctioneer) ----------
const KEYS = [[' ', 'hPause', 'Pause / resume'], ['s', 'hClose', 'Close now (sell to highest bid)'], ['u', 'hUnsold', 'Mark unsold'], ['z', 'hUndo', 'Undo last bid'],
  ['k', 'hSkip', 'Skip player'], ['r', 'hRestart', 'Restart lot'], ['b', 'hUndoSale', 'Undo result'], ['n', 'hNext', 'Next player'], ['t', 'openTV', 'Open TV screen'], ['?', 'keysHelp', 'This help']];
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('modal').classList.contains('hidden')) return closeModal();
  if (!S || !isHost() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select') || !$('modal').classList.contains('hidden')) return;
  const k = e.key.toLowerCase();
  const hit = KEYS.find(([key]) => key === k);
  if (hit) {
    const btn = document.querySelector(`#host-panel [data-a="${hit[1]}"]`);
    if (btn && (btn.disabled || btn.classList.contains('hidden'))) return;
    e.preventDefault(); UI[hit[1]]();
  } else if (/^[0-9]$/.test(k) && S.lot && S.lot.stage === 'bidding' && !S.lot.paused) {
    const t = S.teams[k === '0' ? 9 : +k - 1];
    const btn = t && document.querySelector(`#host-grid [data-team="${t.id}"]`);
    if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
  }
});
UI.keysHelp = () => openModal('Keyboard shortcuts', `<table class="data">${KEYS.map(([k, , label]) => `<tr><td><span class="kbd">${k === ' ' ? 'Space' : k.toUpperCase()}</span></td><td>${label}</td></tr>`).join('')}
  <tr><td><span class="kbd">1</span>…<span class="kbd">0</span></td><td>Bid / buy / enter a sealed bid for teams 1–10</td></tr><tr><td><span class="kbd">Esc</span></td><td>Close a dialog</td></tr></table>`);

// ---------- auto-backup in the auctioneer's browser & recovery ----------
let backupKey = ''; let backupTimer = null;
function autoBackup() {
  if (!isHost()) return;
  const key = `${S.phase}-${S.log[0] ? S.log[0].at : 0}-${S.lot ? S.lot.stage : ''}`;
  if (key === backupKey) return;
  backupKey = key;
  clearTimeout(backupTimer);
  backupTimer = setTimeout(async () => {
    const r = await act('backup', { full: true, photos: 'small' }); // uploaded photos only while they are small
    if (!r.data) return;
    r.data.bids = (r.data.bids || []).slice(-3000);
    // Big player lists make each backup a few hundred KB: keep the latest few, dropping the oldest when storage is full.
    const idx = safeJSON(localStorage.getItem('arena-backups'), []).filter((c) => c !== r.data.code);
    idx.unshift(r.data.code);
    for (const old of idx.splice(5)) localStorage.removeItem(`arena-backup-${old}`);
    const text = JSON.stringify({ savedAt: Date.now(), title: r.data.title, data: r.data });
    for (;;) {
      try { localStorage.setItem(`arena-backup-${r.data.code}`, text); break; } catch {
        if (idx.length <= 1) { idx.length = 0; break; } // even one backup does not fit
        localStorage.removeItem(`arena-backup-${idx.pop()}`);
      }
    }
    try { localStorage.setItem('arena-backups', JSON.stringify(idx)); } catch { /* storage full */ }
  }, 1200);
}
const savedBackup = (c) => safeJSON(localStorage.getItem(`arena-backup-${c}`), null);
function renderRecover() {
  const list = safeJSON(localStorage.getItem('arena-backups'), []).map((c) => [c, savedBackup(c)]).filter(([, b]) => b && b.data);
  $('recover-box').classList.toggle('hidden', !list.length);
  $('recover-box').innerHTML = `<h3>🛟 Auctions you ran on this device</h3><p class="muted small">Auto-saved after every sale. If the server restarted, opening one offers to recover it.</p>${list.map(([c, b]) => `<div class="row"><b class="num">${esc(c)}</b> ${esc(b.title || '')} <span class="muted small">saved ${new Date(b.savedAt).toLocaleString()}</span><span class="spacer"></span>
    <button class="btn-sm" data-a="openRoom" data-code="${esc(c)}">Open</button><button class="btn-sm" data-a="forgetBackup" data-code="${esc(c)}" title="Forget">✕</button></div>`).join('')}`;
}
function offerRecovery(c) {
  const b = savedBackup(c);
  if (!b || !b.data || !b.data.hostKey) return false;
  openModal('Recover this auction?', `<p>Auction <b class="num">${esc(c)}</b> is no longer on the server. The server probably restarted.</p>
    <p class="muted small">Your browser auto-saved it at ${new Date(b.savedAt).toLocaleTimeString()}. Recovering brings back teams, purses, sold players and PINs, so owners' links keep working. It starts paused.</p>
    <div class="row"><button class="btn-primary" id="rc-go">🛟 Recover auction</button><button class="btn-ghost" data-a="closeModal">Not now</button></div>`, (m) => {
    m.querySelector('#rc-go').onclick = () => {
      socket.emit('create', { restore: { ...b.data, code: c } }, (res) => {
        if (!res || res.error) return toast((res && res.error) || 'Could not recover.');
        closeModal(); setAuth(res.code, { hostKey: res.hostKey });
        toast(res.code === c ? 'Auction recovered (paused). Press Resume when ready.' : `Recovered under a new code: ${res.code}`, 'ok');
        enterRoom(res.code);
      });
    };
  });
  return true;
}
UI.openRoom = (d) => openRoom(d.code);
UI.forgetBackup = (d) => {
  localStorage.removeItem(`arena-backup-${d.code}`);
  localStorage.setItem('arena-backups', JSON.stringify(safeJSON(localStorage.getItem('arena-backups'), []).filter((c) => c !== d.code)));
  renderRecover();
};

// ---------- theme, sound, voice toggles ----------
function applyPrefs() {
  document.documentElement.dataset.theme = prefs.theme;
  $('btn-sound').textContent = prefs.sound ? '🔊' : '🔇';
  $('btn-sound').classList.toggle('on', prefs.sound);
  $('btn-voice').classList.toggle('on', prefs.voice);
  document.querySelector('meta[name=theme-color]').content = prefs.theme === 'light' ? '#eef3ff' : '#05060f';
}
$('btn-theme').onclick = () => { prefs.theme = prefs.theme === 'light' ? 'dark' : 'light'; savePrefs(); applyPrefs(); };
$('btn-sound').onclick = () => { prefs.sound = !prefs.sound; savePrefs(); applyPrefs(); sfx('bid'); };
$('btn-voice').onclick = () => {
  if (!('speechSynthesis' in window)) return toast('Voice is not supported in this browser.');
  prefs.voice = !prefs.voice; savePrefs(); applyPrefs(); speak(prefs.voice ? 'Voice announcer on' : '', true);
};
$('btn-tv').onclick = () => (S ? UI.openTV() : toast('Join a room first.'));
$('btn-keys').onclick = () => UI.keysHelp();
applyPrefs();

// ---------- TV mode ----------
if (TV) {
  document.body.classList.add('tv');
  const b = document.createElement('button');
  b.className = 'btn-primary btn-sm tv-sound'; b.textContent = '🔊 Tap to enable sound & voice';
  b.onclick = () => { prefs.sound = true; prefs.voice = true; savePrefs(); applyPrefs(); sfx('start'); speak('Auction Arena ready', true); b.remove(); };
  document.querySelector('.topbar').appendChild(b); // in the top bar, so it never covers the auction
}

// ---------- installable app (PWA) ----------
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('btn-install').classList.remove('hidden'); });
$('btn-install').onclick = async () => {
  if (!installEvt) return;
  installEvt.prompt(); await installEvt.userChoice;
  installEvt = null; $('btn-install').classList.add('hidden');
};
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
