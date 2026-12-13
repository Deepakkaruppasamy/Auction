// Auction rules and the state machine for the player on the block (the "lot").
const { ROLES, FRESH, now, r5, money, isOverseas, fail, parseNums, parseIncrements, setNums } = require('./util');
const R = require('../public/js/rating');

const team = (room, id) => room.teams.find((t) => t.id === id);
const squad = (room, t) => room.players.filter((p) => p.soldTo === t.id);
const lotPlayer = (room) => (room.lot ? room.players[room.lot.pid] : null);
const topBid = (lot) => lot.trail[lot.trail.length - 1] || null;

function log(room, text) {
  room.log.unshift({ at: now(), text });
  if (room.log.length > 400) room.log.length = 400;
}
function record(room, entry) {
  room.bids.push({ at: now(), ...entry });
  if (room.bids.length > 20000) room.bids.splice(0, room.bids.length - 20000);
}
function increment(room, amount) {
  let step = 5;
  for (const [from, s] of parseIncrements(room.cfg.increments)) if (amount >= from) step = s;
  return step;
}

// ---------------------------------------------------------------- squad rules
function roleCounts(sq) {
  const c = Object.fromEntries(ROLES.map((r) => [r, 0]));
  for (const p of sq) c[p.role] = (c[p.role] || 0) + 1;
  return c;
}
// Slots still needed to reach the role minimums (counting p as bought).
function deficits(cfg, counts, p) {
  let d = 0;
  for (const r of ROLES) d += Math.max(0, (cfg.roleMin[r] || 0) - counts[r] - (p && p.role === r ? 1 : 0));
  return d;
}
// Reasons other than money why team t cannot take player p ('' = none).
function structural(room, t, p) {
  const c = room.cfg; const sq = squad(room, t);
  if (room.fillUp && sq.length >= c.min) return 'Squad complete';
  if (sq.length >= c.max) return 'Squad full';
  if (!p) return '';
  if (isOverseas(p) && sq.filter(isOverseas).length >= c.os) return 'Overseas limit';
  const counts = roleCounts(sq);
  if (c.roleMax[p.role] > 0 && counts[p.role] >= c.roleMax[p.role]) return `${p.role} limit`;
  if (deficits(c, counts, p) > c.max - (sq.length + 1)) return 'Must buy other roles';
  return '';
}
// Money that must stay in the purse after buying p, to fill required slots at the lowest base.
function reserve(room, t, p) {
  const c = room.cfg; const sq = squad(room, t);
  return Math.max(0, c.min - (sq.length + 1), deficits(c, roleCounts(sq), p)) * c.minBase;
}
function blockReason(room, t, price, p) {
  return structural(room, t, p) || (price + reserve(room, t, p) > t.purse ? 'Not enough purse' : '');
}
function maxBid(room, t, p) {
  return structural(room, t, p) ? 0 : Math.max(0, t.purse - reserve(room, t, p));
}

// ---------------------------------------------------------------- expected price (the value meter)
// What a player should go for right now: the money per squad place still open in the room, times what the player is
// worth (the curve the computer teams use), and never more than the richest team that can take them could pay.
function expectedPrice(room, p) {
  const c = room.cfg; const target = Math.max(c.min, Math.round((c.min + c.max) / 2));
  let purse = 0; let slots = 0; let cap = 0;
  for (const t of room.teams) {
    const n = squad(room, t).length;
    if (n < target) { purse += t.purse; slots += target - n; }
    cap = Math.max(cap, maxBid(room, t, p));
  }
  if (!slots || !cap) return p.base;
  return Math.max(p.base, Math.min(Math.floor(cap / 5) * 5, r5((purse / slots) * R.worth(R.points(p).q))));
}
const bidsOn = (l) => (l.type === 'english' ? l.trail.length : l.type === 'dutch' ? 1 : Object.keys(l.bids).length);

// ---------------------------------------------------------------- retentions & RTM cards
const retained = (room, t) => room.players.filter((p) => p.soldTo === t.id && p.via === 'retention');
function applyRtm(room) {
  const c = room.cfg;
  for (const t of room.teams) {
    const left = c.linkRetainRtm ? Math.max(0, c.maxRetain - retained(room, t).length) : c.rtmCards;
    t.rtmLeft = c.rtm ? Math.min(c.rtmCards, left) : 0;
  }
}
function retainCheck(room, t, p) {
  const c = room.cfg; const kept = retained(room, t);
  if (kept.length >= c.maxRetain) return `Max ${c.maxRetain} retentions per team`;
  if (p.capped && kept.filter((x) => x.capped).length >= c.maxRetainCapped) return `Max ${c.maxRetainCapped} capped retentions`;
  if (!p.capped && kept.filter((x) => !x.capped).length >= c.maxRetainUncapped) return `Max ${c.maxRetainUncapped} uncapped retentions`;
  return structural(room, t, p);
}
function retainPrice(room, t, p) {
  if (!p.capped) return room.cfg.retainUncapped;
  const slabs = parseNums(room.cfg.retainSlabs, false);
  const n = retained(room, t).filter((x) => x.capped).length;
  return slabs[n] || slabs[slabs.length - 1] || p.base;
}

// ---------------------------------------------------------------- lot lifecycle
function startLot(room) {
  room.lot = null;
  if (!room.queue.length) {
    room.phase = 'done';
    log(room, room.fillUp ? '🏁 Fill-up round complete' : '🏁 Auction complete');
    room.fillUp = false;
    return;
  }
  room.phase = 'live';
  room.season = null; // squads can change again, so a simulated season no longer applies
  const pid = room.queue[0]; const p = room.players[pid]; const c = room.cfg; const t = now();
  const lot = { pid, type: c.type, stage: 'bidding', paused: false, pausedLeft: 0, startedAt: t, trail: [], bids: {}, passes: [], timeout: null, autoAt: null };
  if (c.type === 'english') { lot.total = c.timer * 1000; if (c.autoBid) lot.autoAt = t + 1500; }
  else if (c.type === 'dutch') {
    lot.start = r5(p.base * c.dutchMult); lot.price = lot.start; lot.floor = p.base;
    lot.step = r5((lot.start - lot.floor) / Math.max(1, c.dutchSteps)); lot.total = c.dutchTick * 1000;
  } else lot.total = c.sealedTime * 1000;
  lot.deadline = t + lot.total;
  lot.value = expectedPrice(room, p);
  room.lot = lot;
}
function afterResult(room) {
  const l = room.lot; const c = room.cfg;
  Object.assign(l, { paused: false, timeout: null, autoAt: null, total: c.autoNext * 1000 });
  l.deadline = c.autoNext > 0 && !room.nominations ? now() + l.total : null;
}
function finalize(room, teamId, price, via) {
  const l = room.lot; const p = room.players[l.pid]; const t = team(room, teamId);
  room.saleNo = (room.saleNo || 0) + 1;
  Object.assign(p, { status: 'sold', soldTo: t.id, price, via, type: l.type, value: l.value || 0, sale: room.saleNo, nb: bidsOn(l) });
  t.purse -= price;
  if (via === 'rtm') t.rtmLeft = Math.max(0, t.rtmLeft - 1);
  room.queue = room.queue.filter((id) => id !== p.id);
  l.stage = 'result';
  l.result = { sold: true, team: t.id, price, via, reveal: l.reveal || null };
  record(room, { pid: p.id, team: t.id, amount: price, kind: via === 'rtm' ? 'sold-rtm' : 'sold' });
  log(room, `✅ ${p.name} SOLD to ${t.name} for ${money(price)}${via === 'rtm' ? ' (RTM)' : ''}`);
  afterResult(room);
}
function markUnsold(room) {
  const l = room.lot; const p = room.players[l.pid];
  Object.assign(p, { ...FRESH, status: 'unsold', type: l.type, value: l.value || 0, nb: bidsOn(l) });
  room.queue = room.queue.filter((id) => id !== p.id);
  l.stage = 'result';
  l.result = { sold: false, reveal: l.reveal || null };
  record(room, { pid: p.id, team: null, amount: 0, kind: 'unsold' });
  log(room, `❌ ${p.name} UNSOLD`);
  afterResult(room);
}
function rtmClock(room) {
  const l = room.lot;
  Object.assign(l, { total: room.cfg.rtmTime * 1000, paused: false, autoAt: null });
  l.deadline = now() + l.total;
}
// A winner is decided: offer RTM to the previous team when it applies.
function hammer(room, teamId, price) {
  const l = room.lot; const p = room.players[l.pid]; const c = room.cfg;
  const prev = c.rtm && p.prevTeam ? room.teams.find((t) => t.code === p.prevTeam) : null;
  if (prev && prev.id !== teamId && prev.rtmLeft > 0 && !blockReason(room, prev, price, p)) {
    l.stage = 'rtm';
    l.rtm = { team: prev.id, winner: teamId, price, original: price, step: 'ask' };
    rtmClock(room);
    log(room, `🔁 ${team(room, teamId).name} wins ${p.name} at ${money(price)}. ${prev.name} can use RTM`);
    return;
  }
  finalize(room, teamId, price, 'auction');
}
// RTM flow: ask (old team: use?) -> raise (winner: one final raise) -> match (old team: match?).
const RTM = {
  use(room) {
    const l = room.lot;
    if (!room.cfg.rtmRaise) return finalize(room, l.rtm.team, l.rtm.price, 'rtm');
    l.rtm.step = 'raise'; rtmClock(room);
    log(room, `🔁 ${team(room, l.rtm.team).code} uses RTM. ${team(room, l.rtm.winner).code} gets one final raise`);
  },
  decline(room) { const l = room.lot; finalize(room, l.rtm.winner, l.rtm.price, 'auction'); },
  raise(room, amount) {
    const l = room.lot; const p = room.players[l.pid]; const w = team(room, l.rtm.winner); const rt = team(room, l.rtm.team);
    if (!(amount > l.rtm.price)) fail(`Raise above ${money(l.rtm.price)}.`);
    if (amount % 5) fail('Amount must be a multiple of ₹5 L.');
    const why = blockReason(room, w, amount, p);
    if (why) fail(why);
    l.rtm.price = amount;
    record(room, { pid: p.id, team: w.id, amount, kind: 'raise' });
    if (blockReason(room, rt, amount, p)) {
      log(room, `⬆️ ${w.code} raises to ${money(amount)}. ${rt.code} cannot afford to match`);
      return finalize(room, w.id, amount, 'auction');
    }
    l.rtm.step = 'match'; rtmClock(room);
    log(room, `⬆️ ${w.code} raises to ${money(amount)}. ${rt.code} to match?`);
  },
  noRaise(room) { const l = room.lot; finalize(room, l.rtm.team, l.rtm.price, 'rtm'); },
  match(room) {
    const l = room.lot; const p = room.players[l.pid]; const rt = team(room, l.rtm.team);
    const why = blockReason(room, rt, l.rtm.price, p);
    if (why) fail(why);
    finalize(room, rt.id, l.rtm.price, 'rtm');
  },
  expire(room) { if (room.lot.rtm.step === 'raise') RTM.noRaise(room); else RTM.decline(room); },
};

function resolveSealed(room) {
  const l = room.lot; const p = room.players[l.pid];
  const list = Object.entries(l.bids).map(([tid, b]) => ({ team: tid, ...b })).sort((a, b) => b.amount - a.amount || a.at - b.at);
  l.reveal = list.map((b) => ({ team: b.team, amount: b.amount }));
  if (!list.length) return markUnsold(room);
  const price = l.type === 'sealed1' ? list[0].amount : list[1] ? list[1].amount : p.base;
  hammer(room, list[0].team, price);
}
function allSealedIn(room) {
  const l = room.lot; const p = room.players[l.pid];
  return room.teams.every((t) => l.bids[t.id] || l.passes.includes(t.id) || blockReason(room, t, p.base, p));
}
function closeNow(room) {
  const l = room.lot;
  if (l.stage === 'rtm') return RTM.expire(room);
  if (l.type === 'english') { const top = topBid(l); return top ? hammer(room, top.team, top.amount) : markUnsold(room); }
  if (l.type === 'dutch') return markUnsold(room);
  return resolveSealed(room);
}

// ---------------------------------------------------------------- accelerated round
// Teams nominate which of the players still waiting (or unsold) are auctioned; the rest become unsold.
function openNominations(room, max, factor, auto) {
  room.nominations = { max, factor, picks: {}, auto: !!auto };
  if (room.lot) room.lot.deadline = null;
  log(room, auto ? `📝 Accelerated round (automatic after ${room.cfg.accelAfter} sets): teams can nominate up to ${max} players`
    : `📝 Accelerated round: teams can nominate up to ${max} players`);
}
const setOrder = (room) => [...new Set(room.players.map((p) => p.set))];
// The automatic accelerated round starts once the next two players in the queue both come from beyond the first
// cfg.accelAfter sets, so a single player the auctioneer pulls forward does not trigger it.
function accelDue(room) {
  const c = room.cfg;
  if (!c.accelAfter || room.accelDone || room.fillUp || room.nominations || !room.queue.length) return false;
  const order = setOrder(room);
  const beyond = (id) => order.indexOf(room.players[id].set) >= c.accelAfter;
  return beyond(room.queue[0]) && (room.queue.length < 2 || beyond(room.queue[1]));
}
// ---------------------------------------------------------------- strategic breaks
// The break after set N starts once the next two players in the queue both come from beyond set N (like the
// automatic accelerated round). Sets the auction jumped over share one break.
function breakDue(room) {
  const sets = setNums(room.cfg.breakAfter);
  if (!sets.length || room.brk || room.fillUp || !room.queue.length) return [];
  const order = setOrder(room);
  const next = Math.min(...room.queue.slice(0, 2).map((id) => order.indexOf(room.players[id].set) + 1));
  return sets.filter((n) => next > n && !(room.breaksDone || []).includes(n));
}
function startBreak(room, sets) {
  room.breaksDone = [...(room.breaksDone || []), ...sets];
  room.brk = { until: now() + room.cfg.breakMins * 60e3, after: sets[sets.length - 1] };
  if (room.lot) Object.assign(room.lot, { deadline: null, autoAt: null });
  log(room, `☕ Strategic break after set ${room.brk.after}: back in ${room.cfg.breakMins} min`);
}
function endBreak(room) {
  if (!room.brk) fail('There is no break on.');
  room.brk = null;
  log(room, '▶ Break over');
  if (!room.nominations) advance(room);
}

// Move on from a finished lot: a strategic break when one is due, then the next player, or the automatic
// accelerated round when it is due.
function advance(room) {
  const due = breakDue(room);
  if (due.length) startBreak(room, due);
  else if (accelDue(room)) openNominations(room, room.cfg.accelPicks || 8, 1, true);
  else startLot(room);
}

// ---------------------------------------------------------------- English bidding & auto-bid
function englishNext(room) {
  const l = room.lot; const top = topBid(l);
  return top ? top.amount + increment(room, top.amount) : room.players[l.pid].base;
}
function placeBid(room, t, amount, auto, bot) {
  const l = room.lot; const p = room.players[l.pid]; const top = topBid(l);
  if (top && top.team === t.id) fail('You are already the highest bidder.');
  const need = englishNext(room);
  if (!(amount >= need)) fail(`Bid must be at least ${money(need)}.`);
  if (amount % 5) fail('Bid must be a multiple of ₹5 L.');
  const why = blockReason(room, t, amount, p);
  if (why) fail(why);
  l.trail.push({ team: t.id, amount, at: now(), auto: !!auto, bot: !!bot });
  record(room, { pid: p.id, team: t.id, amount, kind: bot ? 'computer bid' : auto ? 'auto-bid' : 'bid' });
  l.deadline = now() + l.total;
  l.autoAt = room.cfg.autoBid ? now() + 1200 : null;
}
function autoBidStep(room) {
  const l = room.lot; const p = room.players[l.pid];
  l.autoAt = null;
  const top = topBid(l); const need = englishNext(room);
  const cands = room.teams.filter((t) => {
    const w = t.wishlist && t.wishlist[p.id];
    return w && w.auto && w.max >= need && (!top || top.team !== t.id) && !blockReason(room, t, need, p);
  });
  if (!cands.length) return false;
  cands.sort((a, b) => b.wishlist[p.id].max - a.wishlist[p.id].max);
  placeBid(room, cands[0], need, true);
  return true;
}

// ---------------------------------------------------------------- pause, timeouts, undo
function pause(room) {
  const l = room.lot;
  if (!l || l.paused) return;
  l.paused = true;
  l.pausedLeft = l.deadline ? Math.max(0, l.deadline - now()) : 0;
}
function resume(room) {
  const l = room.lot;
  if (!l || !l.paused) return;
  l.paused = false; l.timeout = null;
  if (l.deadline) l.deadline = now() + (l.stage === 'result' ? l.total : Math.max(l.pausedLeft, 3000));
  if (l.stage === 'bidding' && l.type === 'english' && room.cfg.autoBid) l.autoAt = now() + 1500;
}
function startTimeout(room, t) {
  const l = room.lot;
  if (!l || l.stage !== 'bidding') fail('Timeouts can be called while a player is up for bidding.');
  if (l.paused) fail('The auction is already paused.');
  if (t.timeoutsLeft <= 0) fail('No timeouts left.');
  t.timeoutsLeft -= 1;
  pause(room);
  l.timeout = { team: t.id, until: now() + room.cfg.timeoutSecs * 1000 };
  log(room, `⏱️ ${t.name} called a ${room.cfg.timeoutSecs}s timeout`);
}
function undoSale(room) {
  const l = room.lot;
  if (!l || l.stage !== 'result') fail('Nothing to undo.');
  const p = room.players[l.pid];
  if (l.result.sold) {
    const t = team(room, p.soldTo);
    t.purse += p.price;
    if (p.via === 'rtm') t.rtmLeft += 1;
  }
  Object.assign(p, FRESH);
  room.queue = [p.id, ...room.queue.filter((id) => id !== p.id)];
  record(room, { pid: p.id, team: null, amount: 0, kind: 'undo-result' });
  log(room, `↩️ Result for ${p.name} undone. Back on the block`);
  startLot(room);
}

// ---------------------------------------------------------------- trades
function executeTrade(room, tr) {
  const A = team(room, tr.from); const B = team(room, tr.to);
  const give = tr.give.map((id) => room.players[id]); const get = tr.get.map((id) => room.players[id]);
  if (give.some((p) => !p || p.soldTo !== A.id) || get.some((p) => !p || p.soldTo !== B.id)) fail('Those players are no longer available for this trade.');
  const check = (T, out, inc) => {
    const sq = squad(room, T).filter((p) => !out.includes(p)).concat(inc);
    if (sq.length > room.cfg.max) fail(`${T.code} would go over the max squad size.`);
    if (sq.filter(isOverseas).length > room.cfg.os) fail(`${T.code} would go over the overseas limit.`);
  };
  check(A, give, get); check(B, get, give);
  const sum = (ps) => ps.reduce((s, p) => s + p.price, 0);
  const aPurse = A.purse + sum(give) - sum(get) - tr.cash; const bPurse = B.purse + sum(get) - sum(give) + tr.cash;
  if (aPurse < 0 || bPurse < 0) fail('A team would go below ₹0 purse.');
  A.purse = aPurse; B.purse = bPurse;
  give.forEach((p) => Object.assign(p, { soldTo: B.id, via: 'trade' }));
  get.forEach((p) => Object.assign(p, { soldTo: A.id, via: 'trade' }));
  const moves = [...give.map((p) => `${p.name} → ${B.code}`), ...get.map((p) => `${p.name} → ${A.code}`)];
  if (tr.cash) moves.push(`${money(Math.abs(tr.cash))} ${tr.cash > 0 ? `${A.code} → ${B.code}` : `${B.code} → ${A.code}`}`);
  log(room, `🤝 Trade done: ${moves.join(', ')}`);
}

// ---------------------------------------------------------------- clock
function tick(room) {
  const l = room.lot; const t = now();
  if (room.phase !== 'live' || !l) return false;
  if (room.brk) { if (t < room.brk.until) return false; endBreak(room); return true; }
  if (l.timeout && t >= l.timeout.until) { log(room, '⏱️ Timeout over'); resume(room); return true; }
  if (l.paused) return false;
  if (l.stage === 'bidding' && l.type === 'english' && l.autoAt && t >= l.autoAt && autoBidStep(room)) return true;
  if (!l.deadline || t < l.deadline) return false;
  if (l.stage === 'result') advance(room);
  else if (l.stage === 'rtm') RTM.expire(room);
  else if (l.type === 'english') closeNow(room);
  else if (l.type === 'dutch') {
    if (l.price <= l.floor) markUnsold(room);
    else { l.price = Math.max(l.floor, l.price - l.step); l.deadline = t + l.total; }
  } else resolveSealed(room);
  return true;
}

module.exports = {
  team, squad, lotPlayer, topBid, log, record, increment, roleCounts, structural, reserve, blockReason, maxBid,
  applyRtm, retainCheck, retainPrice, startLot, finalize, markUnsold, hammer, RTM, resolveSealed, allSealedIn,
  closeNow, englishNext, placeBid, pause, resume, startTimeout, undoSale, executeTrade, tick,
  openNominations, setOrder, accelDue, advance, expectedPrice, breakDue, endBreak,
};
