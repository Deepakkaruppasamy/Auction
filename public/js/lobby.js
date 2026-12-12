// lobby.js — room setup (auctioneer), joining teams with PINs, private links, retentions.
const SETUP = [
  ['Squad & purse', [
    ['title', 'Auction name', 'text'], ['purse', 'Purse per team (₹ Cr)', 'cr'], ['min', 'Min squad size', 'num'], ['max', 'Max squad size', 'num'],
    ['os', 'Max overseas players', 'num'], ['minBase', 'Lowest base price (₹ L)', 'num'], ['baseSlabs', 'Base price slabs (₹ L)', 'text'],
    ['increments', 'Bid steps (from L:step L)', 'text']]],
  ['Auction flow', [
    ['type', 'Default auction type', 'type'], ['timer', 'English bid timer (s)', 'num'], ['sealedTime', 'Sealed: time to bid (s)', 'num'],
    ['dutchMult', 'Dutch: start at × base', 'num'], ['dutchSteps', 'Dutch: number of drops', 'num'], ['dutchTick', 'Dutch: seconds per drop', 'num'],
    ['autoNext', 'Next player after (s, 0 = manual)', 'num'], ['shuffle', 'Shuffle players inside each set', 'bool'], ['autoBid', 'Allow auto-bid (English)', 'bool'],
    ['timeouts', 'Timeouts per team', 'num'], ['timeoutSecs', 'Timeout length (s)', 'num']]],
  ['RTM & retentions', [
    ['rtm', 'Enable RTM cards', 'bool'], ['rtmCards', 'RTM cards per team (max)', 'num'], ['rtmTime', 'RTM decision time (s)', 'num'],
    ['rtmRaise', 'Winner gets a final raise (IPL 2025)', 'bool'], ['linkRetainRtm', 'Each retention uses up an RTM card', 'bool'],
    ['maxRetain', 'Max retentions per team', 'num'], ['maxRetainCapped', 'Max capped retentions', 'num'], ['maxRetainUncapped', 'Max uncapped retentions', 'num'],
    ['retainSlabs', 'Capped retention prices, in order (₹ L)', 'text'], ['retainUncapped', 'Uncapped retention price (₹ L)', 'num']]],
  ['Role limits per team (0 = no limit)', ['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'].map((r) => [`role:${r}`, `${r}s min / max`, 'role'])],
];
const fid = (k) => `cfg-${k.replace(/[^a-z0-9]/gi, '_')}`;

function buildLobby() {
  const groups = SETUP.map(([name, fields]) => `<fieldset class="setup-group"><legend>${esc(name)}</legend>${fields.map(([k, label, type]) => {
    let input = `<input id="${fid(k)}" type="${type === 'text' ? 'text' : 'number'}" ${type === 'cr' ? 'step="0.5"' : ''}>`;
    if (type === 'bool') input = `<input id="${fid(k)}" type="checkbox">`;
    if (type === 'type') input = `<select id="${fid(k)}"></select>`;
    if (type === 'role') input = `<span class="pair"><input id="${fid(k)}_min" type="number" min="0"><input id="${fid(k)}_max" type="number" min="0"></span>`;
    return `<label>${esc(label)} ${input}</label>`;
  }).join('')}</fieldset>`).join('');
  $('lobby').innerHTML = `
    <div class="panel hud invite">
      <div><div class="label">Invite link · share with owners and viewers</div><div class="invite-link" id="invite-link"></div>
        <div class="muted small">Room code <span class="big-code" id="invite-code"></span></div></div>
      <div class="row no-print"><button data-a="copyInvite">Copy link</button><button data-a="openTV">📺 TV screen</button><button class="host-only" data-a="privateLinks">🔐 Private links</button></div>
    </div>
    <div id="lobby-host" class="host-only">
      <div class="panel"><h3>Rules</h3><div class="setup-grid">${groups}</div></div>
      <div class="grid2">
        <div class="panel"><h3>Teams <small class="muted">one per line: Name, Short code, Colour</small></h3><textarea id="cfg-teams" rows="10"></textarea></div>
        <div class="panel"><h3>Players <small class="muted">CSV with a header row</small></h3>
          <textarea id="cfg-players" rows="10"></textarea>
          <div class="row"><input type="file" id="csv-file" accept=".csv,text/csv"><button class="btn-sm" data-a="csvTemplate">CSV template</button></div>
          <div class="muted small">Columns: name, role, country, base (₹ L), set, prevTeam (team code, for RTM), capped (yes/no), photo (image URL or a path on this site such as /players/virat-kohli.jpg), credit (photographer and licence). Up to 12 other columns, such as Matches, Runs, HS, SR, Wkts or Econ, appear as stats on the player card. Players are auctioned in the order of the rows. The built-in list has every IPL player from 2008 to 2026.</div></div>
      </div>
      <div class="row"><button class="btn-primary" data-a="saveSetup">Save setup</button><span class="muted small">Saving resets purses, retentions and bids. Owners keep their team if its short code stays the same.</span></div>
      <div class="grid2">
        <div class="panel"><h3>📌 Retentions</h3>
          <div class="row"><select id="ret-team"></select><input id="ret-q" placeholder="Find a player…" style="flex:1 1 120px"><select id="ret-player"></select></div>
          <div class="row"><input id="ret-price" type="number" step="5" placeholder="Price ₹ L (auto)"><button data-a="retain">Retain</button></div>
          <div id="ret-info" class="muted small"></div><div id="ret-list" class="ret-list"></div></div>
        <div class="panel"><h3>🔒 Privacy</h3>
          <p class="muted small">Set a room password so only invited people can watch. Team owners join with their team PIN.</p>
          <div class="row"><input id="view-pass" type="text" placeholder="Room password (empty = public)" maxlength="40"><button data-a="setViewPass">Save</button></div>
          <div id="pass-state" class="small"></div></div>
      </div>
    </div>
    <div class="panel"><h3>Teams <small class="muted" id="lobby-hint"></small></h3><div id="lobby-teams" class="claim-grid"></div></div>
    <div class="row host-only lobby-actions"><button class="btn-primary btn-huge" data-a="startAuction" style="max-width:340px">▶ Start auction</button>
      <button data-a="restoreFile">Restore from backup file…</button><input type="file" id="json-file" accept=".json,application/json" hidden></div>
    <p class="center muted guest-only">Waiting for the auctioneer to start…</p>`;
  $('csv-file').onchange = async (e) => { const f = e.target.files[0]; if (f) { $('cfg-players').value = await f.text(); toast('CSV loaded. Click Save setup.', 'ok'); } };
  $('json-file').onchange = (e) => restoreFromFile(e.target);
  $('ret-team').onchange = () => { $('ret-price').value = ''; renderLobby(); };
  $('ret-player').onchange = () => { $('ret-price').value = ''; renderLobby(); };
  $('ret-q').oninput = () => renderLobby();
  $('lobby')._built = true;
}

function fillSetup() {
  const c = S.cfg;
  setOptions($(fid('type')), Object.entries(S.types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join(''));
  for (const [, fields] of SETUP) for (const [k, , type] of fields) {
    if (type === 'role') { const r = k.slice(5); $(`${fid(k)}_min`).value = c.roleMin[r] || 0; $(`${fid(k)}_max`).value = c.roleMax[r] || 0; continue; }
    const el = $(fid(k));
    if (k === 'title') el.value = S.title;
    else if (type === 'bool') el.checked = !!c[k];
    else if (type === 'cr') el.value = c[k] / 100;
    else el.value = c[k];
  }
  $('cfg-teams').value = S.teams.map((t) => `${t.name}, ${t.code}, ${t.color}`).join('\n');
  const statKeys = [...new Set(S.players.flatMap((p) => Object.keys(p.stats || {})))];
  $('cfg-players').value = toCSV([['name', 'role', 'country', 'base', 'set', 'prevTeam', 'capped', 'photo', 'credit', ...statKeys],
    ...S.players.filter((p) => p.status !== 'withdrawn').map((p) => [p.name, p.role, p.country, p.base, p.set, p.prevTeam, p.capped ? 'yes' : 'no', p.photo, p.credit || '', ...statKeys.map((k) => (p.stats || {})[k] || '')])]);
  $('lobby')._filled = S.code;
}

function renderLobby() {
  if (!$('lobby')._built) buildLobby();
  $('invite-link').textContent = inviteUrl();
  $('invite-code').textContent = S.code;
  const mt = myTeam();
  if (isHost()) {
    if ($('lobby')._filled !== S.code) fillSetup();
    setOptions($('ret-team'), S.teams.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join(''));
    const rq = $('ret-q').value.trim().toLowerCase(); const rt = team($('ret-team').value);
    // players who last played for the chosen team come first; a search narrows the list
    const pool = S.players.filter((p) => p.status === 'pending' && (!rq || p.name.toLowerCase().includes(rq)))
      .sort((a, b) => (rt ? (b.prevTeam === rt.code) - (a.prevTeam === rt.code) : 0) || a.id - b.id).slice(0, 300);
    setOptions($('ret-player'), pool.map((p) => `<option value="${p.id}">${esc(p.name)} · ${money(p.base)}${p.capped ? '' : ' · uncapped'}${p.prevTeam ? ` · ${esc(p.prevTeam)}` : ''}</option>`).join('') || '<option value="">No match</option>');
    const t = team($('ret-team').value); const p = S.players[+$('ret-player').value];
    if (t) {
      const kept = S.players.filter((x) => x.soldTo === t.id && x.via === 'retention');
      const slabs = S.cfg.retainSlabs.split(',').map(Number);
      const auto = p ? (p.capped ? slabs[kept.filter((x) => x.capped).length] || slabs[slabs.length - 1] : S.cfg.retainUncapped) : 0;
      if (!$('ret-price').value && document.activeElement !== $('ret-price')) $('ret-price').placeholder = auto ? `Price ₹ L (auto ${auto})` : 'Price ₹ L';
      patch($('ret-info'), `${esc(t.code)}: ${kept.length}/${S.cfg.maxRetain} retained · purse ${money(t.purse)}${S.cfg.rtm ? ` · RTM cards ${t.rtmLeft}` : ''}`);
    }
    const ret = S.players.filter((x) => x.status === 'retained');
    patch($('ret-list'), ret.map((x) => `<span class="tag">${tname(x.soldTo)} ${esc(x.name)} · ${money(x.price)} <a href="#" data-a="revert" data-pid="${x.id}" title="Undo">✕</a></span>`).join('') || '<span class="muted small">No retentions yet.</span>');
    patch($('pass-state'), S.private ? '<span class="good">🔒 Private: viewers need the password</span>' : '<span class="muted">🔓 Public: anyone with the link can watch</span>');
  }
  patch($('lobby-hint'), isHost() ? '· owners join from the invite link with a team PIN · you can also bid for any team' : mt ? `· you run ${esc(mt.name)}` : '· pick the team you will run');
  patch($('lobby-teams'), S.teams.map((t) => {
    let btns = '';
    if (isHost()) btns = `<div class="row"><button class="btn-sm" data-a="setPin" data-team="${t.id}">${t.hasPin ? 'Reset PIN' : 'Set PIN'}</button>${t.claimed ? `<button class="btn-sm" data-a="release" data-team="${t.id}">Release</button>` : ''}</div>`;
    else if (!mt) btns = `<button class="${t.hasPin ? '' : 'btn-primary'}" data-a="claim" data-team="${t.id}">${t.hasPin ? 'Join with PIN' : 'Claim team'}</button>`;
    const kept = S.players.filter((x) => x.soldTo === t.id).length;
    return `<div class="claim-card" style="--c:${esc(t.color)}">
      <b>${esc(t.name)} <span class="muted">${esc(t.code)}</span></b>
      <span class="small">${t.online ? `<span class="good">● ${t.online} online</span>` : '<span class="muted">○ offline</span>'} · ${t.owners.length ? esc(t.owners.join(', ')) : 'no owner yet'}${t.id === S.teamId ? ' <b class="good">(you)</b>' : ''}</span>
      <span class="small muted">${money(t.purse)} · ${kept} retained${t.hasPin ? ' · 🔑 PIN set' : ''}</span>${btns}</div>`;
  }).join(''));
}

function readSetup() {
  const cfg = { roleMin: {}, roleMax: {} };
  for (const [, fields] of SETUP) for (const [k, , type] of fields) {
    if (k === 'title') continue;
    if (type === 'role') { const r = k.slice(5); cfg.roleMin[r] = +$(`${fid(k)}_min`).value || 0; cfg.roleMax[r] = +$(`${fid(k)}_max`).value || 0; continue; }
    const el = $(fid(k));
    cfg[k] = type === 'bool' ? el.checked : type === 'cr' ? Math.round(+el.value * 100) : type === 'num' ? +el.value : el.value;
  }
  return cfg;
}

UI.saveSetup = async () => {
  const r = await act('setup', { cfg: readSetup(), title: $(fid('title')).value, teams: $('cfg-teams').value, players: $('cfg-players').value });
  if (r.ok) { $('lobby')._filled = null; toast('Setup saved', 'ok'); }
};
UI.csvTemplate = () => download('players-template.csv', 'name,role,country,base,set,prevTeam,capped,photo,credit,Matches,Runs,HS,SR,Wkts,Econ\nExample Batter,Batter,India,200,Marquee,MUM,yes,,,120,3500,101*,138.2,,\nExample Bowler,Bowler,Australia,150,Bowlers,,yes,,,80,150,22,95.0,96,7.85\n', 'text/csv');
UI.retain = () => act('retain', { pid: +$('ret-player').value, teamId: $('ret-team').value, price: +$('ret-price').value || undefined }).then((r) => r.ok && ($('ret-price').value = ''));
UI.setViewPass = () => act('setViewPass', { pass: $('view-pass').value }).then((r) => r.ok && ($('view-pass').value = '', toast('Saved', 'ok')));
UI.startAuction = () => act('start').then((r) => r.ok && sfx('start'));
UI.restoreFile = () => $('json-file').click();
UI.copyInvite = () => navigator.clipboard?.writeText(inviteUrl()).then(() => toast('Invite link copied', 'ok'));
UI.openTV = () => window.open(`/?room=${S.code}&tv=1`, '_blank');
UI.release = (d) => confirm(`Remove the owners and PIN from ${team(d.team).name}?`) && act('release', { teamId: d.team });

UI.claim = (d, _el, presetPin) => {
  const t = team(d.team);
  openModal(`Join ${t.name}`, `
    <p class="muted small">${t.hasPin ? 'This team has a PIN. Ask its owner or the auctioneer for it to join as a co-owner.' : 'You are the first owner. Choose a 4–8 digit PIN and share it only with your co-owners.'}</p>
    <label>Your name <input id="cl-name" maxlength="30" value="${esc(localStorage.getItem('arena-name') || '')}"></label>
    <label>Team PIN <input id="cl-pin" inputmode="numeric" pattern="[0-9]*" maxlength="8" value="${esc(presetPin || '')}" autocomplete="off"></label>
    <div class="row"><button class="btn-primary" id="cl-go">${t.hasPin ? 'Join team' : 'Claim team'}</button></div>`, (b) => {
    const go = async () => {
      const owner = b.querySelector('#cl-name').value.trim(); const pin = b.querySelector('#cl-pin').value.trim();
      localStorage.setItem('arena-name', owner);
      const r = await act('claim', { teamId: t.id, owner, pin });
      if (r.token) { setAuth(S.code, { teamId: r.teamId, token: r.token }); closeModal(); toast(`You are now running ${t.name}`, 'ok'); }
    };
    b.querySelector('#cl-go').onclick = go;
    b.addEventListener('keydown', (e) => e.key === 'Enter' && go());
  });
};

UI.setPin = async (d) => {
  const t = team(d.team);
  const v = await ask(`PIN for ${t.name}`, [{ id: 'pin', label: '4–8 digit PIN', value: String(Math.floor(1000 + Math.random() * 9000)) }], 'Save PIN');
  if (!v) return;
  const r = await act('setPin', { teamId: t.id, pin: v.pin });
  if (r.ok) showTeamLink(t, v.pin);
};
function showTeamLink(t, pin) {
  const link = `${location.origin}/?room=${S.code}&team=${t.id}&pin=${encodeURIComponent(pin)}`;
  openModal(`${t.name}: private link`, `<p class="muted small">Send this link only to ${esc(t.name)}'s owners. It signs them straight into the team. Anyone who was signed in before must use the new PIN.</p>
    <div class="invite-link">${esc(link)}</div><p>PIN: <b class="num">${esc(pin)}</b></p>
    <div class="row"><button class="btn-primary" id="pl-copy">Copy link</button></div>`, (b) => {
    b.querySelector('#pl-copy').onclick = () => navigator.clipboard?.writeText(link).then(() => toast('Copied', 'ok'));
  });
}
UI.privateLinks = () => {
  const hostLink = `${location.origin}/?room=${S.code}&host=${S.hostKey}`;
  openModal('Private links', `
    <div class="label">Auctioneer link: keep it secret</div>
    <p class="muted small">Open this on another device to control the auction, for example if your laptop dies. Anyone with this link can run the room.</p>
    <div class="invite-link">${esc(hostLink)}</div>
    <div class="row"><button class="btn-primary" id="pl-host">Copy auctioneer link</button></div>
    <div class="label" style="margin-top:14px">Team links</div>
    <p class="muted small">Set a PIN for a team to get a link that signs its owners straight in.</p>
    <div class="row">${S.teams.map((t) => `<button class="btn-sm" data-a="setPin" data-team="${t.id}">${tdot(t)}${esc(t.code)}</button>`).join('')}</div>`, (b) => {
    b.querySelector('#pl-host').onclick = () => navigator.clipboard?.writeText(hostLink).then(() => toast('Auctioneer link copied. Keep it private!', 'ok'));
  });
};

async function restoreFromFile(input) {
  const f = input.files[0];
  input.value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const r = await act('restore', { data });
    if (r.ok) { $('lobby')._filled = null; toast('Backup restored and paused. Team owners need to join again.', 'ok'); }
  } catch { toast('That file is not a valid backup.'); }
}
