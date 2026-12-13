// main.js — joining rooms, rendering, tabs, click handling and boot.
let pendingPin = null; // from a private team link: { team, pin }

function enterRoom(c, viewPass) {
  code = String(c).toUpperCase().trim();
  const a = getAuth(code);
  socket.emit('join', { code, hostKey: a.hostKey, teamId: a.teamId, token: a.token, viewPass: viewPass || a.viewPass, name: localStorage.getItem('arena-name') || '', uid: myUid }, (res) => {
    if (!res || res.error) {
      if (res && res.notFound) {
        // The room is gone, most likely because the server restarted. Anyone who was in it (or is remembered in it)
        // waits on a screen that rejoins by itself once the auctioneer recovers the auction.
        const c2 = code;
        if (waitingFor === c2 || (S && S.code === c2) || TV || a.hostKey || a.token) return waitForRoom(c2);
        code = null; showHome();
        if (!offerRecovery(c2)) toast('Room not found. Check the code.');
        return;
      }
      if (res && res.needPass) return askPassword(code, res.error);
      return toast((res && res.error) || 'Could not join the room.');
    }
    if (viewPass) setAuth(code, { viewPass });
    if (a.teamId && res.role === 'viewer') setAuth(code, { teamId: null, token: null });
    history.replaceState(null, '', `/?room=${code}${TV ? '&tv=1' : ''}`);
    if (pendingPin && res.role !== 'host') {
      const { team: tid, pin } = pendingPin; pendingPin = null;
      if (res.teamId !== tid) setTimeout(() => S && UI.claim({ team: tid }, null, pin), 300);
    }
  });
}
async function askPassword(c, msg) {
  const v = await ask('Private room', [{ id: 'pass', label: msg || 'Room password', type: 'password' }], 'Enter');
  if (v && v.pass) enterRoom(c, v.pass); else { code = null; showHome(); }
}
function showHome() {
  S = null;
  if (waitingFor) stopWaiting();
  loadPracticeTeams();
  history.replaceState(null, '', '/');
  document.body.classList.remove('is-host', 'is-team');
  $('home').classList.remove('hidden'); $('room').classList.add('hidden');
  $('tabs').classList.add('hidden'); $('room-chips').classList.add('hidden');
  $('room-title').textContent = 'AUCTION ARENA';
  renderRecover();
}

socket.on('connect', () => { $('chip-conn').className = 'chip chip-conn on'; if (code) enterRoom(code); });
socket.on('disconnect', () => { $('chip-conn').className = 'chip chip-conn off'; });
socket.on('catalog', (c) => { CAT = c; });
// Full player objects = catalog details + live fields ([id, status, soldTo, price, via, type, value, sale, nb]) for
// players that are not plain pending. value = expected price when they came up, sale = sale number, nb = bids on them.
function withPlayers(st) {
  const ps = (CAT ? CAT.players : []).map((p) => ({ ...p, status: 'pending', soldTo: null, price: 0, via: null, type: null, value: 0, sale: 0, nb: 0 }));
  for (const [id, status, soldTo, price, via, type, value, sale, nb] of st.pdyn || []) if (ps[id]) Object.assign(ps[id], { status, soldTo, price, via, type, value: value || 0, sale: sale || 0, nb: nb || 0 });
  st.players = ps;
  delete st.pdyn;
  return st;
}
socket.on('state', (st) => {
  if (!code || st.code !== code) return; // a late update from a room this tab has left
  P = S; S = withPlayers(st); recvAt = Date.now(); render();
});

function render() {
  if (!S) return;
  if (waitingFor) { stopWaiting(); toast('Back in the auction', 'ok'); }
  document.body.classList.toggle('is-host', isHost());
  document.body.classList.toggle('is-team', !!myTeam());
  $('home').classList.add('hidden'); $('room').classList.remove('hidden');
  $('tabs').classList.remove('hidden'); $('room-chips').classList.remove('hidden');
  $('room-title').textContent = S.title; document.title = `${S.title} · Auction Arena`;
  $('chip-code').textContent = S.code;
  const mt = myTeam();
  patch($('chip-role'), isHost() ? `🎙️ Auctioneer${mt ? ` · ${tdot(mt)}${esc(mt.code)}` : ''}` : mt ? `${tdot(mt)}${esc(mt.code)}` : `👀 Viewer · ${S.viewers} online`);
  $('lobby').classList.toggle('hidden', S.phase !== 'lobby');
  $('live').classList.toggle('hidden', S.phase !== 'live');
  $('done').classList.toggle('hidden', S.phase !== 'done');
  if (S.phase === 'lobby') renderLobby();
  if (S.phase === 'live') { renderLive(); liveEvents(P); }
  if (S.phase === 'done') renderDone();
  renderChat();
  renderTabNote();
  renderRoomNote();
  renderPredBoard();
  ({ teams: renderTeams, players: renderPlayers, summary: renderSummary, trades: renderTrades }[tab] || (() => {}))();
  document.querySelector('#tabs [data-tab=summary]').classList.toggle('badge', !!S.nominations);
  document.querySelector('#tabs [data-tab=trades]').classList.toggle('badge', S.trades.some((t) => t.status === 'pending' && mt && t.to === mt.id));
  if (P && P.code === S.code && P.phase === 'live' && S.phase === 'done') { sfx('start'); speak('The auction is complete', true); }
  autoBackup();
}

function renderDone() {
  const sold = S.players.filter((p) => p.status === 'sold');
  const top = sold.slice().sort((a, b) => b.price - a.price)[0];
  const ranked = S.teams.filter((t) => squad(t).length).map((t) => ({ t, r: rateTeam(t) })).sort((a, b) => b.r.overall - a.r.overall);
  const podium = ranked.length ? `<div class="podium">${ranked.slice(0, 3).map(({ t, r }, i) => `<div class="podium-step p${i + 1}" style="--c:${esc(t.color)}"><span class="medal">${['🏆', '🥈', '🥉'][i]}</span><b>${esc(t.name)}</b><span class="num big">${r.overall}</span><span class="muted small">bat ${r.batting} · bowl ${r.bowling}</span></div>`).join('')}</div>
    <p class="muted small">Strongest squads by rating: best XI from player stats. <a href="#" data-a="goTab" data-tab="summary">Full table</a></p>` : '';
  const se = S.season; const champ = se && team(se.champion);
  const seasonLine = champ ? `<p class="champion-line">${tdot(champ)}🏆 <b>${esc(champ.name)}</b> won the simulated season <a href="#" data-a="goTab" data-tab="summary">table, playoffs and awards</a></p>` : '';
  patch($('done'), `<div class="panel hud done-hero"><h2>🏁 Auction complete</h2>
    <p class="muted">${sold.length} players sold${top ? ` · top buy: <b>${esc(top.name)}</b> for ${money(top.price)} to ${tname(top.soldTo)}` : ''}</p>${podium}${seasonLine}
    ${S.nominations ? `<p>📝 Accelerated round: nominations are open (${S.nominations.teamsDone} of ${S.teams.length} teams ready).</p>` : ''}
    <div class="row center"><button class="btn-primary" data-a="goTab" data-tab="teams">See squads</button><button data-a="goTab" data-tab="summary">${S.nominations ? '📝 Nominate players' : 'Summary & exports'}</button><button data-a="goTab" data-tab="trades">Trades</button>
    ${isHost() && S.queue.length ? '<button class="btn-primary" data-a="hNext">Continue auction ▶</button>' : ''}${!isHost() && !myTeam() && !TV ? '<button data-a="pickTeam">Join a team</button>' : ''}</div>
    <div class="row center no-print">${ranked.length ? '<button data-a="storyCard">📸 Story card</button>' : ''}${isHost() && !se && seasonTeams().length > 1 ? '<button data-a="simSeason">🏟️ Simulate a season</button>' : ''}${isHost() && !S.nextRoom ? `<button data-a="nextSeason">➡️ Season ${S.seasonNo + 1} (mini auction)</button>` : ''}</div></div>
    <div class="purse-strip">${S.teams.map((t) => `<div class="purse-card" style="--c:${esc(t.color)}"><b>${tlogo(t, 'purse-logo')}${esc(t.code)}</b><span class="amt">${money(t.purse)}</span><br>${squad(t).length} players</div>`).join('')}</div>`);
}

function renderChat() {
  const el = $('chat-log'); const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 12;
  const mode = chatMode;
  patch(el, chatList());
  if (atBottom || mode !== el._mode) el.scrollTop = el.scrollHeight;
  el._mode = mode;
}

function switchTab(name) {
  tab = name;
  $$('#tabs [data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  $$('.tab').forEach((t) => t.classList.toggle('active', t.id === `tab-${name}`));
  render();
}
$$('#tabs [data-tab]').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
UI.goTab = (d) => switchTab(d.tab);

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const fn = UI[el.dataset.a];
  if (!fn) return;
  e.preventDefault();
  fn(el.dataset, el);
});
$('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
$('chip-code').onclick = () => UI.copyInvite();

$('form-create').onsubmit = (e) => {
  e.preventDefault();
  socket.emit('create', { title: $('create-title').value }, (res) => {
    if (!res || res.error) return toast((res && res.error) || 'Could not create the room.');
    setAuth(res.code, { hostKey: res.hostKey });
    enterRoom(res.code);
  });
};
$('form-join').onsubmit = (e) => {
  e.preventDefault();
  const c = $('join-code').value.trim();
  if (!c) return toast('Enter a room code.');
  localStorage.setItem('arena-name', $('join-name').value.trim());
  openRoom(c);
};
$('join-name').value = localStorage.getItem('arena-name') || '';
$('form-chat').onsubmit = (e) => {
  e.preventDefault();
  const text = $('chat-text').value.trim();
  if (!text) return;
  act(chatMode === 'team' ? 'huddle' : 'chat', { text, name: localStorage.getItem('arena-name') || '' }).then((r) => r.ok && ($('chat-text').value = ''));
};

// ---------- other tabs of this browser ----------
// Tabs share the device's remembered identity. When the auctioneer (or a team) is already open in another tab,
// a new tab joins as a separate person instead, so one computer can run the auction and test a team owner.
const tabBus = 'BroadcastChannel' in window ? new BroadcastChannel('arena-tabs') : null;
let tabNote = null; // { role, teamId } of the other tab this one stepped aside for
if (tabBus) {
  tabBus.addEventListener('message', (e) => {
    const m = e.data || {};
    if (m.q === 'who' && S && S.code === m.code && (S.role === 'host' || S.teamId)) tabBus.postMessage({ a: 'here', nonce: m.nonce, role: S.role, teamId: S.teamId });
  });
}
// Every other tab of this browser that is in room c as the auctioneer or a team ([{ role, teamId }]).
function otherTabs(c) {
  if (!tabBus) return Promise.resolve([]);
  return new Promise((resolve) => {
    const nonce = Math.random().toString(36).slice(2); const seen = [];
    const on = (e) => { const m = e.data || {}; if (m.a === 'here' && m.nonce === nonce) seen.push({ role: m.role, teamId: m.teamId }); };
    tabBus.addEventListener('message', on);
    tabBus.postMessage({ q: 'who', code: c, nonce });
    setTimeout(() => { tabBus.removeEventListener('message', on); resolve(seen); }, 300);
  });
}
// Decide who this tab is before it joins.
async function prepareTab(c, teamLink) {
  if (params.get('host')) return setAuth(c, { hostKey: params.get('host') }); // the auctioneer's private link
  const saved = savedAuth(c);
  if (teamLink) {
    pendingPin = teamLink;
    // A private team link opens as that team, even in a browser that is also the auctioneer.
    setTabAuth(c, saved.teamId === teamLink.team && saved.token ? { teamId: saved.teamId, token: saved.token, viewPass: saved.viewPass } : { viewPass: saved.viewPass });
    return;
  }
  if (tabAuth(c) || TV || !(saved.hostKey || saved.token)) return; // a reload, the TV screen, or nobody remembered
  // The remembered person joins as the auctioneer if it has the host key, otherwise as its team.
  const me = saved.hostKey ? { role: 'host' } : { role: 'team', teamId: saved.teamId };
  const busy = (await otherTabs(c)).some((o) => (me.role === 'host' ? o.role === 'host' : o.teamId === me.teamId));
  if (busy) { tabNote = me; setTabAuth(c, { viewPass: saved.viewPass }); } // already open elsewhere: be someone new here
}
// Entering a room by its code or from the recent list goes through the same check as opening its link.
function openRoom(c) { c = String(c).toUpperCase().trim(); prepareTab(c, null).then(() => enterRoom(c)); }
UI.useSaved = () => {
  const saved = savedAuth(code);
  setTabAuth(code, saved.hostKey ? { hostKey: saved.hostKey, viewPass: saved.viewPass } : { teamId: saved.teamId, token: saved.token, viewPass: saved.viewPass });
  tabNote = null; enterRoom(code);
};
UI.hideTabNote = () => { tabNote = null; $('tab-note').classList.add('hidden'); };
function renderTabNote() {
  const box = $('tab-note');
  if (!tabNote || isHost() || myTeam()) { box.classList.add('hidden'); return; }
  const t = team(tabNote.teamId);
  const who = tabNote.role === 'host' ? 'The auctioneer view of this room' : t ? `${esc(t.name)}` : 'Your team';
  box.classList.remove('hidden');
  patch(box, `<span>🗂️ ${who} is open in another tab of this browser, so this tab joined as a separate person. Pick a team to try it as an owner.</span>
    <span class="row"><button class="btn-sm" data-a="useSaved">${tabNote.role === 'host' ? 'Use the auctioneer view here' : `Use ${t ? esc(t.code) : 'my team'} here`}</button><button class="btn-sm btn-ghost" data-a="hideTabNote" title="Hide">✕</button></span>`);
}

// ---------- boot ----------
const roomParam = params.get('room');
if (roomParam) {
  const c = roomParam.toUpperCase();
  const teamLink = params.get('team') && params.get('pin') ? { team: params.get('team'), pin: params.get('pin') } : null;
  history.replaceState(null, '', `/?room=${c}${TV ? '&tv=1' : ''}`); // keep secrets out of the address bar
  prepareTab(c, teamLink).then(() => { code = c; if (socket.connected) enterRoom(c); });
} else showHome();
