// live.js — the auction screen: player card, timer ring, owner controls, auctioneer console, alerts.
const RING_C = 339.29;
let lastPrice = '';
let lastSpoken = '';

function buildLive() {
  $('live').innerHTML = `
  <div class="panel hud break-banner hidden" id="break-banner" role="status"></div>
  <div class="stage">
    <div class="panel hud player-card" id="lot-card"></div>
    <div class="panel hud bid-panel">
      <div class="type-pill" id="lot-type"></div>
      <div class="ring-wrap"><svg class="ring" viewBox="0 0 120 120"><circle class="ring-bg" cx="60" cy="60" r="54"/><circle class="ring-halo" id="ring-halo" cx="60" cy="60" r="54"/><circle class="ring-fg" id="ring-fg" cx="60" cy="60" r="54"/></svg>
        <div class="ring-center"><div class="label" id="lot-label"></div><div class="price" id="lot-price">—</div><div class="ring-time" id="timer-text"></div></div></div>
      <div class="leader" id="lot-leader"></div>
      <div class="value-meter" id="lot-value"></div>
      <div id="lot-extra"></div>
    </div>
  </div>
  ${TV ? '' : reactBar()}
  <div class="panel my-panel hidden" id="my-panel">
    <div class="my-status" id="my-status"></div>
    <div class="my-main" id="my-main"></div>
    <div class="my-form" id="my-form"></div>
    <div class="hint" id="my-hint"></div>
  </div>
  <div class="panel join-panel hidden" id="join-panel"></div>
  <div class="panel host-panel host-only" id="host-panel">
    <div class="row host-bar">
      <button data-a="hPause" id="h-pause">⏸ Pause</button>
      <button class="btn-primary" data-a="hClose" id="h-close">🔨 Close now</button>
      <button class="btn-danger" data-a="hUnsold" id="h-unsold">Unsold</button>
      <button data-a="hUndo" id="h-undo">↶ Undo bid</button>
      <button data-a="hSkip" id="h-skip">⏭ Skip</button>
      <button data-a="hRestart" id="h-restart">⟲ Restart lot</button>
      <button class="btn-warn hidden" data-a="hUndoSale" id="h-undosale">↩ Undo result</button>
      <button class="btn-primary" data-a="hNext" id="h-next">Next player ▶</button>
      <button data-a="nomOpen" id="h-nom" title="Teams pick which of the remaining players are auctioned">📝 Accelerated round</button>
      <span class="spacer"></span>
      <select id="h-type" title="Auction type for the next players"></select>
    </div>
    <div class="muted small" id="host-hint"></div>
    <div class="bid-grid" id="host-grid"></div>
  </div>
  <div class="side-grid">
    <div class="panel"><h3>Bids on this player</h3><ul class="feed" id="lot-history"></ul></div>
    <div class="panel"><h3>Up next</h3><ol class="feed" id="queue-preview"></ol></div>
    <div class="panel"><h3>Live feed</h3><ul class="feed" id="log"></ul></div>
    <div class="panel"><h3>🔮 Predictions</h3><div id="pred-board"></div></div>
  </div>
  <div class="purse-strip" id="purse-strip"></div>`;
  $('h-type').onchange = () => act('setType', { auctionType: $('h-type').value });
  $('live')._built = true;
}

function renderLive() {
  if (!$('live')._built) buildLive();
  const l = S.lot; const p = lotPlayer();
  renderBreak();
  renderLotCard(l, p);
  renderPricePanel(l, p);
  renderValue(l, p);
  renderMyPanel(l, p);
  if (isHost()) renderHostPanel(l);
  renderFeeds(l);
  const top = l && l.stage === 'bidding' ? topBid(l) : null;
  patch($('purse-strip'), S.teams.map((t) => `<div class="purse-card ${top && top.team === t.id ? 'lead' : ''}" style="--c:${esc(t.color)}"><b>${tlogo(t, 'purse-logo')}${esc(t.code)}${botTag(t)}</b><span class="amt">${money(t.purse)}</span><br>${squad(t).length}/${S.cfg.max} · max ${money(t.maxBid)}${S.cfg.rtm ? ` · RTM ${t.rtmLeft}` : ''}</div>`).join(''));
  tickTimer();
}

function renderLotCard(l, p) {
  if (!l || !p) { patch($('lot-card'), '<div class="player-name">Waiting for the next player…</div>'); return; }
  let extra = '';
  if (l.stage === 'result') {
    const r = l.result;
    extra = r.sold
      ? `<div class="stamp sold">SOLD · ${money(r.price)}</div><div class="result-team">${tdot(team(r.team))}<b>${esc(team(r.team).name)}</b>${r.via === 'rtm' ? ' <span class="tag rtm">via RTM</span>' : ''} ${verdictTag(verdict(r.price, l.value))}</div>`
      : '<div class="stamp unsold">UNSOLD</div>';
  } else if (l.stage === 'rtm') {
    const r = l.rtm;
    const text = { ask: `${team(r.team).name} can use RTM to match ${money(r.price)}`, raise: `${team(r.team).name} used RTM. ${team(r.winner).name} gets one final raise`, match: `${team(r.team).name} to match ${money(r.price)}?` }[r.step];
    extra = `<div class="banner">🔁 <b>Right to Match</b>: ${esc(text)}</div>`;
  }
  if (l.timeout) extra += `<div class="banner timeout">⏱️ <b>${esc(team(l.timeout.team).name)}</b> called a timeout</div>`;
  const stats = statBoxes(p);
  const left = Math.max(0, S.queue.length - (l.stage === 'result' ? 0 : 1));
  const sim = l.stage === 'result' ? [] : similarPlayers(p);
  const simLine = sim.length ? `<div class="similar small"><span class="label">Similar, still to come</span> ${sim.map((x) => `<a href="#" data-a="playerInfo" data-pid="${x.id}">${esc(x.name)}</a> <span class="muted">${lotsAway(x)}</span>`).join(' · ')} <button class="btn-sm" data-a="compare" data-pid="${p.id}">⚖️ Compare</button></div>` : '';
  patch($('lot-card'), `
    <div class="pc-top"><span class="set-chip">${esc(p.set)}</span><span class="muted small">${S.fillUp ? '🧩 Fill-up round · ' : ''}${left} more in queue</span></div>
    <div class="pc-main"><div class="avatar-ring">${avatar(p, 'xl')}</div>
      <div class="pc-info"><div class="player-name">${esc(p.name)}</div><div class="tags">${playerTags(p)}${rankTags(p)}</div>${stats ? `<div class="stats-grid">${stats}</div>` : ''}${formLine(p)}${photoCredit(p)}</div></div>${simLine}${extra}`);
}

// Up to 3 players of the same role and a similar rating who are still waiting in the queue.
function similarPlayers(p, k = 3) {
  const me = pts(p).q;
  return S.queue.filter((id) => id !== p.id).map((id) => S.players[id]).filter((x) => x && x.role === p.role)
    .map((x) => [x, Math.abs(pts(x).q - me) + (isOverseas(x) !== isOverseas(p) ? 6 : 0)]).sort((a, b) => a[1] - b[1]).slice(0, k).map(([x]) => x);
}
function lotsAway(x) {
  const i = S.queue.indexOf(x.id) - (S.lot && S.lot.stage !== 'result' ? 0 : 1);
  return i <= 0 ? 'next' : `in ${i} lot${i > 1 ? 's' : ''}`;
}
const STAT_ROWS = [['Matches', 'm'], ['Runs', 'runs'], ['Average', 'avg'], ['Strike rate', 'sr'], ['Wickets', 'wk'], ['Economy', 'econ']];
UI.compare = (d) => {
  const p = S.players[+d.pid]; const list = [p, ...similarPlayers(p, 3)];
  const raw = (x, key) => { const e = Object.entries(x.stats || {}).find(([k]) => Rating.KEYS[key].test(k.trim())); return e ? e[1] : '—'; };
  const best = (vals, low) => { const nums = vals.map((v) => parseFloat(String(v).replace(/,/g, ''))); const ok = nums.filter(Number.isFinite); const b = low ? Math.min(...ok) : Math.max(...ok); return nums.map((n) => ok.length > 1 && n === b); };
  const row = (label, vals, low) => { const hi = best(vals, low); return `<tr><th>${label}</th>${vals.map((v, i) => `<td class="${hi[i] ? 'best' : ''}">${esc(v)}</td>`).join('')}</tr>`; };
  openModal('⚖️ Compare', `<p class="muted small">${esc(p.name)} against similar players still waiting to be auctioned. Highlighted = best in the row.</p>
    <div class="table-wrap"><table class="data compare"><tr><th></th>${list.map((x, i) => `<th>${avatar(x, 'sm')}<div>${esc(x.name)}</div><span class="muted small">${i ? lotsAway(x) : 'on the block'}</span></th>`).join('')}</tr>
    ${row('Country', list.map((x) => x.country + (isOverseas(x) ? ' ✈' : '')))}${row('Base price', list.map((x) => money(x.base)))}
    ${row('All-time rank', list.map((x) => x.rank || '—'), true)}${row('Rank 2024–26', list.map((x) => x.formRank || '—'), true)}
    ${STAT_ROWS.map(([label, key]) => row(label, list.map((x) => raw(x, key)), key === 'econ')).join('')}
    ${row('Bat rating', list.map((x) => pts(x).bat))}${row('Bowl rating', list.map((x) => pts(x).bowl))}${row('Rating', list.map((x) => pts(x).q))}
    <tr><th>Recent form</th>${list.map((x) => `<td class="small">${esc(x.form || '—')}</td>`).join('')}</tr></table></div>`);
};

function renderPricePanel(l, p) {
  if (!l || !p) { $('lot-type').textContent = ''; $('lot-label').textContent = ''; $('lot-price').textContent = '—'; patch($('lot-leader'), ''); patch($('lot-extra'), ''); return; }
  $('lot-type').textContent = S.types[l.type];
  const top = topBid(l);
  let label = ''; let price = ''; let leader = ''; let extra = '';
  if (l.stage === 'result') {
    label = l.result.sold ? 'Final price' : 'No buyer'; price = l.result.sold ? money(l.result.price) : '—';
    leader = l.result.sold ? `${tdot(team(l.result.team))}${esc(team(l.result.team).name)}` : '';
  } else if (l.stage === 'rtm') {
    label = `RTM · ${l.rtm.step}`; price = money(l.rtm.price);
    leader = l.rtm.step === 'raise' ? `${tname(l.rtm.winner)} deciding on a final raise` : `${tname(l.rtm.team)} deciding`;
  } else if (l.type === 'english') {
    label = top ? 'Current bid' : 'Base price'; price = money(top ? top.amount : p.base);
    leader = top ? `${tdot(team(top.team))}${esc(team(top.team).name)}${top.bot ? ' <span class="tag">🤖 computer</span>' : top.auto ? ' <span class="tag">⚙️ auto</span>' : ''}` : '<span class="muted">Waiting for the first bid</span>';
  } else if (l.type === 'dutch') {
    label = 'Price falling'; price = money(l.price);
    leader = l.price > l.floor ? `<span class="muted">next ${money(Math.max(l.floor, l.price - l.step))} · floor ${money(l.floor)}</span>` : '<span class="warn">Floor price. Last chance!</span>';
  } else {
    label = l.type === 'sealed2' ? 'Vickrey · secret bids' : 'Sealed · secret bids'; price = `${l.submitted.length}/${S.teams.length}`;
    leader = '<span class="muted">bids submitted</span>';
    extra = `<div class="sub-chips">${S.teams.map((t) => `<span class="${l.submitted.includes(t.id) ? 'yes' : l.passes.includes(t.id) || (l.block && l.block[t.id]) ? 'no' : ''}">${esc(t.code)}</span>`).join('')}</div>`;
  }
  if (l.paused) label = l.timeout ? `⏱ Timeout · ${team(l.timeout.team).code}` : '⏸ Paused';
  $('lot-label').textContent = label;
  if (price !== lastPrice) { const el = $('lot-price'); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); lastPrice = price; }
  $('lot-price').textContent = price;
  patch($('lot-leader'), leader);
  patch($('lot-extra'), extra);
}

function renderMyPanel(l, p) {
  const mt = myTeam(); const box = $('my-panel');
  // Watching without a team: offer to join one (owners whose phone forgot them come back here with their PIN).
  const watching = !mt && !isHost() && !TV;
  $('join-panel').classList.toggle('hidden', !watching);
  if (watching) patch($('join-panel'), '<span>👀 You are watching.</span><button class="btn-primary" data-a="pickTeam">Join a team</button><span class="muted small">Claim a free team, or join yours with its PIN.</span>');
  if (!mt || !l || !p || TV) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden'); box.style.setProperty('--c', mt.color);
  const sq = squad(mt); const wish = S.wishlist && S.wishlist[p.id]; const why = l.block && l.block[mt.id];
  patch($('my-status'), `<span>${tdot(mt)}<b>${esc(mt.name)}</b></span><span>Purse <b>${money(mt.purse)}</b></span><span>Max bid <b>${money(mt.maxBid)}</b></span><span>Squad <b>${sq.length}/${S.cfg.max}</b></span><span>✈ <b>${sq.filter(isOverseas).length}/${S.cfg.os}</b></span>${S.cfg.rtm ? `<span>RTM <b>${mt.rtmLeft}</b></span>` : ''}${S.cfg.timeouts ? `<span>Timeouts <b>${mt.timeoutsLeft}</b></span>` : ''}`);
  let main = ''; let form = ''; let hint = ''; let mode = `${l.pid}-${l.stage}-${l.type}`;
  if (l.paused) {
    main = `<div class="hint">${l.timeout ? `⏱ Timeout by ${esc(team(l.timeout.team).name)}` : '⏸ The auctioneer paused the auction'}</div>`; mode += '-paused';
  } else if (l.stage === 'result' && S.nominations) {
    main = `<div class="hint">📝 Accelerated round: nominate up to ${S.nominations.max} players (${S.nominations.mine.length} picked)</div><button class="btn-primary" data-a="goTab" data-tab="summary">Pick players</button>`;
  } else if (l.stage === 'result') {
    main = `<div class="hint">${l.result.sold && l.result.team === mt.id ? '🎉 You bought this player!' : 'Next player coming up…'}</div>`;
  } else if (l.stage === 'rtm') {
    const r = l.rtm; mode += `-${r.step}`;
    if (r.step === 'ask' && r.team === mt.id) main = `<button class="btn-primary btn-huge" data-a="tAct" data-x="rtmUse">Use RTM · match ${money(r.price)}</button><button class="btn-danger" data-a="tAct" data-x="rtmDecline">Decline</button>`;
    else if (r.step === 'raise' && r.winner === mt.id) {
      main = `<button class="btn-warn" data-a="tAct" data-x="rtmNoRaise">No raise (they get the player at ${money(r.price)})</button>`;
      form = `<input id="raise-amt" type="number" step="5" min="${r.price + 5}" placeholder="Final raise ₹ L (above ${r.price})"><button class="btn-primary" data-a="rtmRaise">Raise</button>`;
      hint = `${team(r.team).name} used RTM. Raise once to make them pay more, or let them have the player. Your max: ${money(mt.maxBid)}.`;
    } else if (r.step === 'match' && r.team === mt.id) main = `<button class="btn-primary btn-huge" data-a="tAct" data-x="rtmMatch" ${l.rtmBlock && l.rtmBlock.team ? 'disabled' : ''}>Match ${money(r.price)}</button><button class="btn-danger" data-a="tAct" data-x="rtmDecline">Decline</button>`;
    else main = '<div class="hint">Waiting for the RTM decision…</div>';
  } else if (l.type === 'english') {
    const top = topBid(l); const leading = top && top.team === mt.id; const over = wish && wish.max && l.next > wish.max;
    main = `<button class="${over ? 'btn-warn' : 'btn-primary'} btn-huge" data-a="tAct" data-x="bid" ${leading || why ? 'disabled' : ''}>${leading ? '✓ You are the highest bidder' : why ? esc(why) : `BID ${money(l.next)}`}</button>`;
    form = '<input id="jump-amt" type="number" step="5" placeholder="Jump bid ₹ L"><button data-a="jumpBid">Jump bid</button>';
    if (over) hint = `⚠ This is above your wishlist max of ${money(wish.max)}`;
    else if (wish && wish.auto) hint = `⚙️ Auto-bid is on, up to ${money(wish.max)}`;
  } else if (l.type === 'dutch') {
    main = `<button class="btn-primary btn-huge" data-a="tAct" data-x="buy" ${why ? 'disabled' : ''}>${why ? esc(why) : `BUY at ${money(l.price)}`}</button>`;
  } else {
    main = `<div class="hint">${why ? esc(why) : l.myBid ? `Your secret bid: <b>${money(l.myBid)}</b> (you can change it)` : l.passes.includes(mt.id) ? 'You passed' : `Secret bid, at least ${money(p.base)}`}</div>`;
    form = `<input id="sealed-amt" type="number" step="5" min="${p.base}" placeholder="Secret bid ₹ L"><button class="btn-primary" data-a="sealedBid">Submit</button><button data-a="tAct" data-x="pass">Pass</button>`;
    hint = l.type === 'sealed2' ? 'Vickrey: the highest bid wins but pays the second-highest bid.' : 'Highest bid wins and pays its own bid.';
  }
  const timeoutBtn = S.cfg.timeouts && mt.timeoutsLeft > 0 && l.stage === 'bidding' && !l.paused ? `<button class="btn-sm" data-a="timeout">⏱ Timeout (${mt.timeoutsLeft})</button>` : '';
  patch($('my-main'), `${main}<div class="row center" style="width:100%">${timeoutBtn}<button class="btn-sm" data-a="wishEdit" data-pid="${p.id}">${wish ? '★ Edit wishlist / auto-bid' : '☆ Wishlist / auto-bid'}</button></div>`);
  patchMode($('my-form'), form ? mode : 'none', form);
  patch($('my-hint'), esc(hint));
  $('my-hint').className = `hint${hint.startsWith('⚠') ? ' warn' : ''}`;
}

function renderHostPanel(l) {
  setOptions($('h-type'), Object.entries(S.types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join(''));
  if (document.activeElement !== $('h-type')) $('h-type').value = S.cfg.type;
  const bidding = l && l.stage === 'bidding'; const idle = !l || l.stage === 'result';
  $('h-pause').textContent = l && l.paused ? (l.timeout ? '▶ End timeout' : '▶ Resume') : '⏸ Pause';
  $('h-pause').disabled = !l; $('h-close').disabled = !l || l.stage === 'result'; $('h-unsold').disabled = !bidding;
  $('h-undo').disabled = !(bidding && l.type === 'english' && l.trail.length); $('h-skip').disabled = !bidding; $('h-restart').disabled = !bidding;
  $('h-undosale').classList.toggle('hidden', !(l && l.stage === 'result'));
  // Next player; during a strategic break it ends the break, and with an empty queue it finishes the auction.
  $('h-next').textContent = S.brk ? '▶ End break' : !S.queue.length && idle ? 'Finish auction 🏁' : 'Next player ▶';
  $('h-next').disabled = !idle || !!S.nominations;
  $('h-nom').disabled = !idle || !!S.nominations;
  let hint = ''; let grid = '';
  if (l && !l.paused && l.stage === 'bidding') {
    hint = 'Bid for a team in the room (keys 1–9, 0):';
    const top = topBid(l); const x = l.type === 'english' ? 'bid' : l.type === 'dutch' ? 'buy' : 'sealed';
    grid = S.teams.map((t, i) => {
      const why = l.block[t.id] || (top && top.team === t.id ? 'Leading' : '');
      const sub = x === 'sealed' ? (l.submitted.includes(t.id) ? 'submitted ✓' : l.passes.includes(t.id) ? 'passed' : 'enter bid') : `max ${money(t.maxBid)}`;
      return `<button class="bid-btn ${top && top.team === t.id ? 'leading' : ''}" style="--c:${esc(t.color)}" data-a="hTeam" data-x="${x}" data-team="${t.id}" ${why && x !== 'sealed' ? 'disabled' : ''}><b>${i < 10 ? `<span class="kbd">${(i + 1) % 10}</span> ` : ''}${esc(t.code)}</b><span>${esc(why || sub)}</span></button>`;
    }).join('');
  } else if (l && !l.paused && l.stage === 'rtm') {
    const r = l.rtm; const rt = team(r.team); const w = team(r.winner);
    hint = 'Decide for the team in the room:';
    const b = (x, t, label, sub) => `<button class="bid-btn" style="--c:${esc(t.color)}" data-a="hTeam" data-x="${x}" data-team="${t.id}"><b>${esc(label)}</b><span>${esc(sub)}</span></button>`;
    if (r.step === 'ask') grid = b('rtmUse', rt, `${rt.code}: use RTM`, money(r.price)) + b('rtmDecline', rt, `${rt.code}: decline`, `goes to ${w.code}`);
    if (r.step === 'raise') grid = b('rtmRaise', w, `${w.code}: final raise`, 'enter amount') + b('rtmNoRaise', w, `${w.code}: no raise`, `${rt.code} gets the player at ${money(r.price)}`);
    if (r.step === 'match') grid = b('rtmMatch', rt, `${rt.code}: match`, money(r.price)) + b('rtmDecline', rt, `${rt.code}: decline`, `goes to ${w.code}`);
  } else if (idle && S.nominations) {
    hint = `📝 Accelerated round${S.accel.done || !S.accel.after ? '' : ' (opened automatically)'}: ${S.nominations.teamsDone} of ${S.teams.length} teams ready, ${Object.keys(S.nominations.counts).length} players nominated so far. Close it when everyone is ready.`;
    grid = '<button class="btn-primary" data-a="nomClose">Close nominations & start</button><button data-a="goTab" data-tab="summary">See nominations</button><button data-a="nomCancel">Cancel round</button>';
  } else if (idle && S.brk) hint = `☕ Strategic break: the next player comes up by itself when it ends, or press End break.`;
  else if (idle) hint = S.queue.length ? `Press Next player (N) when ready. ${S.queue.length} left in the queue; an accelerated round lets teams choose who comes up.` : 'The queue is empty. Re-auction unsold players from Summary, or press Finish auction.';
  if (S.practice && l && !l.paused && l.stage === 'bidding') { hint = '🎮 Practice: bid for your own team with the buttons above; the computer bids for the others.'; grid = ''; }
  const a = S.accel;
  if (a.after && !a.done && !S.fillUp && !S.nominations && a.sets > a.after) hint += ` <span class="muted">· Accelerated round opens by itself after set ${a.after} (now set ${a.nextSet} of ${a.sets})</span>`;
  patch($('host-hint'), hint);
  patch($('host-grid'), grid);
}

function renderFeeds(l) {
  const hist = [];
  if (l) {
    if (l.rtm && l.rtm.price !== l.rtm.original) hist.push(`<li>⬆️ Final raise to <b class="num">${money(l.rtm.price)}</b></li>`);
    if (l.type === 'english') l.trail.slice().reverse().forEach((b) => hist.push(`<li>${tname(b.team)} <b class="num">${money(b.amount)}</b>${b.bot ? ' <span class="tag">🤖</span>' : b.auto ? ' <span class="tag">⚙️ auto</span>' : ''} <span class="muted small">${clock(b.at)}</span></li>`));
    if (l.type === 'dutch') hist.push(`<li class="muted">Started at ${money(l.start)}, drops ${money(l.step)} every ${S.cfg.dutchTick}s down to ${money(l.floor)}</li>`);
    const rev = l.result && l.result.reveal;
    if (rev) rev.forEach((b, i) => hist.push(`<li>${i === 0 ? '🏆' : '🔓'} ${tname(b.team)} bid <b class="num">${money(b.amount)}</b></li>`));
  }
  patch($('lot-history'), hist.join('') || '<li class="muted">No bids yet</li>');
  const upcoming = S.queue.filter((id) => !l || l.stage === 'result' || id !== l.pid).slice(0, 10);
  patch($('queue-preview'), upcoming.map((id) => {
    const q = S.players[id];
    const pred = S.predict && S.predict.open.includes(id) ? ` ${predictBtn(id)}` : '';
    return `<li>${esc(q.name)} <span class="muted small">${ROLE_SHORT[q.role]} · ${money(q.base)}</span>${S.wishlist && S.wishlist[id] ? ' <span class="tag wish">★</span>' : ''}${isHost() && !S.practice ? ` <a href="#" data-a="pickNext" data-pid="${id}" class="small">next</a>` : ''}${pred}</li>`;
  }).join('') || '<li class="muted">Queue empty</li>');
  patch($('log'), S.log.slice(0, 50).map((e) => `<li>${esc(e.text)} <span class="muted small">${clock(e.at)}</span></li>`).join(''));
}

function lotLeft() {
  const l = S && S.lot;
  if (!l || l.left == null) return null;
  return l.paused ? l.left : Math.max(0, l.left - (Date.now() - recvAt));
}
function tickTimer() {
  if (!S || S.phase !== 'live' || !S.lot || !$('live')._built) return;
  const l = S.lot; const left = lotLeft(); const top = topBid(l);
  let pct = 0; let txt = '';
  if (l.paused && l.timeout) {
    const tl = Math.max(0, l.timeout.left - (Date.now() - recvAt));
    pct = tl / (S.cfg.timeoutSecs * 1000); txt = `timeout ${Math.ceil(tl / 1000)}s`;
  } else if (S.brk) {
    pct = Math.min(1, breakLeft() / (S.cfg.breakMins * 60000)); txt = 'strategic break';
  } else if (left == null) txt = l.stage === 'result' ? (isHost() ? 'press next' : 'next player soon') : '';
  else {
    pct = l.total ? Math.min(1, left / l.total) : 0;
    const s = Math.ceil(left / 1000);
    if (l.paused) txt = 'paused';
    else if (l.stage === 'result') txt = `next in ${s}s`;
    else if (l.stage === 'rtm') txt = `${s}s to decide`;
    else if (l.type === 'english') txt = top && s <= 3 ? ({ 3: 'going once…', 2: 'going twice…', 1: 'last call…' }[s] || `${s}s`) : `${s}s left`;
    else if (l.type === 'dutch') txt = l.price > l.floor ? `drops in ${s}s` : `unsold in ${s}s`;
    else txt = `${s}s to bid`;
    if (!l.paused && l.stage === 'bidding' && l.type === 'english' && top && (s === 3 || s === 2)) {
      const key = `${l.pid}-${l.trail.length}-${s}`;
      if (lastSpoken !== key) { lastSpoken = key; speak(s === 3 ? 'Going once' : 'Going twice'); sfx('tick'); }
    }
  }
  const fg = $('ring-fg'); const off = RING_C * (1 - pct);
  fg.style.strokeDashoffset = off; $('ring-halo').style.strokeDashoffset = off;
  fg.parentNode.style.setProperty('--ring', pct > 0.5 ? 'var(--cyan)' : pct > 0.2 ? 'var(--amber)' : 'var(--red)');
  $('timer-text').textContent = txt;
}
setInterval(tickTimer, 200);

// Sounds, voice, vibration and toasts when something happens.
function liveEvents(prev) {
  const l = S.lot; const pl = prev && prev.phase === 'live' ? prev.lot : null; const p = lotPlayer(); const mt = myTeam();
  if (!l || !p) return;
  const samePid = pl && pl.pid === l.pid;
  if (!samePid || (pl.stage === 'result' && l.stage === 'bidding')) {
    speak(announce(p), true);
    if (S.wishlist && S.wishlist[p.id]) { toast(`★ Wishlist player up: ${p.name}`, 'info'); vibrate([80, 40, 80]); sfx('alert'); }
    return;
  }
  const top = topBid(l); const ptop = topBid(pl);
  if (l.trail.length > pl.trail.length) {
    sfx('bid');
    if (mt && ptop && ptop.team === mt.id && top.team !== mt.id) { toast(`Outbid! ${team(top.team).code} bid ${money(top.amount)}`, 'info'); vibrate(220); sfx('outbid'); }
  }
  if (l.stage === 'result' && pl.stage !== 'result') {
    const r = l.result;
    if (r.sold) {
      const t = team(r.team);
      sfx('sold'); speak(`Sold to ${t.name} for ${moneyWords(r.price)}`, true); confetti(t.color);
      if (mt && t.id === mt.id) { toast(`🎉 You bought ${p.name} for ${money(r.price)}`, 'ok'); vibrate([60, 40, 60, 40, 200]); }
    } else { sfx('unsold'); speak('Unsold', true); }
  }
  if (l.stage === 'rtm' && mt && (pl.stage !== 'rtm' || pl.rtm.step !== l.rtm.step)) {
    const r = l.rtm;
    if (((r.step === 'ask' || r.step === 'match') && r.team === mt.id) || (r.step === 'raise' && r.winner === mt.id)) { toast('🔁 Your RTM decision!', 'info'); vibrate([100, 50, 100, 50, 100]); sfx('alert'); }
  }
  if (l.timeout && !pl.timeout) { sfx('alert'); speak(`Timeout called by ${team(l.timeout.team).name}`); }
}

// The voice announcer reads the player's key numbers, e.g. "9,336 IPL runs at a strike rate of 134.8".
function announce(p) {
  const st = (k) => Rating.stat(p, k);
  const n = (v) => Number(v).toLocaleString('en-IN');
  const ipl = p.rank ? 'IPL ' : ''; // the built-in pool's stats are IPL career figures
  const m = st('m'); const runs = st('runs'); const sr = st('sr'); const wk = st('wk'); const econ = st('econ');
  const bat = runs > 0 && (p.role !== 'Bowler' || runs >= 300) ? `${n(runs)} ${ipl}runs${sr ? ` at a strike rate of ${sr}` : ''}` : '';
  const bowl = wk > 0 && (p.role === 'Bowler' || p.role === 'All-rounder' || wk >= 20) ? `${n(wk)} wickets${econ ? ` at an economy of ${econ}` : ''}` : '';
  const facts = [p.role === 'Bowler' ? bowl : bat, p.role === 'Bowler' ? bat : bowl].filter(Boolean).join(', and ');
  return `Next up: ${p.name}, ${p.role}${isOverseas(p) ? ` from ${p.country}` : ''}. ${m ? `${n(m)} matches${facts ? ', ' : '. '}` : ''}${facts ? `${facts}. ` : ''}Base price ${moneyWords(p.base)}.`;
}

// ---------- handlers ----------
UI.tAct = (d) => act(d.x);
UI.jumpBid = () => { const v = +$('jump-amt').value; if (!v) return toast('Enter an amount in lakhs.'); act('bid', { amount: v }).then((r) => r.ok && ($('jump-amt').value = '')); };
UI.sealedBid = () => { const v = +$('sealed-amt').value; if (!v) return toast('Enter your bid in lakhs.'); act('sealed', { amount: v }).then((r) => r.ok && toast('Secret bid submitted', 'ok')); };
UI.rtmRaise = () => { const v = +$('raise-amt').value; if (!v) return toast('Enter the raise in lakhs.'); act('rtmRaise', { amount: v }); };
UI.timeout = () => confirm('Use one of your timeouts to pause the auction?') && act('timeout');
UI.hPause = () => act(S.lot && S.lot.paused ? 'resume' : 'pause');
UI.hClose = () => act('close');
UI.hUnsold = () => act('unsold');
UI.hUndo = () => act('undo');
UI.hSkip = () => act('skip');
UI.hRestart = () => act('restart');
UI.hNext = () => act('next');
UI.hUndoSale = () => confirm('Undo this result and put the player back on the block?') && act('undoSale');
UI.pickNext = (d) => act('pickNext', { pid: +d.pid }).then((r) => r.ok && toast('Will be auctioned next', 'ok'));
UI.hTeam = async (d) => {
  const t = team(d.team);
  if (d.x === 'sealed') {
    const v = await ask(`Secret bid for ${t.name}`, [{ id: 'amt', label: `Amount ₹ L (min ${lotPlayer().base}, empty = pass)`, type: 'number', step: 5 }], 'Submit');
    if (v) act(v.amt ? 'sealed' : 'pass', { teamId: t.id, amount: +v.amt || undefined });
    return;
  }
  if (d.x === 'rtmRaise') {
    const v = await ask(`Final raise for ${t.name}`, [{ id: 'amt', label: `Amount ₹ L (above ${S.lot.rtm.price})`, type: 'number', step: 5 }], 'Raise');
    if (v && v.amt) act('rtmRaise', { teamId: t.id, amount: +v.amt });
    return;
  }
  act(d.x, { teamId: t.id });
};
UI.wishEdit = (d) => wishModal(+d.pid);
