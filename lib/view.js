// Builds what each connected person is allowed to see.
// The shared part is computed once per change; secrets are added per socket.
// Player details that rarely change (the catalog) go out separately from the live state, which only carries
// [id, status, soldTo, price, via, type] for players who are no longer plain "pending".
const { now, TYPES, ROLES } = require('./util');
const E = require('./engine');
const POOL = require('./pool');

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
      rtm: l.rtm || null, result: l.result || null, passes: l.passes, submitted: Object.keys(l.bids),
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
  return {
    code: room.code, title: room.title, cfg: room.cfg, types: TYPES, roles: ROLES, phase: room.phase,
    private: !!room.viewPassHash, fillUp: !!room.fillUp, tradesOpen: !!room.tradesOpen,
    teams: room.teams.map((tm) => ({
      id: tm.id, name: tm.name, code: tm.code, color: tm.color, purse: tm.purse, rtmLeft: tm.rtmLeft,
      timeoutsLeft: tm.timeoutsLeft, owners: tm.owners || [], claimed: !!tm.token, hasPin: !!tm.pinHash,
      online: online[tm.id] || 0, maxBid: E.maxBid(room, tm, onBlock), bot: !!tm.bot,
    })),
    pools: room.phase === 'lobby' ? POOL.INFO : null, pool: room.pool || null, accel: accelInfo(room),
    catRev: room.catRev || 0, pdyn: dynamic(room), queue: room.queue, lot,
    log: room.log.slice(0, 80), chat: room.chat.slice(-80), viewers, bidCount: room.bids.length, serverNow: t,
  };
}

// Where the auction is among the sets, for the automatic accelerated round.
function accelInfo(room) {
  const order = E.setOrder(room);
  const p = room.queue.length ? room.players[room.queue[0]] : null;
  return { after: room.cfg.accelAfter || 0, done: !!room.accelDone, sets: order.length, nextSet: p ? order.indexOf(p.set) + 1 : 0 };
}

const DYN = ['status', 'soldTo', 'price', 'via', 'type'];
function dynamic(room) {
  return room.players.filter((p) => p.status !== 'pending' || p.soldTo || p.price || p.via || p.type).map((p) => [p.id, ...DYN.map((k) => p[k])]);
}
function catalog(room) {
  return { rev: room.catRev || 0, players: room.players.map((p) => { const o = { ...p }; for (const k of DYN) delete o[k]; return o; }) };
}

function forSocket(base, room, sd) {
  const host = sd.role === 'host';
  const mine = sd.role === 'team' ? sd.teamId : null;
  const t = mine ? E.team(room, mine) : null;
  const v = { ...base, role: sd.role, teamId: mine, wishlist: t ? t.wishlist || {} : null };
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
