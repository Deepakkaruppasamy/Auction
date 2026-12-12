// Cricket Auction — runs fully in the browser, state saved in localStorage.
// All money is stored in lakhs (100 lakhs = 1 crore).

const KEY = 'cricket-auction-v1';

const SAMPLE_TEAMS = `Chennai Kings, CHE, #f9cd05
Mumbai Indians, MUM, #004ba0
Bengaluru Challengers, BLR, #d1171b
Kolkata Riders, KOL, #3a225d
Delhi Capitals, DEL, #17479e
Punjab Kings, PUN, #ed1b24
Rajasthan Royals, RAJ, #ea1a85
Hyderabad Risers, HYD, #f26522
Lucknow Giants, LKO, #00a6e0
Gujarat Titans, GUJ, #1c2c5b`;

const SAMPLE_PLAYERS = `name,role,country,base,set
Virat Kohli,Batter,India,200,Marquee
Rohit Sharma,Batter,India,200,Marquee
Jasprit Bumrah,Bowler,India,200,Marquee
Rishabh Pant,Wicketkeeper,India,200,Marquee
Pat Cummins,Bowler,Australia,200,Marquee
Jos Buttler,Wicketkeeper,England,200,Marquee
Rashid Khan,Bowler,Afghanistan,200,Marquee
Hardik Pandya,All-rounder,India,200,Marquee
Shubman Gill,Batter,India,200,Batters 1
Suryakumar Yadav,Batter,India,200,Batters 1
Yashasvi Jaiswal,Batter,India,200,Batters 1
Travis Head,Batter,Australia,200,Batters 1
David Miller,Batter,South Africa,150,Batters 1
Faf du Plessis,Batter,South Africa,100,Batters 1
Ruturaj Gaikwad,Batter,India,150,Batters 1
Shreyas Iyer,Batter,India,200,Batters 1
Ravindra Jadeja,All-rounder,India,200,All-rounders 1
Glenn Maxwell,All-rounder,Australia,200,All-rounders 1
Andre Russell,All-rounder,West Indies,200,All-rounders 1
Axar Patel,All-rounder,India,150,All-rounders 1
Sam Curran,All-rounder,England,200,All-rounders 1
Marcus Stoinis,All-rounder,Australia,150,All-rounders 1
Washington Sundar,All-rounder,India,100,All-rounders 1
Sunil Narine,All-rounder,West Indies,150,All-rounders 1
KL Rahul,Wicketkeeper,India,200,Wicketkeepers 1
Sanju Samson,Wicketkeeper,India,200,Wicketkeepers 1
Heinrich Klaasen,Wicketkeeper,South Africa,200,Wicketkeepers 1
Quinton de Kock,Wicketkeeper,South Africa,200,Wicketkeepers 1
Ishan Kishan,Wicketkeeper,India,150,Wicketkeepers 1
Phil Salt,Wicketkeeper,England,150,Wicketkeepers 1
Mohammed Shami,Bowler,India,200,Bowlers 1
Mohammed Siraj,Bowler,India,200,Bowlers 1
Arshdeep Singh,Bowler,India,200,Bowlers 1
Yuzvendra Chahal,Bowler,India,200,Bowlers 1
Kuldeep Yadav,Bowler,India,200,Bowlers 1
Trent Boult,Bowler,New Zealand,200,Bowlers 1
Mitchell Starc,Bowler,Australia,200,Bowlers 1
Kagiso Rabada,Bowler,South Africa,200,Bowlers 1
Bhuvneshwar Kumar,Bowler,India,150,Bowlers 1
Josh Hazlewood,Bowler,Australia,200,Bowlers 1
Tilak Varma,Batter,India,75,Uncapped & Young
Rinku Singh,Batter,India,75,Uncapped & Young
Abhishek Sharma,All-rounder,India,75,Uncapped & Young
Riyan Parag,All-rounder,India,50,Uncapped & Young
Mayank Yadav,Bowler,India,30,Uncapped & Young
Harshit Rana,Bowler,India,30,Uncapped & Young
Nitish Kumar Reddy,All-rounder,India,30,Uncapped & Young
Ravi Bishnoi,Bowler,India,50,Uncapped & Young`;

let S = null;          // auction state
let timerId = null;

// ---------- helpers ----------
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function money(l) {
  if (l >= 100) return '₹' + (l / 100).toFixed(2).replace(/\.?0+$/, '') + ' Cr';
  return '₹' + l + ' L';
}
function increment(l) {
  if (l < 100) return 5;
  if (l < 200) return 10;
  if (l < 500) return 20;
  return 25;
}
const isOverseas = (p) => p.country.trim().toLowerCase() !== 'india';
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const team = (id) => S.teams.find((t) => t.id === id);
const current = () => S.players[S.queue[0]];
const squad = (t) => S.players.filter((p) => p.soldTo === t.id);

function parseTeams(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l, i) => {
    const [name, code, color] = l.split(',').map((x) => (x || '').trim());
    return { id: 't' + i, name, code: code || name.slice(0, 3).toUpperCase(), color: color || '#888', purse: 0 };
  });
}
function parsePlayers(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines[0] && /^name\s*,/i.test(lines[0])) lines.shift();
  return lines.map((l, i) => {
    const [name, role, country, base, set] = l.split(',').map((x) => (x || '').trim());
    return { id: i, name, role: role || 'Batter', country: country || 'India', base: Math.max(5, parseInt(base, 10) || 20), set: set || 'General', status: 'pending', soldTo: null, price: 0 };
  }).filter((p) => p.name);
}

// ---------- bidding rules ----------
function nextBid() {
  const p = current();
  if (!p) return 0;
  return S.bid.team ? S.bid.amount + increment(S.bid.amount) : p.base;
}
function bidBlock(t) {
  const p = current();
  if (!p) return 'No player';
  if (S.bid.team === t.id) return 'Leading';
  const sq = squad(t);
  if (sq.length >= S.cfg.max) return 'Squad full';
  if (isOverseas(p) && sq.filter(isOverseas).length >= S.cfg.os) return 'Overseas limit';
  const amt = nextBid();
  // keep enough money to fill the remaining minimum squad slots at ₹20 L each
  const stillNeeded = Math.max(0, S.cfg.min - (sq.length + 1));
  if (amt + stillNeeded * 20 > t.purse) return 'Not enough purse';
  return '';
}
function placeBid(teamId) {
  const t = team(teamId);
  if (bidBlock(t)) return;
  S.bid.history.push({ team: S.bid.team, amount: S.bid.amount });
  S.bid.amount = nextBid();
  S.bid.team = teamId;
  resetTimer();
  save(); render();
}
function undoBid() {
  const prev = S.bid.history.pop();
  if (!prev) return;
  S.bid.team = prev.team; S.bid.amount = prev.amount;
  resetTimer(); save(); render();
}
function finish(sold) {
  const p = current();
  if (!p) return;
  if (sold && S.bid.team) {
    const t = team(S.bid.team);
    p.status = 'sold'; p.soldTo = t.id; p.price = S.bid.amount;
    t.purse -= S.bid.amount;
    S.log.unshift(`✅ ${p.name} SOLD to ${t.name} for ${money(p.price)}`);
  } else {
    p.status = 'unsold';
    S.log.unshift(`❌ ${p.name} UNSOLD`);
  }
  S.lastResult = { name: p.name, sold: p.status === 'sold' };
  nextPlayer();
}
function skipPlayer() {
  const id = S.queue.shift();
  S.queue.push(id);
  startPlayer();
}
function nextPlayer() { S.queue.shift(); startPlayer(); }
function startPlayer() {
  S.bid = { team: null, amount: 0, history: [] };
  S.paused = false;
  resetTimer(); save(); render();
}

// ---------- timer ----------
function resetTimer() { if (S) S.timeLeft = S.cfg.timer; }
function tick() {
  if (!S || S.paused || !current() || activeView() !== 'auction') return;
  S.timeLeft = Math.max(0, S.timeLeft - 1);
  if (S.timeLeft === 0) finish(!!S.bid.team);
  else renderTimer();
}

// ---------- rendering ----------
function activeView() { return document.querySelector('nav button.active')?.dataset.view; }
function show(view) {
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + view));
  render();
}
function render() {
  const v = activeView();
  if (v === 'auction') renderAuction();
  if (v === 'teams') renderTeams();
  if (v === 'summary') renderSummary();
}
function renderTimer() {
  const pct = (S.timeLeft / S.cfg.timer) * 100;
  $('timer-bar').style.width = pct + '%';
  $('timer-bar').style.background = pct > 50 ? 'var(--good)' : pct > 20 ? 'var(--accent)' : 'var(--bad)';
  $('timer-text').textContent = S.paused ? 'Paused' : `${S.timeLeft}s left`;
}
function renderAuction() {
  $('no-auction').classList.toggle('hidden', !!S);
  $('auction-room').classList.toggle('hidden', !S);
  if (!S) return;
  const p = current();
  if (!p) {
    $('player-card').innerHTML = `<div class="name">Auction complete 🎉</div><p class="muted">Every player has been auctioned. See <b>Summary</b>, or bring back unsold players from there.</p>`;
    $('cur-bid').textContent = '—'; $('cur-team').textContent = '';
    $('bid-buttons').innerHTML = ''; $('next-bid').textContent = '—';
    ['btn-sold', 'btn-unsold', 'btn-pause', 'btn-undo', 'btn-next'].forEach((b) => ($(b).disabled = true));
  } else {
    const remaining = S.queue.length - 1;
    const last = S.lastResult ? `<div class="stamp ${S.lastResult.sold ? 'sold' : 'unsold'}">${esc(S.lastResult.name)} — ${S.lastResult.sold ? 'SOLD' : 'UNSOLD'}</div>` : '';
    $('player-card').innerHTML = `
      <div class="set">${esc(p.set)} · ${remaining} more in queue</div>
      <div class="name">${esc(p.name)}</div>
      <div class="tags">
        <span class="tag">${esc(p.role)}</span>
        <span class="tag ${isOverseas(p) ? 'os' : ''}">${esc(p.country)}${isOverseas(p) ? ' ✈ Overseas' : ''}</span>
        <span class="tag">Base ${money(p.base)}</span>
      </div>${last}`;
    const lead = S.bid.team && team(S.bid.team);
    $('cur-bid').textContent = lead ? money(S.bid.amount) : money(p.base);
    $('cur-team').innerHTML = lead ? `<span style="color:${esc(lead.color)}">●</span> ${esc(lead.name)}` : '<span class="muted">No bids yet (base price)</span>';
    $('next-bid').textContent = money(nextBid());
    $('btn-sold').disabled = !lead;
    $('btn-unsold').disabled = !!lead;
    $('btn-undo').disabled = !S.bid.history.length;
    $('btn-pause').disabled = false; $('btn-next').disabled = false;
    $('btn-pause').textContent = S.paused ? 'Resume' : 'Pause';
    $('bid-buttons').innerHTML = S.teams.map((t) => {
      const block = bidBlock(t);
      return `<button class="bid-btn ${S.bid.team === t.id ? 'leading' : ''}" style="--c:${esc(t.color)}" data-team="${t.id}" ${block ? 'disabled' : ''} title="${esc(block)}">
        <b>${esc(t.code)}</b><span>${money(t.purse)} left · ${squad(t).length}/${S.cfg.max}${block && block !== 'Leading' ? ' · ' + esc(block) : ''}</span></button>`;
    }).join('');
  }
  $('log').innerHTML = S.log.slice(0, 30).map((l) => `<li>${esc(l)}</li>`).join('') || '<li class="muted">Nothing yet</li>';
  renderTimer();
}
function renderTeams() {
  if (!S) { $('teams-grid').innerHTML = '<p class="muted">No auction running.</p>'; return; }
  $('teams-grid').innerHTML = S.teams.map((t) => {
    const sq = squad(t).sort((a, b) => b.price - a.price);
    const os = sq.filter(isOverseas).length;
    const roles = ['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'].map((r) => `${r.slice(0, 4)}: ${sq.filter((p) => p.role === r).length}`).join(' · ');
    return `<div class="card team-card" style="--c:${esc(t.color)}">
      <h3>${esc(t.name)} <small class="muted">${esc(t.code)}</small></h3>
      <div class="stats"><span>Purse left <b style="color:var(--text)">${money(t.purse)}</b></span><span>${sq.length}/${S.cfg.max} players · ✈ ${os}/${S.cfg.os}</span></div>
      <div class="muted" style="font-size:.8rem;margin-bottom:6px">${roles}</div>
      <table>${sq.map((p) => `<tr><td>${esc(p.name)} ${isOverseas(p) ? '✈' : ''}<br><small class="muted">${esc(p.role)}</small></td><td>${money(p.price)}</td></tr>`).join('') || '<tr><td class="muted">No players yet</td></tr>'}</table>
    </div>`;
  }).join('');
}
function renderSummary() {
  if (!S) { $('top-buys').innerHTML = ''; $('spend').innerHTML = '<p class="muted">No auction running.</p>'; $('unsold').innerHTML = ''; return; }
  const sold = S.players.filter((p) => p.status === 'sold').sort((a, b) => b.price - a.price);
  $('top-buys').innerHTML = sold.slice(0, 10).map((p) => `<li>${esc(p.name)} — <b>${money(p.price)}</b> <span class="muted">(${esc(team(p.soldTo).code)})</span></li>`).join('') || '<li class="muted">No sales yet</li>';
  const startPurse = S.cfg.purse * 100;
  $('spend').innerHTML = S.teams.map((t) => {
    const spent = startPurse - t.purse;
    return `<div>${esc(t.name)} — ${money(spent)} spent, ${squad(t).length} players</div><div class="bar" style="--c:${esc(t.color)};width:${(spent / startPurse) * 100}%"></div>`;
  }).join('');
  const unsold = S.players.filter((p) => p.status === 'unsold');
  $('unsold').innerHTML = unsold.length ? unsold.map((p) => `<span class="tag">${esc(p.name)} · ${money(p.base)}</span>`).join(' ') : '<p class="muted">None</p>';
  $('btn-requeue').disabled = !unsold.length;
}

// ---------- export / import ----------
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  URL.revokeObjectURL(a.href);
}
function exportCSV() {
  const rows = [['Player', 'Role', 'Country', 'Base (L)', 'Status', 'Team', 'Price (L)']];
  S.players.forEach((p) => rows.push([p.name, p.role, p.country, p.base, p.status, p.soldTo ? team(p.soldTo).name : '', p.price || '']));
  download('auction-results.csv', rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
}

// ---------- setup ----------
function startAuction() {
  const cfg = {
    purse: +$('cfg-purse').value || 120, min: +$('cfg-min').value || 18, max: +$('cfg-max').value || 25,
    os: +$('cfg-os').value, timer: +$('cfg-timer').value || 15,
  };
  if (cfg.min > cfg.max) return alert('Min squad size cannot be more than max squad size.');
  const teams = parseTeams($('cfg-teams').value);
  const players = parsePlayers($('cfg-players').value);
  if (teams.length < 2) return alert('Add at least 2 teams.');
  if (!players.length) return alert('Add some players (or click "Load sample players").');
  if (S && !confirm('This will erase the current auction. Continue?')) return;
  teams.forEach((t) => (t.purse = cfg.purse * 100));
  S = { cfg, teams, players, queue: players.map((p) => p.id), log: [], bid: null, timeLeft: cfg.timer, paused: false, lastResult: null };
  startPlayer();
  show('auction');
}
function updateCount() {
  const n = parsePlayers($('cfg-players').value).length;
  $('player-count').textContent = n ? `${n} players loaded` : '';
}

// ---------- wire up ----------
document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => show(b.dataset.view)));
$('btn-sample').onclick = () => { $('cfg-players').value = SAMPLE_PLAYERS; updateCount(); };
$('cfg-players').oninput = updateCount;
$('csv-file').onchange = async (e) => { const f = e.target.files[0]; if (f) { $('cfg-players').value = await f.text(); updateCount(); } };
$('btn-start').onclick = startAuction;
$('btn-import').onclick = () => $('json-file').click();
$('json-file').onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data.teams || !data.players || !data.queue) throw new Error();
    S = data; save(); show('auction');
  } catch { alert('That file is not a valid auction backup.'); }
};
$('bid-buttons').onclick = (e) => { const b = e.target.closest('[data-team]'); if (b) placeBid(b.dataset.team); };
$('btn-sold').onclick = () => finish(true);
$('btn-unsold').onclick = () => finish(false);
$('btn-undo').onclick = undoBid;
$('btn-next').onclick = skipPlayer;
$('btn-pause').onclick = () => { S.paused = !S.paused; save(); renderAuction(); };
$('btn-csv').onclick = () => S && exportCSV();
$('btn-json').onclick = () => S && download('auction-backup.json', JSON.stringify(S, null, 2), 'application/json');
$('btn-requeue').onclick = () => {
  const ids = S.players.filter((p) => p.status === 'unsold').map((p) => p.id);
  ids.forEach((id) => (S.players[id].status = 'pending'));
  const wasEmpty = !S.queue.length;
  S.queue.push(...ids);
  if (wasEmpty) startPlayer(); else save();
  show('auction');
};

try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
if (S) { $('cfg-purse').value = S.cfg.purse; $('cfg-min').value = S.cfg.min; $('cfg-max').value = S.cfg.max; $('cfg-os').value = S.cfg.os; $('cfg-timer').value = S.cfg.timer; }
$('cfg-teams').value = S ? S.teams.map((t) => `${t.name}, ${t.code}, ${t.color}`).join('\n') : SAMPLE_TEAMS;
$('cfg-players').value = SAMPLE_PLAYERS; updateCount();
show(S ? 'auction' : 'setup');
timerId = setInterval(tick, 1000);
