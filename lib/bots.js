// Computer-controlled teams. Each one values players from their stats (rating.js), what its squad still needs and how
// much purse it has left, then bids, buys, submits sealed bids, decides RTM, nominates in the accelerated round and
// answers trade offers. They act after short human-like pauses, so people in the room can still compete.
const E = require('./engine');
const { TEAM, nominatable } = require('./actions');
const R = require('../public/js/rating');
const { r5, isOverseas, now } = require('./util');

const DESIRED = { Batter: 6, Wicketkeeper: 2, 'All-rounder': 5, Bowler: 7 }; // per 20 players
const memory = new WeakMap(); // room -> what the computer teams are planning (lost on restart, which is fine)
const bots = (room) => room.teams.filter((t) => t.bot);

// A repeatable 0..1 number per text, so a team's opinion of a player does not change between ticks.
function noise(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10007) / 10007;
}

// The most team t would pay for player p, in lakhs (0 = not interested).
function value(room, t, p) {
  const c = room.cfg; const sq = E.squad(room, t);
  const target = Math.max(c.min, Math.round((c.min + c.max) / 2)); // the squad size it plans for
  const full = sq.length >= target;
  // Purse per slot still to fill; once the planned squad is complete, only bargains interest it.
  const perSlot = full ? t.purse / Math.max(2, 2 * (c.max - sq.length)) : t.purse / (target - sq.length);
  const { q } = R.points(p);
  let v = perSlot * (0.08 + (q / 62) ** 2.6) * (full ? 0.5 : 1);
  const want = Math.round(((DESIRED[p.role] || 5) * target) / 20) - sq.filter((x) => x.role === p.role).length;
  const late = sq.length >= target * 0.6; // with most of the squad bought, gaps matter more
  v *= want > 0 ? (late ? 1.35 : 1.2) : want > -2 ? 0.75 : 0.45;
  if (isOverseas(p) && sq.filter(isOverseas).length >= c.os - 1) v *= 0.8;
  const short = c.min - sq.length; // players still needed for the minimum squad
  if (short > 0 && (room.fillUp || room.queue.length <= short * room.teams.length * 1.5)) v = Math.max(v * 1.2, p.base);
  v *= 0.85 + 0.35 * noise(`${room.code}:${t.id}:${p.name}`); // each team rates each player a little differently
  return Math.min(r5(v), Math.floor(E.maxBid(room, t, p) / 5) * 5);
}

function memo(room) {
  let m = memory.get(room);
  if (!m) memory.set(room, m = { lot: null, v: {}, at: {}, nom: null, nomDone: new Set(), trade: {} });
  return m;
}
const when = (m, key, from, min, spread) => (m.at[key] ??= from + min + spread * Math.random());

function english(room, m, l, p, t0, val) {
  const top = E.topBid(l); const need = E.englishNext(room);
  const since = top ? top.at : l.startedAt;
  let pick = null;
  for (const t of bots(room)) {
    if ((top && top.team === t.id) || val(t) < need || E.blockReason(room, t, need, p)) continue;
    const far = need < val(t) * 0.5; // well below what it would pay: bid quickly, sometimes jumping a step or two
    const at = when(m, `${t.id}:${since}`, since, far ? 500 : 900, far ? 700 : 1700);
    if (t0 >= at && (!pick || at < pick.at)) pick = { t, at, far };
  }
  if (!pick) return false;
  const jump = pick.far ? E.increment(room, need) * Math.floor(Math.random() * 3) : 0;
  const amount = Math.min(val(pick.t), need + jump);
  E.placeBid(room, pick.t, E.blockReason(room, pick.t, amount, p) ? need : amount, false, true);
  return true;
}

function dutch(room, m, l, p, t0, val) {
  if (t0 - l.startedAt < 1500) return false;
  const keen = bots(room).filter((t) => val(t) >= l.price && !E.blockReason(room, t, l.price, p));
  if (!keen.length || Math.random() > 0.12) return false; // waits a moment in case the price drops further
  TEAM.buy(room, keen[Math.floor(Math.random() * keen.length)]);
  return true;
}

function sealed(room, m, l, p, t0, val) {
  let acted = false;
  for (const t of bots(room)) {
    if (room.lot !== l || l.stage !== 'bidding') break;
    if (l.bids[t.id] || l.passes.includes(t.id) || m.at[`done:${t.id}`] || t0 < when(m, `s:${t.id}`, l.startedAt, 1000, 2500)) continue;
    m.at[`done:${t.id}`] = 1;
    const v = val(t);
    const amount = l.type === 'sealed1' ? Math.max(p.base, r5(v * 0.82)) : v; // first price: bid under value; Vickrey: bid the true value
    if (v >= p.base && !E.blockReason(room, t, amount, p)) TEAM.sealed(room, t, { amount });
    else TEAM.pass(room, t);
    acted = true;
  }
  return acted;
}

function rtm(room, m, l, p, t0) {
  const r = l.rtm; const t = E.team(room, r.step === 'raise' ? r.winner : r.team);
  if (!t || !t.bot || t0 < when(m, `r:${r.step}:${r.price}`, t0, 1200, 1300)) return false;
  const v = value(room, t, p);
  try {
    if (r.step === 'raise') {
      const step = E.increment(room, r.price);
      const amount = r5(r.price + Math.max(step, (v - r.price) * 0.6));
      if (v > r.price + step && amount <= v) TEAM.rtmRaise(room, t, { amount }); else TEAM.rtmNoRaise(room, t);
    } else if (v * 1.1 >= r.price) { // an old favourite is worth a little more
      if (r.step === 'ask') TEAM.rtmUse(room, t); else TEAM.rtmMatch(room, t);
    } else TEAM.rtmDecline(room, t);
  } catch {
    if (r.step === 'raise') TEAM.rtmNoRaise(room, t); else TEAM.rtmDecline(room, t);
  }
  return true;
}

// Accelerated round: each computer team nominates the players it values most above their base price.
function nominate(room, m) {
  const n = room.nominations;
  if (m.nom !== n) { m.nom = n; m.nomDone = new Set(); }
  let acted = false;
  for (const t of bots(room)) {
    if (m.nomDone.has(t.id)) continue;
    m.nomDone.add(t.id);
    const mine = n.picks[t.id] || [];
    const best = room.players.filter((p) => nominatable(room, p) && !mine.includes(p.id))
      .map((p) => [p, value(room, t, p) - p.base * n.factor]).filter(([, gain]) => gain > 0)
      .sort((a, b) => b[1] - a[1]).slice(0, Math.max(0, n.max - mine.length));
    for (const [p] of best) TEAM.nominate(room, t, { pid: p.id });
    acted = acted || best.length > 0;
  }
  return acted;
}

// Trade offers to a computer team: accepted when what it gets is worth more to it than what it gives up.
function trades(room, m, t0) {
  let acted = false;
  for (const tr of room.trades) {
    const t = E.team(room, tr.to);
    if (tr.status !== 'pending' || !t || !t.bot) continue;
    m.trade[tr.id] ??= t0 + 2000 + 2000 * Math.random();
    if (t0 < m.trade[tr.id]) continue;
    const worth = (ids, keep) => ids.reduce((s, id) => {
      const p = room.players[id];
      return s + (p ? value(room, t, p) * (keep ? 1.1 : 1) - p.price : 0); // value above the price that moves with the player
    }, 0);
    const gain = worth(tr.give, false) - worth(tr.get, true) + tr.cash;
    try {
      if (gain > 0) TEAM.tradeRespond(room, t, { id: tr.id, accept: true });
      else TEAM.tradeRespond(room, t, { id: tr.id, accept: false });
    } catch { TEAM.tradeRespond(room, t, { id: tr.id, accept: false }); }
    acted = true;
  }
  return acted;
}

// Called with the engine's clock (every 200 ms). Returns true when something changed.
function tick(room) {
  if (room.phase === 'lobby' || !room.teams.some((t) => t.bot)) return false;
  const m = memo(room); const t0 = now();
  let changed = false;
  try {
    if (room.nominations) changed = nominate(room, m) || changed;
    if (room.tradesOpen) changed = trades(room, m, t0) || changed;
    const l = room.lot;
    if (room.phase !== 'live' || !l || l.paused || l.stage === 'result' || room.nominations) return changed;
    const key = `${l.pid}:${l.startedAt}`;
    if (m.lot !== key) { m.lot = key; m.v = {}; m.at = {}; }
    const p = room.players[l.pid];
    const val = (t) => (m.v[t.id] ??= value(room, t, p));
    if (l.stage === 'rtm') return rtm(room, m, l, p, t0) || changed;
    if (l.type === 'english') return english(room, m, l, p, t0, val) || changed;
    if (l.type === 'dutch') return dutch(room, m, l, p, t0, val) || changed;
    return sealed(room, m, l, p, t0, val) || changed;
  } catch (e) {
    if (/TypeError|ReferenceError/.test(e.name)) console.error('bots', room.code, e);
    return true; // a rule stopped the move (the lot may have changed meanwhile); send the latest state anyway
  }
}

module.exports = { tick, value };
