// tabs.js — Teams, Players and Summary tabs, plus the wishlist and player editor.
let smFactor = '1';

function squadCheck(t) {
  const sq = squad(t); const c = S.cfg; const out = [];
  if (sq.length < c.min) out.push(`needs ${c.min - sq.length} more player${c.min - sq.length > 1 ? 's' : ''}`);
  for (const r of S.roles) {
    const n = sq.filter((p) => p.role === r).length;
    if (c.roleMin[r] && n < c.roleMin[r]) out.push(`needs ${c.roleMin[r] - n} more ${r.toLowerCase()}`);
  }
  return out;
}

// ---------------------------------------------------------------- Teams
function renderTeams() {
  patch($('tab-teams'), `<div class="row no-print"><button data-a="printSquads">🖨 Print / save as PDF</button><span class="muted small">Squad cards download as images you can share on WhatsApp.</span></div>
  <div class="teams-grid">${S.teams.map((t) => {
    const sq = squad(t).sort((a, b) => b.price - a.price);
    const counts = S.roles.map((r) => [r, sq.filter((p) => p.role === r).length]);
    const issues = squadCheck(t);
    const r = rateTeam(t);
    const canRelease = S.phase === 'lobby' && (isHost() || (myTeam() && myTeam().id === t.id));
    return `<div class="panel team-card" style="--c:${esc(t.color)}">
      <div class="team-head"><h2>${t.logo ? tlogo(t, 'head-logo') : tdot(t)}${esc(t.name)} <span class="muted small">${esc(t.code)}</span>${botTag(t)}</h2><span class="small ${t.online ? 'good' : 'muted'}">${t.bot ? 'computer' : t.online ? `● ${t.online} online` : '○ offline'}</span></div>
      ${sq.length ? `<div class="rating-chip" title="Squad rating from player stats: best XI batting and bowling, plus bench strength"><b>${r.overall}</b><span>rating</span><i>Bat ${r.batting} · Bowl ${r.bowling} · Bench ${r.depth}${r.notes.length ? ` · ⚠ ${esc(r.notes.join(', '))}` : ''}</i><button class="btn-sm" data-a="bestXI" data-team="${t.id}">Best XI</button></div>` : ''}
      ${t.owners.length ? `<div class="muted small">Owners: ${esc(t.owners.join(', '))}</div>` : ''}
      <div class="team-stats"><div><b>${money(t.purse)}</b><span>Purse</span></div><div><b>${money(t.maxBid)}</b><span>Max bid</span></div><div><b>${sq.length}/${S.cfg.max}</b><span>Squad</span></div>
        <div><b>${sq.filter(isOverseas).length}/${S.cfg.os}</b><span>Overseas</span></div><div><b>${S.cfg.rtm ? t.rtmLeft : '—'}</b><span>RTM</span></div><div><b>${S.cfg.timeouts ? t.timeoutsLeft : '—'}</b><span>Timeouts</span></div></div>
      <div class="role-bar">${counts.map(([r, n]) => `<i style="width:${(n / (sq.length || 1)) * 100}%;background:${ROLE_COLOR[r]}" title="${r}: ${n}"></i>`).join('')}</div>
      <div class="muted small">${counts.map(([r, n]) => `${ROLE_SHORT[r]} ${n}`).join(' · ')}</div>
      ${issues.length ? `<div class="small warn">⚠ ${esc(issues.join(', '))}</div>` : '<div class="small good">✓ Squad requirements met</div>'}
      <table class="data squad-table">${sq.map((p) => `<tr><td><div class="p-cell">${avatar(p, 'sm')}<div>${esc(p.name)} ${isOverseas(p) ? '✈' : ''}<br><span class="muted small">${esc(p.role)}${p.via && p.via !== 'auction' ? ` · ${esc(p.via)}` : ''}</span></div></div></td><td>${money(p.price)}${canRelease && p.status === 'retained' ? ` <button class="btn-sm btn-ghost no-print" data-a="releasePlayer" data-pid="${p.id}" data-team="${t.id}" title="Release: the money goes back to the purse and the player joins the auction">✕</button>` : ''}</td></tr>`).join('') || '<tr><td class="muted">No players yet</td></tr>'}</table>
      <div class="row no-print"><button class="btn-sm" data-a="squadCard" data-team="${t.id}">🖼 Squad card</button>${S.phase === 'lobby' ? logoBtn(t) : ''}${isHost() ? `<button class="btn-sm" data-a="adjust" data-team="${t.id}">💰 Adjust purse</button>` : ''}${!isHost() && !myTeam() ? claimBtn(t, 'btn-sm') : ''}${myTeam() && myTeam().id === t.id ? '<button class="btn-sm btn-ghost" data-a="leaveTeam">Leave team</button>' : ''}</div>
    </div>`;
  }).join('')}</div>`);
}

// ---------------------------------------------------------------- Players
const PAGE = 100;
let plLimit = PAGE;
const SORTS = {
  order: ['Auction order', (a, b) => a.id - b.id],
  base: ['Base price', (a, b) => b.base - a.base || a.id - b.id],
  price: ['Price paid', (a, b) => b.price - a.price || a.id - b.id],
  name: ['Name', (a, b) => a.name.localeCompare(b.name)],
  rank: ['All-time rank', (a, b) => (a.rank || 1e9) - (b.rank || 1e9) || a.id - b.id],
  form: ['Form 2024–26', (a, b) => (a.formRank || 1e9) - (b.formRank || 1e9) || a.id - b.id],
  rating: ['Rating', (a, b) => pts(b).q - pts(a).q || a.id - b.id],
};
const KINDS = { capped: (p) => p.capped, uncapped: (p) => !p.capped, overseas: isOverseas, indian: (p) => !isOverseas(p) };
function buildPlayers() {
  $('tab-players').innerHTML = `<div class="row filters no-print">
    <input id="pf-q" placeholder="Search name or country…">
    <select id="pf-status"><option value="">All statuses</option>${['pending', 'sold', 'retained', 'unsold', 'withdrawn'].map((s) => `<option>${s}</option>`).join('')}</select>
    <select id="pf-role"><option value="">All roles</option>${['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'].map((r) => `<option>${r}</option>`).join('')}</select>
    <select id="pf-kind"><option value="">Capped & uncapped</option><option value="capped">Capped</option><option value="uncapped">Uncapped</option><option value="overseas">Overseas ✈</option><option value="indian">Indian</option></select>
    <select id="pf-set"></select><select id="pf-team"></select>
    <select id="pf-sort">${Object.entries(SORTS).map(([k, [label]]) => `<option value="${k}">Sort: ${label}</option>`).join('')}</select>
    <label class="small team-only" style="margin:0"><input type="checkbox" id="pf-wish"> ★ wishlist</label>
    <span id="pf-count" class="muted small"></span><button class="host-only btn-primary" data-a="addPlayer">＋ Add player</button></div>
    <div class="panel table-wrap"><table class="data" id="players-table"></table></div>`;
  ['pf-q', 'pf-status', 'pf-role', 'pf-kind', 'pf-set', 'pf-team', 'pf-sort', 'pf-wish'].forEach((id) => $(id).addEventListener('input', () => { plLimit = PAGE; renderPlayers(); }));
  $('tab-players')._built = true;
}
function renderPlayers() {
  if (!$('tab-players')._built) buildPlayers();
  setOptions($('pf-set'), `<option value="">All sets</option>${[...new Set(S.players.map((p) => p.set))].map((s) => `<option>${esc(s)}</option>`).join('')}`);
  setOptions($('pf-team'), `<option value="">All teams</option>${S.teams.map((t) => `<option value="${t.id}">${esc(t.code)}</option>`).join('')}`);
  const q = $('pf-q').value.trim().toLowerCase(); const st = $('pf-status').value; const rl = $('pf-role').value; const kind = KINDS[$('pf-kind').value];
  const set = $('pf-set').value; const tm = $('pf-team').value; const wo = $('pf-wish').checked;
  const list = S.players.filter((p) => (!q || p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q)) && (!st || p.status === st) && (!rl || p.role === rl)
    && (!kind || kind(p)) && (!set || p.set === set) && (!tm || p.soldTo === tm) && (!wo || (S.wishlist && S.wishlist[p.id])))
    .sort((SORTS[$('pf-sort').value] || SORTS.order)[1]);
  $('pf-count').textContent = `${list.length} of ${S.players.length}`;
  const onBlock = S.lot && S.lot.stage !== 'result' ? S.lot.pid : null;
  const inQueue = new Set(S.queue);
  patch($('players-table'), '<tr><th>Player</th><th>Role</th><th>Country</th><th>Set</th><th>Base</th><th title="Rating from stats, out of 100">Rtg</th><th>Prev</th><th>Status</th><th>Team</th><th>Price</th><th></th></tr>' + list.slice(0, plLimit).map((p) => {
    const acts = [`<a href="#" data-a="playerInfo" data-pid="${p.id}">info</a>`];
    if (S.wishlist && ['pending', 'unsold'].includes(p.status)) acts.push(`<a href="#" data-a="wishEdit" data-pid="${p.id}" title="Wishlist">${S.wishlist[p.id] ? '★' : '☆'}</a>`);
    if (isHost()) {
      if (p.id === onBlock) acts.push('<span class="muted">on the block</span>');
      else if (p.status === 'pending' && inQueue.has(p.id)) acts.push(`<a href="#" data-a="pickNext" data-pid="${p.id}">next</a>`);
      if (['sold', 'retained'].includes(p.status) && p.id !== onBlock) acts.push(`<a href="#" data-a="revert" data-pid="${p.id}">return</a>`);
      acts.push(`<a href="#" data-a="editPlayer" data-pid="${p.id}">edit</a>`);
    }
    const r = pts(p);
    return `<tr><td><div class="p-cell">${avatar(p, 'sm')}<span>${esc(p.name)}${p.rank ? ` <span class="muted small">#${p.rank}</span>` : ''}</span></div></td><td>${ROLE_SHORT[p.role]}</td><td>${esc(p.country)}${isOverseas(p) ? ' ✈' : ''}</td><td>${esc(p.set)}</td><td class="num">${money(p.base)}</td><td class="num" title="Bat ${r.bat} · Bowl ${r.bowl}">${r.q}</td><td>${esc(p.prevTeam)}</td>
      <td><span class="status ${p.status}">${p.status}${p.via === 'rtm' ? ' · RTM' : p.via === 'trade' ? ' · trade' : ''}</span></td><td>${p.soldTo ? tname(p.soldTo) : ''}</td><td class="num">${p.price ? money(p.price) : ''}</td><td class="small">${acts.join(' · ')}</td></tr>`;
  }).join('') + (list.length > plLimit ? `<tr><td colspan="11" class="center no-print"><button class="btn-sm" data-a="morePlayers">Show ${Math.min(PAGE, list.length - plLimit)} more</button> <span class="muted small">showing ${plLimit} of ${list.length} · filters narrow it down</span></td></tr>` : ''));
}
UI.morePlayers = () => { plLimit += PAGE; renderPlayers(); };

UI.playerInfo = async (d) => {
  const p = S.players[+d.pid];
  const r = await act('history', { pid: p.id });
  const rows = (r.bids || []).slice().reverse().map((b) => `<tr><td class="muted small">${clock(b.at)}</td><td>${b.team ? tname(b.team) : '—'}</td><td>${esc(b.kind)}</td><td class="num">${b.amount ? money(b.amount) : ''}</td></tr>`).join('');
  const stats = statBoxes(p);
  openModal(p.name, `<div class="pc-main" style="margin-bottom:12px">${avatar(p, 'xl')}<div class="pc-info"><div class="tags">${playerTags(p)}${rankTags(p)}</div>${stats ? `<div class="stats-grid">${stats}</div>` : ''}${formLine(p)}${ratingBars(p)}
    <p>${esc(p.set)} · <span class="status ${p.status}">${p.status}</span>${p.soldTo ? ` · ${tname(p.soldTo)} ${money(p.price)}` : ''}</p>${photoCredit(p)}</div></div>
    <h3>Bid history</h3><div class="table-wrap" style="max-height:300px"><table class="data"><tr><th>Time</th><th>Team</th><th>Event</th><th>Amount</th></tr>${rows || '<tr><td colspan="4" class="muted">No bids yet</td></tr>'}</table></div>`);
};

function playerForm(p) {
  const slabs = S.cfg.baseSlabs.split(',').map(Number);
  return `<label>Name <input id="ep-name" value="${esc(p.name || '')}" maxlength="60"></label>
    <label>Role <select id="ep-role">${['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'].map((r) => `<option ${r === p.role ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
    <label>Country <input id="ep-country" value="${esc(p.country || 'India')}" maxlength="30"></label>
    <label>Base price (₹ L) <span class="row" style="margin:0"><select id="ep-slab"><option value="">slab…</option>${slabs.map((s) => `<option value="${s}">${money(s)}</option>`).join('')}</select><input id="ep-base" type="number" step="5" value="${p.base || S.cfg.minBase}"></span></label>
    <label>Set <input id="ep-set" value="${esc(p.set || 'Late entries')}" maxlength="40"></label>
    <label>Previous team code (for RTM) <input id="ep-prev" value="${esc(p.prevTeam || '')}" maxlength="5"></label>
    <label>Capped player <input id="ep-capped" type="checkbox" ${p.capped !== false ? 'checked' : ''}></label>
    <label>Photo URL <input id="ep-photo" value="${esc(p.photo || '')}" placeholder="https://…"></label>
    <label>Or upload a photo <span class="row" style="margin:0"><input id="ep-file" type="file" accept="image/jpeg,image/png,image/webp"><span id="ep-preview" class="ep-preview"></span></span></label>
    <label>Photo credit <input id="ep-credit" value="${esc(p.credit || '')}" maxlength="160" placeholder="Photographer, licence"></label>
    <label>Recent form <input id="ep-form" value="${esc(p.form || '')}" maxlength="120" placeholder="e.g. 2026: 14 matches · 520 runs at SR 160"></label>
    <label style="align-items:flex-start">Stats <textarea id="ep-stats" rows="4" placeholder="Matches: 120&#10;Runs: 3500">${esc(Object.entries(p.stats || {}).map(([k, v]) => `${k}: ${v}`).join('\n'))}</textarea></label>`;
}
function readPlayerForm(b) {
  const v = (id) => b.querySelector(`#${id}`);
  const f = { name: v('ep-name').value, role: v('ep-role').value, country: v('ep-country').value, base: +v('ep-base').value, set: v('ep-set').value, prevTeam: v('ep-prev').value, capped: v('ep-capped').checked, photo: v('ep-photo').value, credit: v('ep-credit').value, form: v('ep-form').value, stats: v('ep-stats').value };
  if (b._photoData) f.photoData = b._photoData;
  return f;
}
// Shrink an uploaded photo in the browser (a 320 px JPEG of about 20-35 KB) before it is sent to the server.
function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, 320 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let q = 0.85; let data = c.toDataURL('image/jpeg', q);
      while (data.length > 46000 && q > 0.35) { q -= 0.1; data = c.toDataURL('image/jpeg', q); }
      if (data.length > 46000) reject(new Error('That photo is too detailed. Try a smaller one.')); else resolve(data);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a photo this browser can read.')); };
    img.src = url;
  });
}
function wireSlab(b) {
  b.querySelector('#ep-slab').onchange = (e) => { if (e.target.value) b.querySelector('#ep-base').value = e.target.value; };
  b.querySelector('#ep-file').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      b._photoData = await resizePhoto(f);
      b.querySelector('#ep-preview').innerHTML = `<img src="${b._photoData}" alt="">`;
      if (!b.querySelector('#ep-credit').value) b.querySelector('#ep-credit').value = 'Uploaded by the auctioneer';
    } catch (err) { b._photoData = null; e.target.value = ''; toast(err.message); }
  };
}
UI.editPlayer = (d) => {
  const p = S.players[+d.pid];
  openModal(`Edit ${p.name}`, `${playerForm(p)}<div class="row"><button class="btn-primary" id="ep-save">Save</button>${['pending', 'unsold'].includes(p.status) ? '<button class="btn-danger" id="ep-del">Withdraw player</button>' : ''}</div>`, (b) => {
    wireSlab(b);
    b.querySelector('#ep-save').onclick = () => act('editPlayer', { pid: p.id, fields: readPlayerForm(b) }).then((r) => { if (r.ok) { closeModal(); toast('Saved', 'ok'); } });
    const del = b.querySelector('#ep-del');
    if (del) del.onclick = () => confirm(`Withdraw ${p.name} from the auction?`) && act('removePlayer', { pid: p.id }).then((r) => r.ok && closeModal());
  });
};
UI.addPlayer = () => openModal('Add a player', `${playerForm({})}<div class="row"><button class="btn-primary" id="ep-save">Add player</button></div>`, (b) => {
  wireSlab(b);
  b.querySelector('#ep-save').onclick = () => act('addPlayer', { fields: readPlayerForm(b) }).then((r) => { if (r.ok) { closeModal(); toast('Player added', 'ok'); } });
});
UI.revert = (d) => { const p = S.players[+d.pid]; if (confirm(`Return ${p.name} to the pool and refund ${money(p.price)}?`)) act('revert', { pid: p.id }); };
UI.adjust = async (d) => {
  const t = team(d.team);
  const v = await ask(`Adjust ${t.name}'s purse`, [{ id: 'delta', label: 'Change in ₹ L (negative to deduct)', type: 'number', step: 5 }], 'Apply');
  if (v && v.delta) act('adjust', { teamId: t.id, delta: +v.delta });
};

function wishModal(pid) {
  if (!S.wishlist) return toast('Join a team to use a wishlist.');
  const p = S.players[pid]; const w = S.wishlist[pid] || {};
  openModal(`Wishlist · ${p.name}`, `<p class="muted small">Only your team sees this. You get an alert when ${esc(p.name)} comes up, and a warning if bidding passes your max.</p>
    <label>Your max price (₹ L) <input id="w-max" type="number" step="5" value="${w.max || ''}" placeholder="e.g. ${p.base * 3}"></label>
    ${S.cfg.autoBid ? `<label>⚙️ Auto-bid for me up to my max (English auctions) <input id="w-auto" type="checkbox" ${w.auto ? 'checked' : ''}></label>` : ''}
    <div class="row"><button class="btn-primary" id="w-save">Save</button>${S.wishlist[pid] ? '<button class="btn-danger" id="w-del">Remove</button>' : ''}</div>`, (b) => {
    b.querySelector('#w-save').onclick = () => act('wish', { pid, on: true, max: +b.querySelector('#w-max').value || 0, auto: !!(b.querySelector('#w-auto') && b.querySelector('#w-auto').checked) })
      .then((r) => { if (r.ok) { closeModal(); toast('Wishlist saved', 'ok'); } });
    const del = b.querySelector('#w-del');
    if (del) del.onclick = () => act('wish', { pid, on: false }).then((r) => r.ok && closeModal());
  });
}

// ---------------------------------------------------------------- Summary
function buildSummary() {
  $('tab-summary').innerHTML = `<div id="sm-nom" class="panel hud hidden"><div id="sm-nom-head"></div>
      <div class="row filters"><input id="nom-q" placeholder="Search remaining players…">
        <select id="nom-role"><option value="">All roles</option>${['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'].map((r) => `<option>${r}</option>`).join('')}</select>
        <select id="nom-show"><option value="">Everyone who can be nominated</option><option value="picked">Nominated so far</option><option value="mine" class="team-only">My picks</option></select></div>
      <div id="sm-nom-list"></div><div id="sm-nom-foot"></div></div>
    <div id="sm-rest"></div>`;
  ['nom-q', 'nom-role', 'nom-show'].forEach((id) => $(id).addEventListener('input', renderSummary));
  $('tab-summary')._built = true;
}
// Accelerated round: teams nominate who comes back from the players still waiting or unsold.
function renderNominations() {
  const n = S.nominations; const mt = myTeam();
  $('sm-nom').classList.toggle('hidden', !n);
  if (!n) return;
  const inQueue = new Set(S.queue);
  const q = $('nom-q').value.trim().toLowerCase(); const role = $('nom-role').value; const show = $('nom-show').value;
  const elig = S.players.filter((p) => p.status === 'unsold' || (p.status === 'pending' && inQueue.has(p.id)));
  const list = elig.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!role || p.role === role)
    && (show !== 'picked' || n.counts[p.id]) && (show !== 'mine' || n.mine.includes(p.id)))
    .sort((a, b) => n.mine.includes(b.id) - n.mine.includes(a.id) || (n.counts[b.id] || 0) - (n.counts[a.id] || 0) || pts(b).q - pts(a).q || a.id - b.id);
  const shown = list.slice(0, 80);
  patch($('sm-nom-head'), `<h3>📝 Accelerated round · nominations open</h3>
    <p class="muted small">Each team nominates up to ${n.max} of the ${elig.length} players still waiting or unsold (base at ${Math.round(n.factor * 100)}%). Only nominated players are auctioned next; the rest become unsold and can be re-auctioned later. ${n.teamsDone} of ${S.teams.length} teams ready so far (computer teams decide at once).</p>
    ${mt ? `<p class="small">Your picks: <b>${n.mine.length}/${n.max}</b>${n.mine.length ? ` · ${n.mine.map((id) => esc(S.players[id].name)).join(', ')}` : ''}</p>` : ''}`);
  patch($('sm-nom-list'), `<div class="pick-list">${shown.map((p) => {
    const on = n.mine.includes(p.id);
    const label = `${esc(p.name)} <span class="muted small">${ROLE_SHORT[p.role]} · ${esc(p.country)} · ${money(p.base)} · rating ${pts(p).q} · ${p.status}</span>${n.counts[p.id] ? ` <span class="tag">${n.counts[p.id]} nomination${n.counts[p.id] > 1 ? 's' : ''}</span>` : ''}`;
    return mt ? `<button class="pick pick-btn ${on ? 'on' : ''}" data-a="nominate" data-pid="${p.id}">${on ? '☑' : '☐'} ${label}</button>` : `<div class="pick">${label}</div>`;
  }).join('') || '<span class="muted small">No players match.</span>'}</div>${list.length > shown.length ? `<p class="muted small">Showing ${shown.length} of ${list.length}. Search to find others.</p>` : ''}`);
  patch($('sm-nom-foot'), isHost() ? `<div class="row"><button class="btn-primary" data-a="nomClose">Close nominations & start (${Object.keys(n.counts).length} nominated)</button><button data-a="nomCancel">Cancel</button></div>` : '');
}
function renderSummary() {
  if (!$('tab-summary')._built) buildSummary();
  renderNominations();
  const sold = S.players.filter((p) => p.status === 'sold'); const kept = S.players.filter((p) => p.status === 'retained');
  const unsold = S.players.filter((p) => p.status === 'unsold');
  const below = S.teams.filter((t) => squadCheck(t).length);
  const tiles = [['Sold', sold.length], ['Retained', kept.length], ['Unsold', unsold.length], ['In queue', S.queue.length],
    ['Spent at auction', money(sold.reduce((s, p) => s + p.price, 0))], ['RTM used', sold.filter((p) => p.via === 'rtm').length], ['Bids placed', S.bidCount]];
  const n = S.nominations;
  const ranked = S.teams.map((t) => ({ t, r: rateTeam(t), n: squad(t).length })).sort((a, b) => b.r.overall - a.r.overall);
  const board = ranked.some((x) => x.n) ? `<div class="panel hud"><h3>🏆 Squad ratings <small class="muted">from player stats: best XI batting and bowling, plus bench strength</small></h3>
    <div class="table-wrap"><table class="data leaderboard"><tr><th>#</th><th>Team</th><th>Rating</th><th>Bat</th><th>Bowl</th><th>Bench</th><th>Squad</th><th></th></tr>${ranked.map(({ t, r, n: size }, i) => `<tr class="${i === 0 ? 'lead' : ''}"><td>${i === 0 ? '🏆' : i + 1}</td><td>${tdot(t)}<b>${esc(t.name)}</b>${botTag(t)}</td><td><b class="num big">${r.overall}</b></td><td class="num">${r.batting}</td><td class="num">${r.bowling}</td><td class="num">${r.depth}</td><td>${size}${r.notes.length ? ` <span class="warn small">⚠ ${esc(r.notes.join(', '))}</span>` : ''}</td><td><button class="btn-sm" data-a="bestXI" data-team="${t.id}"><span class="wide-only">Best </span>XI</button></td></tr>`).join('')}</table></div></div>` : '';
  const nextSeason = S.phase === 'done' && isHost() ? `<div class="panel"><h3>➡️ Next season</h3><p class="muted small">Start season ${S.seasonNo + 1} as a mini auction in a new room: every squad carries over as retentions at the same prices, teams keep their PINs and owners, and you top up the purses. Teams release players before it starts.</p>
    <div class="row">${S.nextRoom ? `<button class="btn-primary" data-a="goNextRoom">Open season ${S.seasonNo + 1} (room ${esc(S.nextRoom)})</button>` : `<button class="btn-primary" data-a="nextSeason">Create season ${S.seasonNo + 1}</button>`}</div></div>` : '';
  patch($('sm-rest'), `${board}${seasonPanel()}<div class="tiles">${tiles.map(([k, v]) => `<div class="tile"><b>${v}</b><span>${k}</span></div>`).join('')}</div>
    ${valuePanel()}${chartsPanel()}${predPanel()}
    <div class="panel"><h3>Exports</h3><div class="row"><button class="btn-primary" data-a="exportCSV">Results (CSV)</button><button data-a="exportBids">Bid history (CSV)</button><button data-a="printSquads">Squads (print / PDF)</button>${sold.length ? '<button data-a="storyCard">📸 Story card (image)</button>' : ''}<button class="host-only" data-a="exportBackup">Backup file (JSON)</button></div></div>${nextSeason}
    <div class="panel host-only"><h3>Auctioneer tools</h3>
      <div class="row"><select id="sm-factor" onchange="smFactor=this.value">${[['1', 'at the same base price'], ['0.75', 'at 75% of base'], ['0.5', 'at 50% of base']].map(([v, l]) => `<option value="${v}" ${smFactor === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <button data-a="requeue" ${unsold.length ? '' : 'disabled'}>♻️ Re-auction all unsold (${unsold.length})</button>
        <button data-a="nomOpen" ${n || S.phase === 'lobby' ? 'disabled' : ''}>📝 Accelerated round</button>
        <button data-a="fillUp" ${S.phase === 'done' && below.length && unsold.length ? '' : 'disabled'}>🧩 Fill-up round</button>
        <button class="btn-danger" data-a="endAuction" ${S.phase === 'live' ? '' : 'disabled'}>End auction</button></div>
      <p class="muted small">Accelerated round: each team nominates which remaining or unsold players come back. Fill-up round: after the auction, only teams below the minimum squad can bid on unsold players.</p></div>
    <div class="grid2">
      <div class="panel"><h3>Squad check</h3><ul class="check-list">${S.teams.map((t) => { const i = squadCheck(t); return `<li>${tdot(t)}<b>${esc(t.code)}</b> ${i.length ? `<span class="warn">⚠ ${esc(i.join(', '))}</span>` : '<span class="good">✓ OK</span>'}</li>`; }).join('')}</ul></div>
      <div class="panel"><h3>Most expensive buys</h3><ol class="feed">${sold.slice().sort((a, b) => b.price - a.price).slice(0, 10).map((p) => `<li>${esc(p.name)} · <b class="num">${money(p.price)}</b> ${tname(p.soldTo)}${p.via === 'rtm' ? ' <span class="tag rtm">RTM</span>' : ''}</li>`).join('') || '<li class="muted">No sales yet</li>'}</ol></div>
      <div class="panel"><h3>Spending by team</h3>${S.teams.map((t) => { const s = Math.max(0, S.cfg.purse - t.purse); return `<div class="bar-row">${tdot(t)}${esc(t.name)} · ${money(s)} spent · ${money(t.purse)} left<div class="bar" style="--c:${esc(t.color)};width:${Math.min(100, (s / S.cfg.purse) * 100)}%"></div></div>`; }).join('')}</div>
      <div class="panel"><h3>Top buy by role</h3>${S.roles.map((r) => { const b = [...sold, ...kept].filter((p) => p.role === r).sort((x, y) => y.price - x.price)[0]; return `<div class="row"><b style="width:120px">${r}</b>${b ? `${esc(b.name)} · ${money(b.price)} ${tname(b.soldTo)}` : '<span class="muted">—</span>'}</div>`; }).join('')}
        <h3 style="margin-top:16px">By auction type</h3>${Object.entries(S.types).map(([k, v]) => { const ps = sold.filter((p) => p.type === k); return `<div class="row"><span style="flex:1">${esc(v)}</span><b class="num">${ps.length}</b> · ${money(ps.reduce((s, p) => s + p.price, 0))}</div>`; }).join('')}</div>
    </div>
    <div class="panel"><h3>Unsold players (${unsold.length})</h3><div class="row">${unsold.slice(0, 120).map((p) => `<span class="tag">${esc(p.name)} · ${money(p.base)}</span>`).join('') || '<span class="muted">None</span>'}${unsold.length > 120 ? `<span class="muted small">and ${unsold.length - 120} more (see the Players tab)</span>` : ''}</div></div>`);
}

UI.bestXI = (d) => {
  const t = team(d.team); const r = rateTeam(t);
  const line = (p) => `<tr><td><div class="p-cell">${avatar(p, 'sm')}<span>${esc(p.name)}${isOverseas(p) ? ' ✈' : ''}</span></div></td><td>${ROLE_SHORT[p.role]}</td><td class="num">${r.pts.get(p).bat}</td><td class="num">${r.pts.get(p).bowl}</td><td class="num">${money(p.price)}</td></tr>`;
  openModal(`${t.name}: best XI`, `<p class="small">Rating <b>${r.overall}</b> · batting ${r.batting} · bowling ${r.bowling} · bench ${r.depth}${r.notes.length ? ` · <span class="warn">⚠ ${esc(r.notes.join(', '))}</span>` : ''}</p>
    <p class="muted small">Picked from player stats with at most 4 overseas players, a wicketkeeper and five bowling options. Batting = the XI's top 6 batters, bowling = its top 5 bowlers.</p>
    <div class="table-wrap"><table class="data"><tr><th>Playing XI</th><th>Role</th><th>Bat</th><th>Bowl</th><th>Price</th></tr>${r.xi.map(line).join('') || '<tr><td colspan="5" class="muted">No players yet</td></tr>'}
    ${r.bench.length ? `<tr><th colspan="5">Bench</th></tr>${r.bench.map(line).join('')}` : ''}</table></div>`);
};
UI.requeue = () => act('requeue', { factor: +smFactor });
UI.fillUp = () => act('fillUp', { factor: +smFactor });
UI.endAuction = () => confirm('End the auction now? Players still in the queue will not be auctioned.') && act('end');
UI.nominate = (d) => act('nominate', { pid: +d.pid });
UI.nomClose = () => confirm('Close nominations? Only nominated players will be auctioned.') && act('nominateClose');
UI.nomCancel = () => act('nominateCancel');
UI.nomOpen = async () => {
  const v = await ask('Accelerated round', [{ id: 'max', label: 'Nominations per team', type: 'number', value: 5 }, { id: 'pct', label: 'Base price for nominated players (%)', type: 'number', value: 100 }], 'Open nominations');
  if (v) act('nominateOpen', { max: +v.max || 5, factor: (+v.pct || 100) / 100 });
};
UI.exportCSV = () => download(`auction-${S.code}-results.csv`, toCSV([['Player', 'Role', 'Country', 'Set', 'Capped', 'Base (L)', 'Status', 'Team', 'Price (L)', 'Via', 'Auction type', 'Expected (L)', 'Bids'],
  ...S.players.map((p) => [p.name, p.role, p.country, p.set, p.capped ? 'yes' : 'no', p.base, p.status, p.soldTo ? team(p.soldTo).name : '', p.price || '', p.via || '', p.type ? S.types[p.type] : '', p.value || '', p.nb || ''])]), 'text/csv');
UI.exportBids = async () => {
  const r = await act('history');
  if (!r.bids) return;
  download(`auction-${S.code}-bids.csv`, toCSV([['Time', 'Player', 'Team', 'Event', 'Amount (L)'],
    ...r.bids.map((b) => [new Date(b.at).toISOString(), S.players[b.pid] ? S.players[b.pid].name : b.pid, b.team ? team(b.team).name : '', b.kind, b.amount || ''])]), 'text/csv');
};
UI.exportBackup = async () => {
  const r = await act('backup', { full: false });
  if (r.data) download(`auction-${S.code}-backup.json`, JSON.stringify(r.data, null, 2), 'application/json');
};
UI.printSquads = () => { switchTab('teams'); setTimeout(() => window.print(), 350); };
