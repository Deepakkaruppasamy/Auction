// Cricket Auction — browser client. The server is the source of truth;
// this file renders its state and sends actions. Money is in lakhs.

const socket = io();
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`);
const isOverseas = (p) => p.country.trim().toLowerCase() !== 'india';

let S = null;            // latest state from server
let recvAt = 0;          // when S arrived (for local countdown)
let code = null;
let tab = 'auction';
let setupFilled = false;
let soundOn = localStorage.getItem('auction-sound') === '1';
let lastTrailLen = 0, lastResultKey = '', lastPrice = null;

// ------------------------------------------------------------ utilities
const authKey = (c) => 'auction-auth-' + c;
const getAuth = (c) => { try { return JSON.parse(localStorage.getItem(authKey(c))) || {}; } catch { return {}; } };
const setAuth = (c, a) => localStorage.setItem(authKey(c), JSON.stringify({ ...getAuth(c), ...a }));
const team = (id) => S.teams.find((t) => t.id === id);
const squad = (t) => S.players.filter((p) => p.soldTo === t.id);
const isHost = () => S && S.role === 'host';
const myTeam = () => S && S.teamId ? team(S.teamId) : null;

function toast(msg, ok) {
  const el = $('toast');
  el.textContent = msg; el.className = 'toast' + (ok ? ' ok' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), 3000);
}
function act(type, data = {}) {
  return new Promise((resolve) => {
    socket.emit('act', { type, ...data }, (res) => {
      if (res && res.error) toast(res.error);
      resolve(res || {});
    });
  });
}
function beep(freq, dur, type = 'sine', vol = 0.15) {
  if (!soundOn) return;
  try {
    beep.ctx = beep.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = beep.ctx.createOscillator(); const g = beep.ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    o.connect(g); g.connect(beep.ctx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.001, beep.ctx.currentTime + dur); o.stop(beep.ctx.currentTime + dur);
  } catch { /* audio not available */ }
}
function setOptions(sel, html) {
  if (document.activeElement === sel || sel.dataset.html === html) return;
  const v = sel.value; sel.innerHTML = html; sel.dataset.html = html;
  if ([...sel.options].some((o) => o.value === v)) sel.value = v;
}
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

// ------------------------------------------------------------ connection
function enterRoom(c) {
  code = c.toUpperCase();
  const a = getAuth(code);
  socket.emit('join', { code, hostKey: a.hostKey, teamId: a.teamId, token: a.token, name: localStorage.getItem('auction-name') || '' }, (res) => {
    if (res.error) { toast(res.error); history.replaceState(null, '', '/'); showHome(); return; }
    if (a.teamId && res.role !== 'team' && res.role !== 'host') setAuth(code, { teamId: null, token: null });
    history.replaceState(null, '', '/?room=' + code);
  });
}
socket.on('connect', () => { $('chip-conn').className = 'chip on'; if (code) enterRoom(code); });
socket.on('disconnect', () => { $('chip-conn').className = 'chip off'; });
socket.on('state', (st) => { S = st; recvAt = Date.now(); render(); });

function showHome() {
  S = null; code = null;
  $('home').classList.remove('hidden'); $('room').classList.add('hidden');
  $('tabs').classList.add('hidden'); $('room-chips').classList.add('hidden');
}

// ------------------------------------------------------------ rendering
function render() {
  if (!S) return;
  $('home').classList.add('hidden'); $('room').classList.remove('hidden');
  $('tabs').classList.remove('hidden'); $('room-chips').classList.remove('hidden');
  $('room-title').textContent = S.title;
  document.title = S.title + ' — Cricket Auction';
  $('chip-code').textContent = S.code;
  const mt = myTeam();
  $('chip-role').innerHTML = isHost() ? '🎙️ Auctioneer' : mt ? `<span style="color:${esc(mt.color)}">●</span> ${esc(mt.code)}` : `👀 Viewer · ${S.viewers} online`;
  document.querySelectorAll('.host-only').forEach((el) => el.classList.toggle('hidden', !isHost()));

  $('lobby').classList.toggle('hidden', S.phase !== 'lobby');
  $('live').classList.toggle('hidden', S.phase !== 'live');
  $('done').classList.toggle('hidden', S.phase !== 'done');

  if (S.phase === 'lobby') renderLobby();
  if (S.phase === 'live') renderLive();
  renderChat();
  if (tab === 'teams') renderTeams();
  if (tab === 'players') renderPlayers();
  if (tab === 'summary') renderSummary();
  sounds();
}

function renderLobby() {
  const link = `${location.origin}/?room=${S.code}`;
  $('invite-link').textContent = link;
  $('lobby-host').classList.toggle('hidden', !isHost());
  $('lobby-start').classList.toggle('hidden', !isHost());
  $('lobby-wait').classList.toggle('hidden', isHost());
  const typeOpts = Object.entries(S.types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  if (isHost()) {
    setOptions($('cfg-type'), typeOpts);
    if (!setupFilled) fillSetup();
    const pend = S.players.filter((p) => p.status === 'pending');
    setOptions($('ret-player'), pend.map((p) => `<option value="${p.id}">${esc(p.name)} (${money(p.base)}${p.prevTeam ? ', ' + esc(p.prevTeam) : ''})</option>`).join(''));
    setOptions($('ret-team'), S.teams.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join(''));
    const ret = S.players.filter((p) => p.status === 'retained');
    $('ret-list').innerHTML = ret.length
      ? ret.map((p) => `<span class="tag">${esc(p.name)} → ${esc(team(p.soldTo).code)} ${money(p.price)} <a href="#" data-revert="${p.id}">✕</a></span>`).join(' ')
      : 'No retentions yet.';
  }
  const mt = myTeam();
  $('lobby-hint').textContent = isHost() ? 'owners claim teams from the invite link; you can bid for any team' : mt ? `You are running ${mt.name}` : 'pick the team you will run';
  $('lobby-teams').innerHTML = S.teams.map((t) => {
    let btn = '';
    if (isHost() && t.claimed) btn = `<button class="ghost" data-release="${t.id}">Release</button>`;
    else if (!isHost() && !mt && !t.claimed) btn = `<button class="primary" data-claim="${t.id}">Claim team</button>`;
    return `<div class="claim" style="--c:${esc(t.color)}">
      <b>${esc(t.name)} <span class="muted">${esc(t.code)}</span></b>
      <span class="small muted"><span class="dot ${t.online ? 'on' : ''}"></span>${t.claimed ? esc(t.owner || 'Claimed') : 'Open'}${t.id === S.teamId ? ' (you)' : ''}</span>
      <span class="small">${money(t.purse)} · ${squad(t).length} retained</span>${btn}</div>`;
  }).join('');
}
function fillSetup() {
  const c = S.cfg;
  $('cfg-title').value = S.title; $('cfg-type').value = c.type;
  $('cfg-purse').value = c.purse / 100;
  for (const k of ['min', 'max', 'os', 'minBase', 'autoNext', 'timer', 'sealedTime', 'dutchMult', 'dutchSteps', 'dutchTick', 'rtmCards', 'rtmTime']) $('cfg-' + k).value = c[k];
  $('cfg-rtm').checked = c.rtm; $('cfg-shuffle').checked = c.shuffle;
  $('cfg-teams').value = S.teams.map((t) => `${t.name}, ${t.code}, ${t.color}`).join('\n');
  $('cfg-players').value = 'name,role,country,base,set,prevTeam\n' + S.players.map((p) => [p.name, p.role, p.country, p.base, p.set, p.prevTeam].join(',')).join('\n');
  setupFilled = true;
}

function lotTimeLeft() {
  const l = S.lot;
  if (!l || l.left == null) return null;
  return l.paused ? l.left : Math.max(0, l.left - (Date.now() - recvAt));
}
function renderLive() {
  const l = S.lot;
  const host = isHost(); const mt = myTeam();
  $('host-controls').classList.toggle('hidden', !host);
  $('lot-history').innerHTML = ''; $('lot-extra').innerHTML = '';
  if (!l) {
    $('lot-card').innerHTML = '<div class="name">Waiting…</div>';
    $('my-controls').classList.add('hidden');
  } else {
    const p = S.players[l.pid];
    const prev = p.prevTeam && S.teams.find((t) => t.code === p.prevTeam);
    let stamp = '';
    if (l.stage === 'result') {
      const r = l.result;
      stamp = r.sold
        ? `<div class="stamp sold">SOLD! ${money(r.price)}</div><div class="leader"><span style="color:${esc(team(r.team).color)}">●</span> ${esc(team(r.team).name)}${r.via === 'rtm' ? ' (RTM)' : ''}</div>`
        : '<div class="stamp unsold">UNSOLD</div>';
    }
    $('lot-card').innerHTML = `
      <div class="set">${esc(p.set)} · ${Math.max(0, S.queue.length - (l.stage === 'result' ? 0 : 1))} more in queue</div>
      <div class="name">${esc(p.name)}</div>
      <div class="tags">
        <span class="tag">${esc(p.role)}</span>
        <span class="tag ${isOverseas(p) ? 'os' : ''}">${esc(p.country)}${isOverseas(p) ? ' ✈ Overseas' : ''}</span>
        <span class="tag">Base ${money(p.base)}</span>
        ${prev && S.cfg.rtm ? `<span class="tag rtm">RTM: ${esc(prev.code)} (${prev.rtmLeft} left)</span>` : ''}
      </div>${stamp}`;
    $('lot-type').textContent = S.types[l.type];

    // price panel
    let label = '', price = '', leader = '';
    const top = l.trail[l.trail.length - 1];
    if (l.stage === 'rtm') {
      label = 'Right to Match'; price = money(l.rtm.price);
      leader = `${esc(team(l.rtm.team).name)} deciding… (winner: ${esc(team(l.rtm.winner).code)})`;
    } else if (l.stage === 'result') {
      label = l.result.sold ? 'Final price' : 'No buyer'; price = l.result.sold ? money(l.result.price) : '—';
    } else if (l.type === 'english') {
      label = top ? 'Current bid' : 'Base price'; price = money(top ? top.amount : p.base);
      leader = top ? `<span style="color:${esc(team(top.team).color)}">●</span> ${esc(team(top.team).name)}` : '<span class="muted">No bids yet</span>';
    } else if (l.type === 'dutch') {
      label = 'Current price (falling)'; price = money(l.price);
      leader = l.price > l.floor ? `<span class="muted">next: ${money(Math.max(l.floor, l.price - l.step))} · floor ${money(l.floor)}</span>` : '<span class="muted">Floor reached — last chance!</span>';
    } else {
      label = 'Sealed bids — amounts hidden'; price = `${l.submitted.length} / ${S.teams.length}`;
      leader = '<span class="muted">bids submitted</span>';
      $('lot-extra').innerHTML = '<div class="sub-chips">' + S.teams.map((t) => {
        const cls = l.submitted.includes(t.id) ? 'yes' : l.passes.includes(t.id) || (l.block && l.block[t.id]) ? 'no' : '';
        return `<span class="${cls}">${esc(t.code)}</span>`;
      }).join('') + '</div>';
    }
    $('lot-label').textContent = l.paused ? '⏸ PAUSED' : label;
    if (price !== lastPrice) { $('lot-price').classList.remove('flash'); void $('lot-price').offsetWidth; $('lot-price').classList.add('flash'); lastPrice = price; }
    $('lot-price').textContent = price;
    $('lot-leader').innerHTML = leader;

    // history
    const hist = [];
    if (l.type === 'english') l.trail.slice().reverse().forEach((b) => hist.push(`<li><span style="color:${esc(team(b.team).color)}">●</span> ${esc(team(b.team).code)} — ${money(b.amount)}</li>`));
    const reveal = l.result && l.result.reveal;
    if (reveal) reveal.forEach((b, i) => hist.push(`<li>${i === 0 ? '🏆' : '🔓'} ${esc(team(b.team).code)} bid ${money(b.amount)}</li>`));
    if (l.type === 'dutch') hist.push(`<li class="muted">Started at ${money(l.start)}, drops ${money(l.step)} every ${S.cfg.dutchTick}s to ${money(l.floor)}</li>`);
    if (l.type === 'sealed2' && l.stage !== 'result') hist.push('<li class="muted">Highest bid wins but pays the second-highest bid.</li>');
    $('lot-history').innerHTML = hist.join('') || '<li class="muted">No bids yet</li>';

    renderMyControls(l, p, mt);
    if (host) renderHostControls(l, p);
  }
  if (host && !l) renderHostControls(null, null);

  const upcoming = S.queue.filter((id) => !l || l.stage === 'result' || id !== l.pid).slice(0, 8);
  $('queue-preview').innerHTML = upcoming.map((id) => {
    const p = S.players[id];
    return `<li>${esc(p.name)} <span class="muted small">${esc(p.role)} · ${money(p.base)}</span>${isHost() ? ` <a href="#" data-picknext="${id}" class="small">next</a>` : ''}</li>`;
  }).join('') || '<li class="muted">Queue empty</li>';
  $('log').innerHTML = S.log.slice(0, 40).map((e) => `<li>${esc(e.text)}</li>`).join('');
  $('purse-strip').innerHTML = S.teams.map((t) => `<div style="--c:${esc(t.color)}"><b>${esc(t.code)}</b>${money(t.purse)} · ${squad(t).length}/${S.cfg.max}${S.cfg.rtm ? ` · RTM ${t.rtmLeft}` : ''}</div>`).join('');
  tickTimer();
}

function renderMyControls(l, p, mt) {
  const box = $('my-controls');
  ['ctl-english', 'ctl-dutch', 'ctl-sealed', 'ctl-rtm'].forEach((id) => $(id).classList.add('hidden'));
  if (!mt) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  const sq = squad(mt);
  $('my-status').innerHTML = `<span style="color:${esc(mt.color)}">●</span> <b>${esc(mt.name)}</b> · purse ${money(mt.purse)} · ${sq.length}/${S.cfg.max} players · ✈ ${sq.filter(isOverseas).length}/${S.cfg.os}${S.cfg.rtm ? ` · RTM ${mt.rtmLeft}` : ''}`;
  const why = l.block && l.block[mt.id];
  if (l.stage === 'rtm') {
    if (l.rtm.team === mt.id) {
      $('ctl-rtm').classList.remove('hidden');
      $('rtm-text').textContent = `Match ${team(l.rtm.winner).name}'s winning price of ${money(l.rtm.price)} and keep ${p.name}?`;
    }
  } else if (l.stage === 'bidding' && !l.paused) {
    if (l.type === 'english') {
      $('ctl-english').classList.remove('hidden');
      const top = l.trail[l.trail.length - 1];
      const leading = top && top.team === mt.id;
      $('btn-bid').textContent = leading ? 'You are the highest bidder' : why ? why : `BID ${money(l.next)}`;
      $('btn-bid').disabled = !!(leading || why);
      $('btn-jump').disabled = !!(leading || why);
    } else if (l.type === 'dutch') {
      $('ctl-dutch').classList.remove('hidden');
      $('btn-buy').textContent = why ? why : `BUY at ${money(l.price)}`;
      $('btn-buy').disabled = !!why;
    } else {
      $('ctl-sealed').classList.remove('hidden');
      const amt = $('sealed-amt');
      if (document.activeElement !== amt && !amt.value) amt.placeholder = `Secret bid, min ${p.base} L`;
      $('btn-sealed').disabled = !!why; $('btn-pass').disabled = l.passes.includes(mt.id);
      if (why) $('my-status').innerHTML += ` · <b>${esc(why)}</b>`;
      else if (l.myBid) $('my-status').innerHTML += ` · your bid: <b>${money(l.myBid)}</b> (you can change it)`;
      else if (l.passes.includes(mt.id)) $('my-status').innerHTML += ' · you passed';
    }
  }
}

function renderHostControls(l, p) {
  setOptions($('h-type'), Object.entries(S.types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join(''));
  if (document.activeElement !== $('h-type')) $('h-type').value = S.cfg.type;
  const bidding = l && l.stage === 'bidding';
  $('h-pause').textContent = l && l.paused ? '▶ Resume' : '⏸ Pause';
  $('h-pause').disabled = !l;
  $('h-close').disabled = !l || l.stage === 'result';
  $('h-unsold').disabled = !bidding;
  $('h-undo').disabled = !(bidding && l.type === 'english' && l.trail.length);
  $('h-skip').disabled = !bidding;
  $('h-restart').disabled = !bidding;
  $('h-next').disabled = !!(l && l.stage !== 'result');
  const grid = $('host-bid-grid');
  if (!l || l.paused || l.stage === 'result') { grid.innerHTML = ''; $('host-hint').classList.add('hidden'); return; }
  $('host-hint').classList.remove('hidden');
  if (l.stage === 'rtm') {
    const t = team(l.rtm.team);
    grid.innerHTML = `<button class="bid-btn" style="--c:${esc(t.color)}" data-host="rtmUse" data-team="${t.id}"><b>${esc(t.code)}: Use RTM</b><span>${money(l.rtm.price)}</span></button>
      <button class="bid-btn" style="--c:${esc(t.color)}" data-host="rtmDecline" data-team="${t.id}"><b>${esc(t.code)}: Decline</b><span>goes to ${esc(team(l.rtm.winner).code)}</span></button>`;
    return;
  }
  const top = l.trail[l.trail.length - 1];
  const actName = l.type === 'english' ? 'bid' : l.type === 'dutch' ? 'buy' : 'sealed';
  grid.innerHTML = S.teams.map((t) => {
    const why = l.block[t.id] || (top && top.team === t.id ? 'Leading' : '');
    const sub = l.type.startsWith('sealed') ? (l.submitted.includes(t.id) ? 'submitted ✓' : l.passes.includes(t.id) ? 'passed' : 'click to enter bid') : `${money(t.purse)} left`;
    return `<button class="bid-btn ${top && top.team === t.id ? 'leading' : ''}" style="--c:${esc(t.color)}" data-host="${actName}" data-team="${t.id}" ${why ? 'disabled' : ''}>
      <b>${esc(t.code)}</b><span>${why ? esc(why) : sub}</span></button>`;
  }).join('');
}

function tickTimer() {
  if (!S || S.phase !== 'live' || !S.lot) return;
  const l = S.lot; const left = lotTimeLeft();
  const bar = $('timer-bar'); const txt = $('timer-text');
  if (left == null) { bar.style.width = '0%'; txt.textContent = l.stage === 'result' ? 'Auctioneer will bring the next player' : ''; return; }
  const pct = l.total ? Math.min(100, (left / l.total) * 100) : 0;
  bar.style.width = pct + '%';
  bar.style.background = pct > 50 ? 'var(--good)' : pct > 20 ? 'var(--accent)' : 'var(--bad)';
  const s = Math.ceil(left / 1000);
  let t = `${s}s`;
  if (l.stage === 'bidding' && l.type === 'english') t = l.trail.length && s <= 3 ? ['', 'Going… gone?', 'Going twice…', 'Going once…'][s] : `${s}s left`;
  if (l.stage === 'bidding' && l.type === 'dutch') t = l.price > l.floor ? `price drops in ${s}s` : `unsold in ${s}s`;
  if (l.stage === 'bidding' && l.type.startsWith('sealed')) t = `${s}s to submit`;
  if (l.stage === 'rtm') t = `${s}s to decide`;
  if (l.stage === 'result') t = `next player in ${s}s`;
  txt.textContent = l.paused ? 'Paused' : t;
}
setInterval(tickTimer, 200);

function sounds() {
  const l = S.lot;
  if (!l) return;
  if (l.trail.length > lastTrailLen) beep(880, 0.12, 'square', 0.08);
  lastTrailLen = l.trail.length;
  const key = l.result ? `${l.pid}-${l.result.sold}` : '';
  if (key && key !== lastResultKey) { if (l.result.sold) { beep(220, 0.5, 'triangle', 0.3); setTimeout(() => beep(330, 0.6, 'triangle', 0.3), 150); } else beep(140, 0.5, 'sawtooth', 0.12); }
  lastResultKey = key;
}

function renderChat() {
  const el = $('chat-log');
  const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10;
  el.innerHTML = S.chat.map((m) => `<li><b style="color:${esc(m.color || 'var(--accent)')}">${esc(m.who)}</b>: ${esc(m.text)}</li>`).join('') || '<li class="muted">No messages</li>';
  if (atBottom) el.scrollTop = el.scrollHeight;
}

function renderTeams() {
  $('teams-grid').innerHTML = S.teams.map((t) => {
    const sq = squad(t).sort((a, b) => b.price - a.price);
    const spent = sq.reduce((s, p) => s + p.price, 0);
    const roles = ['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'].map((r) => `${r === 'Wicketkeeper' ? 'WK' : r === 'All-rounder' ? 'AR' : r.slice(0, 3)} ${sq.filter((p) => p.role === r).length}`).join(' · ');
    const need = Math.max(0, S.cfg.min - sq.length);
    return `<div class="card team-card" style="--c:${esc(t.color)}">
      <h3>${esc(t.name)} <small class="muted">${esc(t.code)}</small> <span class="dot ${t.online ? 'on' : ''}" title="${t.online ? 'online' : 'offline'}"></span></h3>
      <div class="stats"><span>Purse <b style="color:var(--text)">${money(t.purse)}</b></span><span>Spent ${money(spent)}</span></div>
      <div class="stats"><span>${sq.length}/${S.cfg.max} players${need ? ` (needs ${need} more)` : ''}</span><span>✈ ${sq.filter(isOverseas).length}/${S.cfg.os}${S.cfg.rtm ? ` · RTM ${t.rtmLeft}` : ''}</span></div>
      <div class="muted small" style="margin-bottom:6px">${roles}${t.owner ? ' · Owner: ' + esc(t.owner) : ''}</div>
      <table>${sq.map((p) => `<tr><td>${esc(p.name)} ${isOverseas(p) ? '✈' : ''}${p.via === 'rtm' ? ' <span class="tag rtm">RTM</span>' : p.via === 'retention' ? ' <span class="tag">Retained</span>' : ''}<br><small class="muted">${esc(p.role)}</small></td><td>${money(p.price)}</td></tr>`).join('') || '<tr><td class="muted">No players yet</td></tr>'}</table>
      ${isHost() ? `<div class="row"><button class="ghost small" data-adjust="${t.id}">Adjust purse…</button></div>` : ''}
    </div>`;
  }).join('');
}

function renderPlayers() {
  const q = $('pf-search').value.trim().toLowerCase(); const st = $('pf-status').value; const rl = $('pf-role').value;
  const list = S.players.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!st || p.status === st) && (!rl || p.role === rl));
  $('pf-count').textContent = `${list.length} of ${S.players.length}`;
  const onBlock = S.lot && S.lot.stage !== 'result' ? S.lot.pid : null;
  $('players-table').innerHTML = `<tr><th>Player</th><th>Role</th><th>Country</th><th>Set</th><th>Base</th><th>Prev</th><th>Status</th><th>Team</th><th>Price</th>${isHost() ? '<th></th>' : ''}</tr>` +
    list.map((p) => {
      let actions = '';
      if (isHost()) {
        if (p.id === onBlock) actions = '<span class="muted small">on the block</span>';
        else if (p.status === 'pending' && S.queue.includes(p.id)) actions = `<a href="#" data-picknext="${p.id}">auction next</a>`;
        else if (p.status === 'sold' || p.status === 'retained') actions = `<a href="#" data-revert="${p.id}">revert</a>`;
      }
      const t = p.soldTo && team(p.soldTo);
      return `<tr><td>${esc(p.name)}</td><td>${esc(p.role)}</td><td>${esc(p.country)}${isOverseas(p) ? ' ✈' : ''}</td><td>${esc(p.set)}</td><td>${money(p.base)}</td><td>${esc(p.prevTeam)}</td>
        <td><span class="status ${p.status}">${p.status}${p.via === 'rtm' ? ' (RTM)' : ''}</span></td><td>${t ? `<span style="color:${esc(t.color)}">●</span> ${esc(t.code)}` : ''}</td><td>${p.price ? money(p.price) : ''}</td>${isHost() ? `<td>${actions}</td>` : ''}</tr>`;
    }).join('');
}

function renderSummary() {
  const sold = S.players.filter((p) => p.status === 'sold' || p.status === 'retained');
  const auctioned = S.players.filter((p) => p.status === 'sold');
  const total = auctioned.reduce((s, p) => s + p.price, 0);
  $('stats-row').innerHTML = [
    ['Players sold', auctioned.length], ['Retained', S.players.filter((p) => p.status === 'retained').length],
    ['Unsold', S.players.filter((p) => p.status === 'unsold').length], ['Still to go', S.queue.length],
    ['Total spent at auction', money(total)], ['RTM used', auctioned.filter((p) => p.via === 'rtm').length],
  ].map(([k, v]) => `<div class="stat"><b>${v}</b><span class="muted small">${k}</span></div>`).join('');
  $('top-buys').innerHTML = auctioned.slice().sort((a, b) => b.price - a.price).slice(0, 10)
    .map((p) => `<li>${esc(p.name)} — <b>${money(p.price)}</b> <span class="muted">(${esc(team(p.soldTo).code)}${p.via === 'rtm' ? ', RTM' : ''})</span></li>`).join('') || '<li class="muted">No sales yet</li>';
  const startPurse = S.cfg.purse;
  $('spend').innerHTML = S.teams.map((t) => {
    const spent = startPurse - t.purse;
    return `<div class="small">${esc(t.name)} — ${money(spent)} spent · ${squad(t).length} players · ${money(t.purse)} left</div><div class="bar" style="--c:${esc(t.color)};width:${Math.max(0, (spent / startPurse) * 100)}%"></div>`;
  }).join('');
  $('by-role').innerHTML = ['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'].map((r) => {
    const best = sold.filter((p) => p.role === r).sort((a, b) => b.price - a.price)[0];
    return `<div class="row"><b style="width:110px">${r}</b>${best ? `${esc(best.name)} — ${money(best.price)} (${esc(team(best.soldTo).code)})` : '<span class="muted">—</span>'}</div>`;
  }).join('');
  $('by-type').innerHTML = Object.entries(S.types).map(([k, v]) => {
    const ps = auctioned.filter((p) => p.type === k);
    return `<div class="row"><b style="flex:1">${esc(v)}</b>${ps.length} sold · ${money(ps.reduce((s, p) => s + p.price, 0))}</div>`;
  }).join('');
  const unsold = S.players.filter((p) => p.status === 'unsold');
  $('unsold').innerHTML = unsold.length ? unsold.map((p) => `<span class="tag">${esc(p.name)} · ${money(p.base)}</span>`).join(' ') : '<p class="muted">None</p>';
  $('btn-requeue').disabled = !unsold.length;
  $('btn-end').disabled = S.phase !== 'live';
}

// ------------------------------------------------------------ events
document.querySelectorAll('nav [data-tab]').forEach((b) => b.addEventListener('click', () => {
  tab = b.dataset.tab;
  document.querySelectorAll('nav [data-tab]').forEach((x) => x.classList.toggle('active', x === b));
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.id === 'tab-' + tab));
  render();
}));
$('btn-sound').textContent = soundOn ? '🔊' : '🔇';
$('btn-sound').onclick = () => { soundOn = !soundOn; localStorage.setItem('auction-sound', soundOn ? '1' : '0'); $('btn-sound').textContent = soundOn ? '🔊' : '🔇'; beep(660, 0.1); };

$('form-create').onsubmit = (e) => {
  e.preventDefault();
  socket.emit('create', { title: $('create-title').value }, (res) => {
    setAuth(res.code, { hostKey: res.hostKey });
    setupFilled = false; enterRoom(res.code);
  });
};
$('form-join').onsubmit = (e) => {
  e.preventDefault();
  const c = $('join-code').value.trim();
  if (!c) return toast('Enter a room code.');
  localStorage.setItem('auction-name', $('join-name').value.trim());
  enterRoom(c);
};
const copyLink = () => navigator.clipboard?.writeText(`${location.origin}/?room=${S.code}`).then(() => toast('Invite link copied', true));
$('btn-copy').onclick = copyLink; $('chip-code').onclick = copyLink;

$('btn-setup').onclick = async () => {
  const cfg = { type: $('cfg-type').value, purse: Math.round(+$('cfg-purse').value * 100), rtm: $('cfg-rtm').checked, shuffle: $('cfg-shuffle').checked };
  for (const k of ['min', 'max', 'os', 'minBase', 'autoNext', 'timer', 'sealedTime', 'dutchMult', 'dutchSteps', 'dutchTick', 'rtmCards', 'rtmTime']) cfg[k] = +$('cfg-' + k).value;
  const res = await act('setup', { cfg, title: $('cfg-title').value, teams: $('cfg-teams').value, players: $('cfg-players').value });
  if (res.ok) { setupFilled = false; render(); toast('Setup saved', true); }
};
$('csv-file').onchange = async (e) => { const f = e.target.files[0]; if (f) { $('cfg-players').value = await f.text(); toast('CSV loaded — click Save setup', true); } };
$('btn-retain').onclick = () => act('retain', { pid: +$('ret-player').value, teamId: $('ret-team').value, price: +$('ret-price').value || undefined });
$('btn-start').onclick = () => act('start');
$('btn-restore').onclick = () => $('json-file').click();
$('json-file').onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try { const data = JSON.parse(await f.text()); const r = await act('restore', { data }); if (r.ok) { setupFilled = false; toast('Backup restored (paused)', true); } } catch { toast('That file is not valid JSON.'); }
  e.target.value = '';
};

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-claim],[data-release],[data-revert],[data-picknext],[data-host],[data-adjust]');
  if (!el) return;
  e.preventDefault();
  const d = el.dataset;
  if (d.claim) {
    const owner = prompt('Your name (shown to everyone):', localStorage.getItem('auction-name') || '');
    if (owner === null) return;
    localStorage.setItem('auction-name', owner);
    const r = await act('claim', { teamId: d.claim, owner });
    if (r.token) { setAuth(S.code, { teamId: r.teamId, token: r.token }); toast('You are now running this team', true); }
  } else if (d.release) { if (confirm('Remove the owner from this team?')) act('release', { teamId: d.release }); }
  else if (d.revert) { if (confirm('Return this player to the pool and refund the team?')) act('revert', { pid: +d.revert }); }
  else if (d.picknext) act('pickNext', { pid: +d.picknext }).then((r) => r.ok && toast('Will be auctioned next', true));
  else if (d.adjust) {
    const v = prompt('Change purse by how many lakhs? (negative to deduct, e.g. -50)');
    if (v && !isNaN(+v)) act('adjust', { teamId: d.adjust, delta: +v });
  } else if (d.host) {
    if (d.host === 'sealed') {
      const p = S.players[S.lot.pid];
      const v = prompt(`Secret bid for ${team(d.team).name} in lakhs (min ${p.base}). Leave empty to pass.`);
      if (v === null) return;
      if (v.trim() === '') act('pass', { teamId: d.team }); else act('sealed', { teamId: d.team, amount: +v });
    } else act(d.host, { teamId: d.team });
  }
});

$('btn-bid').onclick = () => act('bid');
$('btn-jump').onclick = () => { const v = +$('jump-amt').value; if (!v) return toast('Enter a jump amount in lakhs.'); act('bid', { amount: v }).then((r) => r.ok && ($('jump-amt').value = '')); };
$('btn-buy').onclick = () => act('buy');
$('btn-sealed').onclick = () => { const v = +$('sealed-amt').value; if (!v) return toast('Enter your bid in lakhs.'); act('sealed', { amount: v }).then((r) => r.ok && toast('Bid submitted — it stays secret until the reveal', true)); };
$('btn-pass').onclick = () => act('pass');
$('btn-rtm-use').onclick = () => act('rtmUse');
$('btn-rtm-decline').onclick = () => act('rtmDecline');

$('h-pause').onclick = () => act(S.lot && S.lot.paused ? 'resume' : 'pause');
$('h-close').onclick = () => act('close');
$('h-unsold').onclick = () => act('unsold');
$('h-undo').onclick = () => act('undo');
$('h-skip').onclick = () => act('skip');
$('h-next').onclick = () => act('next');
$('h-type').onchange = () => act('setType', { auctionType: $('h-type').value });
$('h-restart').onclick = () => act('restart');
$('btn-requeue').onclick = () => act('requeue', { factor: +$('requeue-factor').value });
$('btn-end').onclick = () => confirm('End the auction now? Players still in the queue stay unauctioned.') && act('end');
$('btn-backup').onclick = async () => { const r = await act('backup'); if (r.data) download(`auction-${S.code}-backup.json`, JSON.stringify(r.data, null, 2), 'application/json'); };
$('btn-csv').onclick = () => {
  const rows = [['Player', 'Role', 'Country', 'Set', 'Base (L)', 'Status', 'Team', 'Price (L)', 'Via', 'Auction type']];
  S.players.forEach((p) => rows.push([p.name, p.role, p.country, p.set, p.base, p.status, p.soldTo ? team(p.soldTo).name : '', p.price || '', p.via || '', p.type ? S.types[p.type] : '']));
  download(`auction-${S.code}-results.csv`, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
};
['pf-search', 'pf-status', 'pf-role'].forEach((id) => $(id).addEventListener('input', () => S && renderPlayers()));
$('form-chat').onsubmit = (e) => {
  e.preventDefault();
  const text = $('chat-text').value.trim(); if (!text) return;
  act('chat', { text, name: localStorage.getItem('auction-name') || '' }); $('chat-text').value = '';
};

// ------------------------------------------------------------ boot
const params = new URLSearchParams(location.search);
if (params.get('room')) {
  const c = params.get('room').toUpperCase();
  if (params.get('host')) setAuth(c, { hostKey: params.get('host') });
  code = c;
  if (socket.connected) enterRoom(c);
} else showHome();
