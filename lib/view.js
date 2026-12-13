// Builds what each connected person is allowed to see.
// The shared part is computed once per change; secrets are added per socket.
// Player details that rarely change (the catalog) go out separately from the live state, which only carries
// [id, status, soldTo, price, via, type, value, sale, nb] for players who are no longer plain "pending".
const { now, TYPES, ROLES } = require('./util');
const E = require('./engine');
const POOL = require('./pool');
const RULES = require('./rules');
const PRED = require('./predict');

function shared(room, online, viewers) {
  const t = now();
  const p = E.lotPlayer(room);
  let lot = null;
  if (room.lot) {
    const l = room.lot;
    lot = {
      pid: l.pid, type: l.type, stage: l.stage, paused: l.paused, total: l.total,
      left: l.paused ? l.pausedLeft : l.deadline ? Math.max(0, l.deadline - t) : null,
      trail: l.trail, price: l.price, floor: l.floor, start: l.start, step: l.step,
      rtm: l.rtm || null, result: l.result || null, passes: l.passes, submitted: Object.keys(l.bids), value: l.value || 0,
      timeout: l.timeout ? { team: l.timeout.team, left: Math.max(0, l.timeout.until - t) } : null,
      next: null, block: null, rtmBlock: null,
    };
    if (l.stage === 'bidding') {
      const price = l.type === 'english' ? E.englishNext(room) : l.type === 'dutch' ? l.price : p.base;
      if (l.type === 'english') { lot.next = price; lot.step = E.increment(room, price); }
      lot.block = Object.fromEntries(room.teams.map((tm) => [tm.id, E.blockReason(room, tm, price, p)]));
    }
    if (l.stage === 'rtm') {
      const r = l.rtm;
      lot.rtmBlock = { team: E.blockReason(room, E.team(room, r.team), r.price, p), raiseStep: E.increment(room, r.price) };
    }
  }
  const onBlock = p && room.lot.stage !== 'result' ? p : null;
  const base = {
    code: room.code, title: room.title, cfg: room.cfg, types: TYPES, roles: ROLES, phase: room.phase,
    private: !!room.viewPassHash, fillUp: !!room.fillUp, tradesOpen: !!room.tradesOpen,
    teams: room.teams.map((tm) => ({
      id: tm.id, name: tm.name, code: tm.code, color: tm.color, purse: tm.purse, rtmLeft: tm.rtmLeft,
      timeoutsLeft: tm.timeoutsLeft, owners: tm.owners || [], claimed: !!tm.token, hasPin: !!tm.pinHash,
      online: online[tm.id] || 0, maxBid: E.maxBid(room, tm, onBlock), bot: !!tm.bot, logo: tm.logo || '',
    })),
    pools: room.phase === 'lobby' ? POOL.INFO : null, pool: room.pool || null, accel: accelInfo(room),
    rulesInfo: room.phase === 'lobby' ? RULES.INFO : null, rules: room.rules || null, seasonNo: room.seasonNo || 1, carried: !!room.carried,
    practice: !!room.practice, nextRoom: room.nextRoom || null, season: room.season || null,
    brk: room.brk ? { left: Math.max(0, room.brk.until - t), after: room.brk.after } : null,
    catRev: room.catRev || 0, pdyn: dynamic(room), queue: room.queue, lot,
    log: room.log.slice(0, 80), chat: room.chat.slice(-80), viewers, bidCount: room.bids.length, serverNow: t,
  };
  // Prediction game: who can be predicted, how many guesses each has, and the top 10. Everyone's score is kept
  // (not sent) for forSocket.
  const scores = PRED.scores(room);
  const open = PRED.openFor(room);
  const ranked = [...scores.entries()].sort(([, a], [, b]) => b.pts - a.pts || b.best - a.best || a.n - b.n);
  const rank = new Map(); // uid -> place (equal points share a place)
  ranked.forEach(([uid, x], i) => rank.set(uid, i && x.pts === ranked[i - 1][1].pts ? rank.get(ranked[i - 1][0]) : i + 1));
  base.predict = { open, counts: Object.fromEntries(open.map((id) => [id, Object.keys((room.preds || {})[id] || {}).length])), board: ranked.slice(0, 10).map(([, x]) => x), players: scores.size };
  Object.defineProperty(base, 'scores', { value: { scores, rank } }); // not enumerable: stays out of what is sent
  return base;
}

// Where the auction is among the sets, for the automatic accelerated round.
function accelInfo(room) {
  const order = E.setOrder(room);
  const p = room.queue.length ? room.players[room.queue[0]] : null;
  return { after: room.cfg.accelAfter || 0, done: !!room.accelDone, sets: order.length, nextSet: p ? order.indexOf(p.set) + 1 : 0 };
}

const DYN = ['status', 'soldTo', 'price', 'via', 'type', 'value', 'sale', 'nb'];
function dynamic(room) {
  return room.players.filter((p) => p.status !== 'pending' || p.soldTo || p.price || p.via || p.type).map((p) => [p.id, ...DYN.map((k) => p[k])]);
}
function catalog(room) {
  return { rev: room.catRev || 0, players: room.players.map((p) => { const o = { ...p }; for (const k of DYN) delete o[k]; return o; }) };
}

function forSocket(base, room, sd) {
  const host = sd.role === 'host';
  const mine = sd.teamId || null; // a team owner's team, or the team the auctioneer plays
  const t = mine ? E.team(room, mine) : null;
  const v = { ...base, role: sd.role, teamId: mine, wishlist: t ? t.wishlist || {} : null };
  v.huddle = mine ? ((room.huddles || {})[mine] || []).slice(-60) : null;
  const sc = sd.uid && base.scores.scores.get(sd.uid);
  v.myPreds = sd.uid ? Object.fromEntries(base.predict.open.map((id) => [id, ((room.preds || {})[id] || {})[sd.uid]]).filter(([, g]) => g)) : {};
  v.myScore = sc ? { pts: sc.pts, n: sc.n, rank: base.scores.rank.get(sd.uid) } : null;
  if (host) v.hostKey = room.hostKey;
  if (base.lot) v.lot = { ...base.lot, myBid: mine && room.lot.bids[mine] ? room.lot.bids[mine].amount : null };
  const n = room.nominations;
  if (n) {
    const counts = {};
    for (const ids of Object.values(n.picks)) for (const id of ids) counts[id] = (counts[id] || 0) + 1;
    // Ready: teams that picked someone, plus computer teams, which decide straight away (and may pass if nobody is worth it to them).
    const ready = room.teams.filter((x) => x.bot || (n.picks[x.id] || []).length).length;
    v.nominations = { max: n.max, factor: n.factor, counts, mine: (mine && n.picks[mine]) || [], teamsDone: ready };
    if (host) v.nominations.picks = n.picks;
  } else v.nominations = null;
  v.trades = room.trades.filter((tr) => host || tr.status === 'accepted' || tr.from === mine || tr.to === mine).slice(-60);
  return v;
}

module.exports = { shared, forSocket, catalog, DYN };
