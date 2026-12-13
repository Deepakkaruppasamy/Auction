// features.js — practice mode, waiting for a room after a server restart, rule presets, strategic breaks, the value
// meter, predictions, the team huddle, reactions, team logos, the season simulator, the next season and the story card.

// ---------- who you are for the prediction game (a random id kept on this device) ----------
const myUid = (() => {
  let u = localStorage.getItem('arena-uid');
  if (!/^[a-z0-9]{8,32}$/i.test(u || '')) {
    u = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('arena-uid', u);
  }
  return u;
})();

// ---------- practice mode (home page) ----------
let practiceLoaded = false;
async function loadPracticeTeams() {
  if (practiceLoaded) return;
  try {
    const teams = await (await fetch('/api/teams')).json();
    $('practice-teams').innerHTML = teams.map((t) => `<button class="practice-team" style="--c:${esc(t.color)}" data-a="practice" data-team="${esc(t.code)}"><i class="tdot" style="--c:${esc(t.color)}"></i>${esc(t.name)}</button>`).join('');
    practiceLoaded = true;
  } catch { $('practice-box').classList.add('hidden'); }
}
UI.practice = (d, el) => {
  if (el) el.disabled = true;
  socket.timeout(10000).emit('practice', { team: d.team, name: localStorage.getItem('arena-name') || '' }, (err, res) => {
    if (el) el.disabled = false;
    if (err || !res || res.error) return toast((res && res.error) || 'Could not start a practice game.');
    setAuth(res.code, { hostKey: res.hostKey, teamId: res.teamId, token: res.token });
    enterRoom(res.code);
  });
};

// ---------- waiting for a room that is gone (the server restarted) ----------
// People who were in the room keep this page open; it rejoins by itself once the auctioneer recovers the auction
// from their browser's auto-backup (same code, same team links and PINs).
let waitingFor = null; let waitTimer = null;
function waitForRoom(c) {
  const first = waitingFor !== c;
  waitingFor = c; code = c; S = null;
  for (const id of ['home', 'room', 'tabs', 'room-chips', 'tv-board']) $(id).classList.add('hidden');
  $('waiting').classList.remove('hidden');
  const b = savedBackup(c); const mine = !!(b && b.data && b.data.hostKey);
  $('waiting-text').innerHTML = `Room <b class="num">${esc(c)}</b> is not on the server right now. The server probably restarted.<br>${mine
    ? 'You ran this auction on this device: recover it from the auto-backup and everyone rejoins by themselves.'
    : 'Waiting for the auctioneer to bring it back. Keep this page open: it rejoins by itself.'}`;
  $('waiting-recover').classList.toggle('hidden', !mine);
  if (first && mine) offerRecovery(c);
  if (!waitTimer) waitTimer = setInterval(() => { if (socket.connected && waitingFor) enterRoom(waitingFor); }, 5000);
}
function stopWaiting() {
  waitingFor = null; clearInterval(waitTimer); waitTimer = null;
  $('waiting').classList.add('hidden');
}
UI.recoverNow = () => offerRecovery(waitingFor);
UI.leaveWaiting = () => { stopWaiting(); code = null; showHome(); };

// ---------- notes at the top of a room: practice game, next season ----------
function renderRoomNote() {
  const box = $('room-note'); const mt = myTeam();
  let html = '';
  if (S.nextRoom) html = `<span>➡️ <b>Season ${S.seasonNo + 1}</b> is ready in room <b class="num">${esc(S.nextRoom)}</b>. Teams, PINs and squads carry over.</span><span class="row"><button class="btn-sm btn-primary" data-a="goNextRoom">Go to season ${S.seasonNo + 1}</button></span>`;
  else if (S.practice && isHost()) html = `<span>🎮 <b>Practice game</b>: you run ${mt ? esc(mt.name) : 'the auction'}; the computer runs the other teams.</span><span class="row"><button class="btn-sm" data-a="newPractice">New practice</button><button class="btn-sm btn-ghost" data-a="exitRoom">Exit</button></span>`;
  else if (S.carried && S.phase === 'lobby') html = `<span>🔁 <b>Season ${S.seasonNo}</b>: last season's squads are carried over as retentions. ${isHost() ? 'Release players in the Teams tab (or ✕ in Retentions below), then start the mini auction. Saving the setup or loading rules clears the carried squads.' : mt ? 'Release anyone you do not want to keep in the Teams tab before the auction starts: the money comes back to your purse.' : ''}</span>`;
  box.classList.toggle('hidden', !html);
  if (html) patch(box, html);
}
UI.newPractice = (_d, el) => { const mt = myTeam(); if (confirm('Start a new practice game? This one stays open in its own room.')) UI.practice({ team: mt ? mt.code : '' }, el); };
UI.exitRoom = () => { location.href = '/'; };

// ---------- rule presets (lobby) ----------
function renderPresets() {
  if (!S.rulesInfo || !$('preset-cards')) return;
  patch($('preset-cards'), S.rulesInfo.map((r) => `<button class="preset-card ${S.rules === r.id ? 'on' : ''}" data-a="applyRules" data-id="${r.id}"><b>${S.rules === r.id ? '✓ ' : ''}${esc(r.label)}</b><span>${esc(r.about)}</span></button>`).join(''));
}
UI.applyRules = async (d) => {
  const r = S.rulesInfo.find((x) => x.id === d.id);
  const kept = S.players.filter((p) => p.status === 'retained').length;
  if (!confirm(`Use the ${r.label} rules?\n\nEvery rule changes and purses are reset${kept ? `, and the ${kept} retention(s) are cleared` : ''}.`)) return;
  const res = await act('rules', { preset: d.id });
  if (res.ok) { fillSetup(); toast(`${r.label} rules set`, 'ok'); }
};

// ---------- strategic breaks ----------
const breakLeft = () => (S && S.brk ? Math.max(0, S.brk.left - (Date.now() - recvAt)) : 0);
const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function renderBreak() {
  const el = $('break-banner');
  el.classList.toggle('hidden', !S.brk);
  if (!S.brk) return;
  patch(el, `<div class="break-main"><span class="label">☕ Strategic break after set ${S.brk.after}</span><div class="break-time num" id="break-time">${mmss(breakLeft())}</div>
    <span class="muted small">The next player comes up when the timer ends. Teams: time to plan your next buys.</span></div>
    ${isHost() ? '<div class="row center"><button class="btn-primary" data-a="endBreak">▶ End break now</button><button data-a="extendBreak">+1 min</button></div>' : ''}`);
}
UI.endBreak = () => act('endBreak');
UI.extendBreak = () => act('extendBreak');
setInterval(() => { const t = $('break-time'); if (t && S && S.brk) t.textContent = mmss(breakLeft()); }, 250);

// ---------- value meter ----------
// A price against the expected price when the player came up: under 80% is a steal, over 120% an overpay.
function verdict(price, value) {
  if (!value || !price) return null;
  const r = price / value;
  if (r < 0.8) return { k: 'steal', label: 'Steal', icon: '✓', pct: Math.round(r * 100) };
  if (r > 1.2) return { k: 'over', label: 'Overpay', icon: '⚠', pct: Math.round(r * 100) };
  return { k: 'fair', label: 'Fair price', icon: '≈', pct: Math.round(r * 100) };
}
const verdictTag = (v) => (v ? `<span class="vm-tag ${v.k}" title="The price is ${v.pct}% of the expected price">${v.icon} ${v.label} · ${v.pct}% of expected</span>` : '');
function renderValue(l, p) {
  const el = $('lot-value');
  if (!l || !p || !l.value) { patch(el, ''); return; }
  let price = 0;
  if (l.stage === 'result') price = l.result.sold ? l.result.price : 0;
  else if (l.stage === 'rtm') price = l.rtm.price;
  else if (l.type === 'english') price = topBid(l) ? topBid(l).amount : 0;
  else if (l.type === 'dutch') price = l.price;
  const v = verdict(price, l.value);
  const fill = price ? Math.min(100, (price / (l.value * 2)) * 100) : 0;
  patch(el, `<div class="vm-row" title="What this player should go for now: the money per squad place left in the room, times the player's rating"><span class="muted small">Expected</span> <b class="num">${money(l.value)}</b> ${verdictTag(v)}</div>
    <div class="vm-track" role="meter" aria-valuemin="0" aria-valuemax="${l.value * 2}" aria-valuenow="${price}" aria-label="Price against the expected price"><i class="vm-fill ${v ? v.k : ''}" style="width:${fill}%"></i><b class="vm-mark" title="Expected price"></b></div>`);
}

// ---------- predictions ----------
function predictBtn(id) {
  const g = S.myPreds && S.myPreds[id]; const t = g && g[0] !== 'unsold' ? team(g[0]) : null;
  return `<button class="btn-sm pred-btn ${g ? 'on' : ''}" data-a="predict" data-pid="${id}">🔮 ${g ? (t ? `${esc(t.code)} ${money(g[1])}` : 'Unsold') : 'Predict'}</button>`;
}
UI.predict = (d) => {
  const p = S.players[+d.pid]; const g = (S.myPreds || {})[p.id];
  openModal(`🔮 ${p.name}`, `<p class="muted small">Who buys ${esc(p.name)}, and for how much? Your guess locks when the player comes up. 3 points for the right team (or for calling unsold), and up to 3 more for a price within 10%, 25% or 50%.</p>
    <div class="pred-teams">${S.teams.map((t) => `<label class="pred-team" style="--c:${esc(t.color)}"><input type="radio" name="pred-team" value="${t.id}" ${g && g[0] === t.id ? 'checked' : ''}>${tdot(t)}${esc(t.code)}</label>`).join('')}
      <label class="pred-team"><input type="radio" name="pred-team" value="unsold" ${g && g[0] === 'unsold' ? 'checked' : ''}>❌ Unsold</label></div>
    <label>Price (₹ L) <input id="pred-price" type="number" step="5" min="${p.base}" value="${g && g[1] ? g[1] : ''}" placeholder="base ${p.base}"></label>
    <label>Your name <input id="pred-name" maxlength="24" value="${esc(localStorage.getItem('arena-name') || '')}" placeholder="for the leaderboard"></label>
    <div class="row"><button class="btn-primary" id="pred-go">Save guess</button></div>`, (b) => {
    b.querySelector('#pred-go').onclick = async () => {
      const sel = b.querySelector('input[name=pred-team]:checked');
      if (!sel) return toast('Pick a team, or unsold.');
      const name = b.querySelector('#pred-name').value.trim();
      if (name) localStorage.setItem('arena-name', name);
      const r = await act('predict', { pid: p.id, team: sel.value, price: +b.querySelector('#pred-price').value || 0, name });
      if (r.ok) { closeModal(); toast('Guess saved', 'ok'); }
    };
  });
};
function predList(board) {
  return `<ol class="pred-list">${board.map((x, i) => `<li><span class="pred-rank">${i + 1}</span><span class="pred-name">${esc(x.name)}</span><b class="num">${x.pts}</b></li>`).join('') || '<li class="muted">No points yet</li>'}</ol>`;
}
const myPredLine = () => (S.myScore ? `<p class="small">You: <b>${S.myScore.pts} pts</b> · #${S.myScore.rank} of ${S.predict.players}</p>` : '');
function renderPredBoard() {
  const pr = S.predict;
  if (!pr) return;
  patch($('pred-board'), `${myPredLine() || '<p class="muted small">Guess who buys the next players: press 🔮 in Up next. Points for the right team and a close price.</p>'}${predList(pr.board)}`);
  // The TV shows a ticker in the top bar: where to play, and the top 5.
  const tv = $('tv-board'); const show = TV && S.phase !== 'lobby' && (pr.board.length || pr.open.length);
  tv.classList.toggle('hidden', !show);
  if (show) patch(tv, `<b class="tvb-title">🔮 Predict the buyer</b><span class="tvb-url">${esc(location.host)}/?room=${esc(S.code)}</span>${pr.board.slice(0, 5).map((x, i) => `<span class="tvb-item"><i>${i + 1}</i>${esc(x.name)} <b class="num">${x.pts}</b></span>`).join('')}`);
}
// Summary: the final prediction table.
function predPanel() {
  const pr = S.predict;
  if (!pr || !pr.board.length) return '';
  return `<div class="panel"><h3>🔮 Prediction game <small class="muted">${pr.players} player${pr.players > 1 ? 's' : ''}: 3 points for the buyer, up to 3 for the price</small></h3>${myPredLine()}${predList(pr.board)}</div>`;
}

// ---------- team huddle (private chat for a team's owners) ----------
let chatMode = 'room'; let huddleSeenAt = 0;
UI.chatTab = (d) => { chatMode = d.x; renderChat(); };
function chatList() {
  const mt = myTeam();
  if (!S.huddle || !mt) chatMode = 'room';
  const last = S.huddle && S.huddle.length ? S.huddle[S.huddle.length - 1].at : 0;
  if (chatMode === 'team') huddleSeenAt = last;
  const unread = S.huddle ? S.huddle.filter((m) => m.at > huddleSeenAt).length : 0;
  patch($('chat-tabs'), S.huddle && mt ? `<button class="${chatMode === 'room' ? 'on' : ''}" data-a="chatTab" data-x="room">Room</button><button class="${chatMode === 'team' ? 'on' : ''}" data-a="chatTab" data-x="team">🔒 ${esc(mt.code)} huddle${unread ? ` <i class="unread">${unread}</i>` : ''}</button>` : '');
  $('chat-text').placeholder = chatMode === 'team' ? `Only ${mt.code}'s owners see this…` : 'Say something…';
  if (chatMode === 'team') return S.huddle.map((m) => `<li><b style="color:${esc(mt.color)}">🔒 ${esc(m.who)}</b> ${esc(m.text)}</li>`).join('') || '<li class="muted">Plan with your co-owners here. Nobody else sees it.</li>';
  return S.chat.map((m) => `<li><b style="color:${esc(m.color || 'var(--cyan)')}">${esc(m.who)}</b> ${esc(m.text)}</li>`).join('') || '<li class="muted">No messages yet</li>';
}

// ---------- reactions ----------
const REACTIONS = ['🔥', '👏', '😮', '😂', '💸', '🎉', '😱', '👀'];
const reactBar = () => `<div class="react-bar" id="react-bar" aria-label="Reactions">${REACTIONS.map((e) => `<button class="react-btn" data-a="react" data-e="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div>`;
UI.react = (d) => socket.emit('react', { e: d.e });
socket.on('reaction', ({ e, c }) => {
  if (!S || !REACTIONS.includes(e) || $$('.float-emoji').length > 40) return;
  const el = document.createElement('span');
  el.className = 'float-emoji'; el.textContent = e;
  el.style.left = `${6 + Math.random() * 86}vw`;
  if (c) el.style.setProperty('--c', c);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
});

// ---------- team logos ----------
// Fit the image into 128 × 128 and keep it small: WebP keeps transparency; JPEG (on white) is the fallback.
function resizeLogo(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, 128 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      let data = c.toDataURL('image/png');
      for (let q = 0.92; data.length > 46000 && q > 0.4; q -= 0.12) data = c.toDataURL('image/webp', q);
      if (!/^data:image\/(png|webp)/.test(data) || data.length > 46000) {
        g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        data = c.toDataURL('image/jpeg', 0.85);
      }
      if (data.length > 46000) reject(new Error('That image is too detailed. Try a simpler logo.')); else resolve(data);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not an image this browser can read.')); };
    img.src = url;
  });
}
const canLogo = (t) => isHost() || (myTeam() && myTeam().id === t.id);
const logoBtn = (t) => (canLogo(t) ? `<button class="btn-sm" data-a="logoUpload" data-team="${t.id}" title="Upload a team logo">🖼 ${t.logo ? 'Change logo' : 'Logo'}</button>${t.logo ? `<button class="btn-sm btn-ghost" data-a="logoRemove" data-team="${t.id}" title="Remove the logo">✕ Logo</button>` : ''}` : '');
UI.logoUpload = (d) => {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp';
  inp.onchange = async () => {
    const f = inp.files[0];
    if (!f) return;
    try {
      const r = await act('logo', { teamId: d.team, data: await resizeLogo(f) });
      if (r.ok) toast('Logo saved', 'ok');
    } catch (e) { toast(e.message); }
  };
  inp.click();
};
UI.logoRemove = (d) => act('logo', { teamId: d.team, data: '' });
const loadImg = (src) => new Promise((resolve) => {
  if (!src) return resolve(null);
  const i = new Image(); i.onload = () => resolve(i); i.onerror = () => resolve(null); i.src = src;
  setTimeout(() => resolve(null), 4000);
});

// ---------- releasing retained players before a (mini) auction ----------
UI.releasePlayer = (d) => {
  const p = S.players[+d.pid];
  if (confirm(`Release ${p.name}? ${money(p.price)} goes back to the purse and ${p.name} joins the auction.`)) act('releasePlayer', { pid: p.id, teamId: d.team });
};

// ---------- next season ----------
UI.nextSeason = async () => {
  const v = await ask(`Season ${S.seasonNo + 1}`, [{ id: 'purse', label: 'Purse next season (₹ Cr). Each team gets this minus what its kept players cost.', type: 'number', value: S.cfg.purse / 100, step: 0.5 }], 'Create next season');
  if (!v) return;
  const r = await act('nextSeason', { purse: Math.round(+v.purse * 100) || S.cfg.purse });
  if (r.code) UI.goNextRoom({ code: r.code });
};
// Carry this tab's identity (auctioneer key, team and token: the same in the new room) over and open it.
UI.goNextRoom = (d) => {
  const c = (d && d.code) || S.nextRoom;
  const a = getAuth(code);
  setAuth(c, { hostKey: a.hostKey, teamId: a.teamId, token: a.token, viewPass: a.viewPass });
  enterRoom(c);
};

// ---------- Summary: season simulator ----------
// Teams need a full XI (11 players) to take part; the others sit out.
const seasonTeams = () => S.teams.filter((t) => squad(t).length >= 11);
function seasonPanel() {
  if (S.phase !== 'done') return '';
  const se = S.season; const host = isHost(); const ok = seasonTeams().length >= 2;
  const head = '<h3>🏟️ Season simulator <small class="muted">a league and IPL playoffs played from the squads\' ratings</small></h3>';
  if (!se) {
    const why = ok ? (host ? 'Play out a season with these squads: everyone plays everyone, then Qualifier 1, the Eliminator, Qualifier 2 and the Final. Teams with fewer than 11 players sit out.' : 'The auctioneer can play out a season with these squads.')
      : `A season needs at least two teams with 11 or more players (${seasonTeams().length} so far).${host ? ' Re-auction unsold players or run a fill-up round first.' : ''}`;
    return `<div class="panel">${head}<p class="muted small">${why}</p>${host && ok ? '<button class="btn-primary" data-a="simSeason">Simulate season</button>' : ''}</div>`;
  }
  const T = (id) => team(id) || { code: '?', name: '?', color: '#888' };
  const sc = (s) => `<b class="num">${s[0]}/${s[1]}</b>${s[2] < 120 ? ` <span class="muted small">(${Math.floor(s[2] / 6)}.${s[2] % 6})</span>` : ''}`;
  const match = (m) => `<li>${m.stage ? `<span class="tag">${esc(m.stage)}</span> ` : ''}${tname(m.a)} ${sc(m.sa)} v ${tname(m.b)} ${sc(m.sb)} · <b>${esc(T(m.w).code)}</b> won by ${esc(m.m)}</li>`;
  const who = (x) => (x && S.players[x.pid] ? `${esc(S.players[x.pid].name)} ${x.team ? tname(x.team) : ''}` : '—');
  const c = T(se.champion);
  return `<div class="panel hud season">${head}
    <div class="champion" style="--c:${esc(c.color)}">${tdot(c)}🏆 <b>${esc(c.name)}</b> are the champions <span class="muted small">beat ${esc(T(se.runnerUp).name)} in the final</span></div>
    <div class="grid2"><div><h4>Points table</h4><div class="table-wrap"><table class="data"><tr><th>#</th><th>Team</th><th class="num-col">P</th><th class="num-col">W</th><th class="num-col">L</th><th class="num-col">Pts</th><th class="num-col">NRR</th></tr>
      ${se.table.map((r, i) => `<tr class="${i < Math.min(4, se.table.length - 1) ? 'q' : ''}"><td>${i + 1}</td><td>${tdot(T(r.team))}${esc(T(r.team).code)}</td><td class="num-col">${r.p}</td><td class="num-col">${r.w}</td><td class="num-col">${r.l}</td><td class="num-col"><b>${r.pts}</b></td><td class="num-col">${r.nrr > 0 ? '+' : ''}${r.nrr.toFixed(3)}</td></tr>`).join('')}</table></div></div>
      <div><h4>Playoffs</h4><ol class="feed">${se.playoffs.map(match).join('')}</ol>
        <h4>Awards</h4><ul class="feed"><li>🟠 Orange Cap: ${who(se.orange[0])} · <b>${se.orange[0] ? se.orange[0].runs : 0}</b> runs</li>
          <li>🟣 Purple Cap: ${who(se.purple[0])} · <b>${se.purple[0] ? se.purple[0].wkts : 0}</b> wickets</li>
          <li>⭐ Most valuable: ${who(se.mvp)}${se.mvp ? ` · ${se.mvp.runs} runs, ${se.mvp.wkts} wickets` : ''}</li></ul></div></div>
    ${se.out && se.out.length ? `<p class="muted small">Sat out with fewer than 11 players: ${se.out.map((id) => esc(T(id).name)).join(', ')}.</p>` : ''}
    <details><summary>All ${se.matches.length} league matches</summary><ol class="feed">${se.matches.map(match).join('')}</ol></details>
    ${host ? '<div class="row"><button data-a="simSeason">🎲 Simulate again</button></div>' : ''}</div>`;
}
UI.simSeason = () => act('season');

// ---------- Summary: steals, overpays and bidding wars ----------
function valuePanel() {
  const sold = S.players.filter((p) => p.status === 'sold' && p.value > 0 && p.price > 0 && p.sale > 0);
  if (!sold.length) return '';
  const ratio = (p) => p.price / p.value;
  const steals = sold.filter((p) => ratio(p) < 0.8).sort((a, b) => ratio(a) - ratio(b)).slice(0, 5);
  const overs = sold.filter((p) => ratio(p) > 1.2).sort((a, b) => ratio(b) - ratio(a)).slice(0, 5);
  const wars = sold.filter((p) => p.nb > 1).sort((a, b) => b.nb - a.nb || b.price - a.price).slice(0, 5);
  const line = (p, extra) => `<li>${esc(p.name)} ${tname(p.soldTo)} <b class="num">${money(p.price)}</b> <span class="muted small">${extra}</span></li>`;
  const none = '<li class="muted">None yet</li>';
  const net = S.teams.map((t) => ({ t, v: sold.filter((p) => p.soldTo === t.id).reduce((s, p) => s + p.value - p.price, 0) })).sort((a, b) => b.v - a.v)[0];
  return `<div class="panel"><h3>💎 Steals, overpays and bidding wars <small class="muted">price against the expected price when each player came up</small></h3>
    ${net && net.v > 0 ? `<p class="small">Best value for money: ${tdot(net.t)}<b>${esc(net.t.name)}</b>, ${money(net.v)} under expected prices in total.</p>` : ''}
    <div class="grid3"><div><h4>✓ Steals <span class="muted small">under 80% of expected</span></h4><ol class="feed">${steals.map((p) => line(p, `${Math.round(ratio(p) * 100)}% of the ${money(p.value)} expected`)).join('') || none}</ol></div>
      <div><h4>⚠ Overpays <span class="muted small">over 120% of expected</span></h4><ol class="feed">${overs.map((p) => line(p, `${Math.round(ratio(p) * 100)}% of the ${money(p.value)} expected`)).join('') || none}</ol></div>
      <div><h4>🔥 Bidding wars</h4><ol class="feed">${wars.map((p) => line(p, `${p.nb} bids`)).join('') || none}</ol></div></div></div>`;
}

// ---------- Summary: charts ----------
let hiTeam = null;
function chartsPanel() {
  if (S.phase === 'lobby') return '';
  const retainedCost = (t) => S.players.filter((p) => p.soldTo === t.id && p.via === 'retention').reduce((s, p) => s + p.price, 0);
  const cur = Object.fromEntries(S.teams.map((t) => [t.id, S.cfg.purse - retainedCost(t)]));
  const series = S.teams.map((t) => ({ id: t.id, code: t.code, name: t.name, pts: [cur[t.id]] }));
  for (const p of S.players.filter((x) => x.sale > 0 && cur[x.soldTo] !== undefined).sort((a, b) => a.sale - b.sale)) {
    cur[p.soldTo] -= p.price;
    for (const s of series) s.pts.push(cur[s.id]);
  }
  const best = S.teams.map((t) => ({ t, r: rateTeam(t).overall })).sort((a, b) => b.r - a.r)[0];
  const hi = hiTeam && team(hiTeam) ? hiTeam : myTeam() ? myTeam().id : best ? best.t.id : S.teams[0].id;
  const width = Math.max(300, ($('tab-summary').clientWidth || 720) - 38);
  const roles = S.roles;
  const roleRows = S.teams.map((t) => ({ id: t.id, code: t.code, name: t.name, parts: roles.map((r) => squad(t).filter((p) => p.role === r).reduce((s, p) => s + p.price, 0)) }));
  const setRows = [...new Set(S.players.map((p) => p.set))].map((set) => {
    const ps = S.players.filter((p) => p.set === set && p.status === 'sold' && p.via !== 'retention' && p.price > 0);
    if (!ps.length) return null;
    const top = ps.reduce((a, b) => (b.price > a.price ? b : a));
    return { set, avg: Math.round(ps.reduce((s, p) => s + p.price, 0) / ps.length), n: ps.length, top: `${top.name} ${money(top.price)}` };
  }).filter(Boolean);
  // Wide screens put the two bar charts side by side; narrow ones stack all three at full width.
  const pair = width >= 900; const half = pair ? Math.floor((width - 18) / 2) : width;
  return `<div class="panel charts"><h3>📈 Charts</h3>
    <div class="row filters"><label class="small chart-filter">Highlight <select id="chart-hi">${S.teams.map((t) => `<option value="${t.id}" ${t.id === hi ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label></div>
    ${purseChart('ch-purse', series, hi, width)}<div class="${pair ? 'chart-pair' : ''}">${roleChart('ch-role', roleRows, roles, half, hi)}${setChart('ch-set', setRows, half)}</div></div>`;
}
document.addEventListener('change', (e) => { if (e.target.id === 'chart-hi') { hiTeam = e.target.value; e.target.blur(); renderSummary(); } });
let resizeTimer = null;
addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (S && tab === 'summary') renderSummary(); }, 200); });

// ---------- auction story card (an image to share) ----------
UI.storyCard = async () => {
  try { await document.fonts.ready; } catch { /* fonts API missing */ }
  const W = 1080; const H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const sold = S.players.filter((p) => p.status === 'sold');
  const ranked = S.teams.map((t) => ({ t, r: rateTeam(t) })).filter((x) => squad(x.t).length).sort((a, b) => b.r.overall - a.r.overall);
  const champ = S.season ? team(S.season.champion) : ranked[0] ? ranked[0].t : null;
  const accent = champ ? champ.color : '#00e5ff';
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#04050d'); bg.addColorStop(1, '#0d1438');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,229,255,0.07)'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 54) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 54) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const glow = g.createRadialGradient(W * 0.82, 170, 10, W * 0.82, 170, 600); glow.addColorStop(0, rgba(accent, 0.45)); glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.fillStyle = '#00e5ff'; g.font = '800 26px Orbitron, sans-serif'; g.fillText('AUCTION STORY', 60, 92);
  g.fillStyle = '#ffffff'; fitText(g, S.title.toUpperCase(), '900 {s}px Orbitron, sans-serif', 58, W - 120); g.fillText(S.title.toUpperCase(), 60, 160);
  g.fillStyle = '#8fa0d0'; g.font = '600 26px "Exo 2", sans-serif';
  g.fillText(`${sold.length} players sold · ${money(sold.reduce((s, p) => s + p.price, 0))} spent · ${S.teams.length} teams · ${new Date().toLocaleDateString()}`, 60, 204);
  // the winner
  let y = 250;
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.strokeStyle = rgba(accent, 0.7); g.lineWidth = 2;
  g.beginPath(); g.roundRect ? g.roundRect(60, y, W - 120, 170, 22) : g.rect(60, y, W - 120, 170); g.fill(); g.stroke();
  if (champ) {
    const logo = await loadImg(champ.logo);
    let tx = 96;
    if (logo) { const s = 112; const k = Math.min(s / logo.width, s / logo.height); g.drawImage(logo, 92, y + 29, logo.width * k, logo.height * k); tx = 230; }
    g.fillStyle = '#ffbe1a'; g.font = '800 24px Orbitron, sans-serif'; g.fillText(S.season ? '🏆 SEASON CHAMPIONS' : '🏆 STRONGEST SQUAD', tx, y + 58);
    g.fillStyle = '#ffffff'; fitText(g, champ.name, '900 {s}px Orbitron, sans-serif', 48, W - tx - 100); g.fillText(champ.name, tx, y + 112);
    const r = rateTeam(champ);
    g.fillStyle = '#8fa0d0'; g.font = '600 24px "Exo 2", sans-serif'; g.fillText(`Rating ${r.overall} · batting ${r.batting} · bowling ${r.bowling}${S.season ? ` · beat ${team(S.season.runnerUp).name} in the final` : ''}`, tx, y + 148);
  }
  // two columns: top buys and steals / their XI
  const col = (x, yy, title, rows) => {
    g.fillStyle = '#00e5ff'; g.font = '800 22px Orbitron, sans-serif'; g.fillText(title, x, yy);
    rows.forEach(([a, b], i) => {
      const ry = yy + 46 + i * 40;
      g.fillStyle = '#ffffff'; fitText(g, a, '700 {s}px "Exo 2", sans-serif', 26, 300); g.fillText(a, x, ry);
      g.fillStyle = '#39ff88'; g.font = '800 20px Orbitron, sans-serif'; g.textAlign = 'right'; g.fillText(b, x + 440, ry); g.textAlign = 'left';
    });
  };
  y = 490;
  const top = sold.slice().sort((a, b) => b.price - a.price).slice(0, 6).map((p) => [`${p.name} · ${team(p.soldTo).code}`, money(p.price)]);
  const steals = sold.filter((p) => p.value > 0 && p.price < 0.8 * p.value).sort((a, b) => a.price / a.value - b.price / b.value).slice(0, 6).map((p) => [`${p.name} · ${team(p.soldTo).code}`, `${Math.round((p.price / p.value) * 100)}%`]);
  col(60, y, 'TOP BUYS', top);
  col(580, y, 'STEALS (% OF EXPECTED)', steals.length ? steals : [['No steals this time', '']]);
  y = 800;
  const war = sold.filter((p) => p.nb > 1).sort((a, b) => b.nb - a.nb)[0];
  if (war) {
    g.fillStyle = '#ff2bd6'; g.font = '800 22px Orbitron, sans-serif'; g.fillText('BIGGEST BIDDING WAR', 60, y);
    g.fillStyle = '#ffffff'; g.font = '700 28px "Exo 2", sans-serif'; g.fillText(`${war.name}: ${war.nb} bids, sold to ${team(war.soldTo).name} for ${money(war.price)}`, 60, y + 44);
    y += 100;
  }
  if (champ) {
    const xi = rateTeam(champ).xi;
    g.fillStyle = '#00e5ff'; g.font = '800 22px Orbitron, sans-serif'; g.fillText(`${champ.code} BEST XI`, 60, y);
    xi.forEach((p, i) => {
      g.fillStyle = '#ffffff'; g.font = '600 25px "Exo 2", sans-serif';
      g.fillText(`${i + 1}. ${p.name}${isOverseas(p) ? ' ✈' : ''}`, 60 + (i % 2) * 500, y + 46 + Math.floor(i / 2) * 38);
    });
  }
  g.fillStyle = '#00e5ff'; g.font = '900 24px Orbitron, sans-serif'; g.fillText('◈ AUCTION ARENA', 60, H - 50);
  g.fillStyle = '#8fa0d0'; g.font = '600 22px "Exo 2", sans-serif'; g.textAlign = 'right'; g.fillText(`room ${S.code}`, W - 60, H - 50); g.textAlign = 'left';
  c.toBlob(async (b) => {
    if (!b) return;
    const file = new File([b], `${S.code}-auction-story.png`, { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file], title: `${S.title}: auction story` });
    } catch { /* cancelled or not allowed: download instead */ }
    download(file.name, b);
  }, 'image/png');
};
