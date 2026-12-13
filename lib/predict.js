// Prediction game: anyone in the room can guess who buys each of the next few players and for how much. Guesses lock
// when the player comes up. Points are worked out from the results each time, so undoing a sale undoes its points.
const { fail, str, money } = require('./util');

const OPEN = 3;             // players ahead in the queue that can be predicted
const MAX_PER_PLAYER = 400; // guesses per player
const UID = /^[a-z0-9]{8,32}$/i;

// The players people can predict now: the next few in the queue, not the one on the block.
function openFor(room) {
  const l = room.lot; const busy = l && l.stage !== 'result' ? l.pid : null;
  return room.phase === 'live' ? room.queue.filter((id) => id !== busy).slice(0, OPEN) : [];
}
function predict(room, sd, msg) {
  if (room.phase !== 'live') fail('Predictions open once the auction starts.');
  if (!sd.uid) fail('Reload the page to make predictions.');
  const pid = +msg.pid; const p = room.players[pid];
  if (!p || !openFor(room).includes(pid)) fail('Predictions for this player are closed.');
  const team = msg.team === 'unsold' ? 'unsold' : room.teams.some((t) => t.id === msg.team) ? msg.team : null;
  if (!team) fail('Pick a team, or unsold.');
  const price = team === 'unsold' ? 0 : Math.round(+msg.price || 0);
  if (team !== 'unsold' && !(price >= p.base)) fail(`Guess at least the base price, ${money(p.base)}.`);
  if (price % 5) fail('Use a multiple of ₹5 L.');
  room.preds = room.preds || {}; room.predNames = room.predNames || {};
  const guesses = room.preds[pid] || (room.preds[pid] = {});
  if (!guesses[sd.uid] && Object.keys(guesses).length >= MAX_PER_PLAYER) fail('Too many guesses for this player.');
  guesses[sd.uid] = [team, price];
  room.predNames[sd.uid] = str(msg.name, 24) || sd.name || `Guest ${sd.uid.slice(-3).toUpperCase()}`;
  return {};
}

// Points for one guess: 3 for the right buyer (or for calling unsold), plus up to 3 for the price (within 10%, 25%, 50%).
function points(guess, p) {
  const [team, price] = guess;
  if (p.status === 'unsold') return team === 'unsold' ? 3 : 0;
  if (p.status !== 'sold' || team === 'unsold' || !p.price) return 0;
  const off = Math.abs(price - p.price) / p.price;
  return (team === p.soldTo ? 3 : 0) + (off <= 0.1 ? 3 : off <= 0.25 ? 2 : off <= 0.5 ? 1 : 0);
}
// Everyone's score: uid -> { name, pts, n (guesses scored), best (guesses worth 5 or more) }.
function scores(room) {
  const out = new Map();
  const l = room.lot; const busy = l && l.stage !== 'result' ? l.pid : null;
  for (const [pid, guesses] of Object.entries(room.preds || {})) {
    const p = room.players[pid];
    if (!p || +pid === busy || !['sold', 'unsold'].includes(p.status)) continue;
    for (const [uid, g] of Object.entries(guesses)) {
      const s = out.get(uid) || { name: (room.predNames || {})[uid] || 'Guest', pts: 0, n: 0, best: 0 };
      const pt = points(g, p);
      s.pts += pt; s.n++; if (pt >= 5) s.best++;
      out.set(uid, s);
    }
  }
  return out;
}

// Rebuild guesses from a backup file, keeping only well-formed ones.
function clean(room, d) {
  const preds = {}; const names = {}; let n = 0;
  const teams = new Set(room.teams.map((t) => t.id));
  for (const [pid, guesses] of Object.entries(d.preds && typeof d.preds === 'object' ? d.preds : {})) {
    if (!room.players[pid] || !guesses || typeof guesses !== 'object') continue;
    for (const [uid, g] of Object.entries(guesses)) {
      if (n >= 50000 || !UID.test(uid) || !Array.isArray(g) || !(g[0] === 'unsold' || teams.has(g[0]))) continue;
      (preds[pid] = preds[pid] || {})[uid] = [g[0], Math.max(0, Math.round(+g[1]) || 0)]; n++;
    }
  }
  for (const [uid, name] of Object.entries(d.predNames && typeof d.predNames === 'object' ? d.predNames : {})) if (UID.test(uid)) names[uid] = str(name, 24) || 'Guest';
  return { preds, predNames: names };
}

module.exports = { predict, scores, openFor, points, clean, UID };
