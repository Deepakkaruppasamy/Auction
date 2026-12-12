// Cricket Auction server — Express + Socket.IO, no database.
// Rooms live in memory and are also written to data/rooms.json so a restart
// on the same disk does not lose them. All money is in lakhs (100 L = 1 Cr).

const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { Server } = require('socket.io');
const SAMPLE = require('./sample');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 5e6 });
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.send('ok'));

// ---------------------------------------------------------------- storage
const DATA_FILE = path.join(__dirname, 'data', 'rooms.json');
const rooms = new Map();
let dirty = false;
try {
  for (const r of JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))) rooms.set(r.code, r);
  console.log(`Loaded ${rooms.size} room(s)`);
} catch { /* first run */ }
setInterval(() => {
  if (!dirty) return;
  dirty = false;
  const week = Date.now() - 7 * 864e5;
  for (const [c, r] of rooms) if ((r.touched || 0) < week) rooms.delete(c);
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFile(DATA_FILE, JSON.stringify([...rooms.values()]), () => {});
}, 5000);

// ---------------------------------------------------------------- helpers
const TYPES = {
  english: 'English (rising bids)',
  dutch: 'Dutch (falling price)',
  sealed1: 'Sealed bid — highest pays own bid',
  sealed2: 'Sealed bid (Vickrey) — highest pays 2nd price',
};
const DEFAULT_CFG = {
  purse: 12000, min: 18, max: 25, os: 8, minBase: 20,
  type: 'english', timer: 15, sealedTime: 30, dutchMult: 5, dutchSteps: 12, dutchTick: 2,
  rtm: true, rtmCards: 2, rtmTime: 15, autoNext: 5, shuffle: false,
};
const now = () => Date.now();
const r5 = (n) => Math.max(5, Math.round(n / 5) * 5);
const token = () => crypto.randomBytes(12).toString('hex');
const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`);
const increment = (l) => (l < 100 ? 5 : l < 200 ? 10 : l < 500 ? 20 : 25);
const isOverseas = (p) => p.country.trim().toLowerCase() !== 'india';
const fail = (msg) => { throw new Error(msg); };

function newCode() {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let c;
  do c = Array.from({ length: 5 }, () => A[crypto.randomInt(A.length)]).join('');
  while (rooms.has(c));
  return c;
}
function splitCSV(line) {
  const out = []; let cur = ''; let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}
function parseTeams(text, cfg, old = []) {
  const teams = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 20).map((l, i) => {
    const [name, code, color] = splitCSV(l);
    const c = (code || name.slice(0, 3)).toUpperCase().slice(0, 5);
    const prev = old.find((t) => t.code === c);
    return {
      id: 't' + i, name: name.slice(0, 40), code: c, color: /^#[0-9a-f]{3,8}$/i.test(color) ? color : '#888888',
      purse: cfg.purse, rtmLeft: cfg.rtm ? cfg.rtmCards : 0,
      token: prev ? prev.token : null, owner: prev ? prev.owner : null,
    };
  });
  if (teams.length < 2) fail('Add at least 2 teams.');
  if (new Set(teams.map((t) => t.code)).size !== teams.length) fail('Team short codes must be unique.');
  return teams;
}
function parsePlayers(text) {
  const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines[0] && /^name\s*,/i.test(lines[0])) lines.shift();
  const players = lines.slice(0, 2000).map((l) => splitCSV(l)).filter((c) => c[0]).map(([name, role, country, base, set, prevTeam], i) => ({
    id: i, name: name.slice(0, 60), role: role || 'Batter', country: country || 'India',
    base: r5(parseInt(base, 10) || 20), set: set || 'General', prevTeam: (prevTeam || '').toUpperCase(),
    status: 'pending', soldTo: null, price: 0, via: null,
  }));
  if (!players.length) fail('Add at least one player.');
  return players;
}
function createRoom(title) {
  const cfg = { ...DEFAULT_CFG };
  const room = {
    code: newCode(), hostKey: token(), title: String(title || 'Cricket Auction').slice(0, 60),
    cfg, teams: parseTeams(SAMPLE.TEAMS, cfg), players: parsePlayers(SAMPLE.PLAYERS),
    queue: [], phase: 'lobby', lot: null, log: [], chat: [], touched: now(),
  };
  rooms.set(room.code, room);
  return room;
}

// ---------------------------------------------------------------- rules
const team = (room, id) => room.teams.find((t) => t.id === id);
const squad = (room, t) => room.players.filter((p) => p.soldTo === t.id);
const lotPlayer = (room) => room.lot && room.players[room.lot.pid];
const log = (room, text) => { room.log.unshift({ at: now(), text }); room.log.length = Math.min(room.log.length, 300); };

// Why a team cannot pay `price` for `player` ('' = it can).
function blockReason(room, t, price, player) {
  const sq = squad(room, t);
  if (sq.length >= room.cfg.max) return 'Squad full';
  if (isOverseas(player) && sq.filter(isOverseas).length >= room.cfg.os) return 'Overseas limit';
  const stillNeeded = Math.max(0, room.cfg.min - (sq.length + 1));
  if (price + stillNeeded * room.cfg.minBase > t.purse) return 'Not enough purse';
  return '';
}
function englishNext(room) {
  const l = room.lot;
  const top = l.trail[l.trail.length - 1];
  return top ? top.amount + increment(top.amount) : room.players[l.pid].base;
}

function startLot(room) {
  if (!room.queue.length) {
    room.lot = null; room.phase = 'done';
    log(room, '🏁 Auction complete');
    return;
  }
  const pid = room.queue[0];
  const p = room.players[pid];
  const c = room.cfg;
  const t = now();
  const lot = { pid, type: c.type, stage: 'bidding', paused: false, pausedLeft: 0, startedAt: t, trail: [], bids: {}, passes: [] };
  if (c.type === 'english') { lot.total = c.timer * 1000; lot.deadline = t + lot.total; }
  if (c.type === 'dutch') {
    lot.start = r5(p.base * c.dutchMult); lot.price = lot.start; lot.floor = p.base;
    lot.step = r5((lot.start - lot.floor) / Math.max(1, c.dutchSteps));
    lot.total = c.dutchTick * 1000; lot.deadline = t + lot.total;
  }
  if (c.type.startsWith('sealed')) { lot.total = c.sealedTime * 1000; lot.deadline = t + lot.total; }
  room.lot = lot;
}

function finalize(room, teamId, price, via) {
  const l = room.lot; const p = room.players[l.pid]; const t = team(room, teamId);
  p.status = 'sold'; p.soldTo = t.id; p.price = price; p.via = via; p.type = l.type;
  t.purse -= price;
  if (via === 'rtm') t.rtmLeft -= 1;
  room.queue = room.queue.filter((id) => id !== p.id);
  l.stage = 'result';
  l.result = { sold: true, team: t.id, price, via, reveal: l.reveal || null };
  log(room, `✅ ${p.name} SOLD to ${t.name} for ${money(price)}${via === 'rtm' ? ' (RTM)' : ''}`);
  afterResult(room);
}
function markUnsold(room) {
  const l = room.lot; const p = room.players[l.pid];
  p.status = 'unsold'; p.soldTo = null; p.price = 0; p.via = null;
  room.queue = room.queue.filter((id) => id !== p.id);
  l.stage = 'result';
  l.result = { sold: false, reveal: l.reveal || null };
  log(room, `❌ ${p.name} UNSOLD`);
  afterResult(room);
}
function afterResult(room) {
  const l = room.lot;
  l.deadline = room.cfg.autoNext > 0 ? now() + room.cfg.autoNext * 1000 : null;
  l.total = room.cfg.autoNext * 1000;
  l.paused = false;
}
// Winner decided — offer RTM to the player's previous team if it applies.
function hammer(room, teamId, price) {
  const l = room.lot; const p = room.players[l.pid]; const c = room.cfg;
  const prev = c.rtm && p.prevTeam && room.teams.find((t) => t.code === p.prevTeam);
  if (prev && prev.id !== teamId && prev.rtmLeft > 0 && !blockReason(room, prev, price, p)) {
    l.stage = 'rtm';
    l.rtm = { team: prev.id, price, winner: teamId };
    l.total = c.rtmTime * 1000; l.deadline = now() + l.total; l.paused = false;
    log(room, `🔁 ${team(room, teamId).name} wins ${p.name} at ${money(price)} — ${prev.name} can use RTM`);
    return;
  }
  finalize(room, teamId, price, 'auction');
}
function resolveSealed(room) {
  const l = room.lot; const p = room.players[l.pid];
  const list = Object.entries(l.bids).map(([tid, b]) => ({ team: tid, ...b })).sort((a, b) => b.amount - a.amount || a.at - b.at);
  l.reveal = list.map((b) => ({ team: b.team, amount: b.amount }));
  if (!list.length) return markUnsold(room);
  const price = l.type === 'sealed1' ? list[0].amount : (list[1] ? list[1].amount : p.base);
  hammer(room, list[0].team, price);
}
function closeNow(room) {
  const l = room.lot;
  if (l.stage === 'rtm') return finalize(room, l.rtm.winner, l.rtm.price, 'auction');
  if (l.type === 'english') {
    const top = l.trail[l.trail.length - 1];
    return top ? hammer(room, top.team, top.amount) : markUnsold(room);
  }
  if (l.type === 'dutch') return markUnsold(room);
  return resolveSealed(room);
}
function allSealedIn(room) {
  const l = room.lot; const p = room.players[l.pid];
  return room.teams.every((t) => l.bids[t.id] || l.passes.includes(t.id) || blockReason(room, t, p.base, p));
}

// ---------------------------------------------------------------- tick
setInterval(() => {
  const t = now();
  for (const room of rooms.values()) {
    const l = room.lot;
    if (room.phase !== 'live' || !l || l.paused || !l.deadline || t < l.deadline) continue;
    if (l.stage === 'result') startLot(room);
    else if (l.stage === 'rtm') finalize(room, l.rtm.winner, l.rtm.price, 'auction');
    else if (l.type === 'english') closeNow(room);
    else if (l.type === 'dutch') {
      if (l.price <= l.floor) markUnsold(room);
      else { l.price = Math.max(l.floor, l.price - l.step); l.deadline = t + l.total; }
    } else resolveSealed(room);
    changed(room);
  }
}, 200);

// ---------------------------------------------------------------- actions
function teamFor(room, actor, msg) {
  const id = actor.role === 'host' ? msg.teamId : actor.teamId;
  const t = team(room, id);
  if (!t) fail('Not a team.');
  return t;
}
function needLot(room, stage) {
  if (room.phase !== 'live' || !room.lot) fail('No player up for auction.');
  if (stage && room.lot.stage !== stage) fail('Not possible right now.');
  if (room.lot.paused) fail('Auction is paused.');
  return room.lot;
}

const TEAM_ACTIONS = {
  bid(room, t, msg) {
    const l = needLot(room, 'bidding');
    if (l.type !== 'english') fail('Not an English auction.');
    const top = l.trail[l.trail.length - 1];
    if (top && top.team === t.id) fail('You are already the highest bidder.');
    const need = englishNext(room);
    const amount = msg.amount ? Math.round(+msg.amount) : need;
    if (!(amount >= need)) fail(`Bid must be at least ${money(need)}.`);
    if (amount % 5) fail('Bid must be a multiple of ₹5 L.');
    const why = blockReason(room, t, amount, lotPlayer(room));
    if (why) fail(why);
    l.trail.push({ team: t.id, amount, at: now() });
    l.deadline = now() + l.total;
  },
  buy(room, t) {
    const l = needLot(room, 'bidding');
    if (l.type !== 'dutch') fail('Not a Dutch auction.');
    const why = blockReason(room, t, l.price, lotPlayer(room));
    if (why) fail(why);
    hammer(room, t.id, l.price);
  },
  sealed(room, t, msg) {
    const l = needLot(room, 'bidding');
    if (!l.type.startsWith('sealed')) fail('Not a sealed-bid auction.');
    const p = lotPlayer(room);
    const amount = Math.round(+msg.amount);
    if (!(amount >= p.base)) fail(`Bid at least the base price ${money(p.base)}.`);
    if (amount % 5) fail('Bid must be a multiple of ₹5 L.');
    const why = blockReason(room, t, amount, p);
    if (why) fail(why);
    l.bids[t.id] = { amount, at: now() };
    l.passes = l.passes.filter((x) => x !== t.id);
    if (allSealedIn(room)) resolveSealed(room);
  },
  pass(room, t) {
    const l = needLot(room, 'bidding');
    if (!l.type.startsWith('sealed')) fail('Not a sealed-bid auction.');
    delete l.bids[t.id];
    if (!l.passes.includes(t.id)) l.passes.push(t.id);
    if (allSealedIn(room)) resolveSealed(room);
  },
  rtmUse(room, t) {
    const l = needLot(room, 'rtm');
    if (l.rtm.team !== t.id) fail('This RTM is not yours.');
    finalize(room, t.id, l.rtm.price, 'rtm');
  },
  rtmDecline(room, t) {
    const l = needLot(room, 'rtm');
    if (l.rtm.team !== t.id) fail('This RTM is not yours.');
    finalize(room, l.rtm.winner, l.rtm.price, 'auction');
  },
};

const HOST_ACTIONS = {
  setup(room, msg) {
    if (room.phase !== 'lobby') fail('Setup can only change before the auction starts.');
    const c = { ...room.cfg };
    const num = (k, lo, hi) => { if (msg.cfg[k] !== undefined) c[k] = Math.min(hi, Math.max(lo, Math.round(+msg.cfg[k]) || lo)); };
    num('purse', 100, 1e6); num('min', 1, 50); num('max', 1, 50); num('os', 0, 50); num('minBase', 5, 1e4);
    num('timer', 5, 300); num('sealedTime', 5, 600); num('dutchMult', 2, 50); num('dutchSteps', 2, 100); num('dutchTick', 1, 30);
    num('rtmCards', 0, 10); num('rtmTime', 5, 120); num('autoNext', 0, 60);
    c.rtm = !!msg.cfg.rtm; c.shuffle = !!msg.cfg.shuffle;
    if (TYPES[msg.cfg.type]) c.type = msg.cfg.type;
    if (c.min > c.max) fail('Min squad size cannot be more than max squad size.');
    const teams = parseTeams(msg.teams, c, room.teams);
    const players = parsePlayers(msg.players);
    room.cfg = c; room.teams = teams; room.players = players;
    if (msg.title) room.title = String(msg.title).slice(0, 60);
    log(room, `⚙️ Setup saved: ${teams.length} teams, ${players.length} players`);
  },
  retain(room, msg) {
    if (room.phase !== 'lobby') fail('Retentions happen before the auction starts.');
    const p = room.players[msg.pid]; const t = team(room, msg.teamId);
    if (!p || p.status !== 'pending' || !t) fail('Pick a player and a team.');
    const price = r5(+msg.price || p.base);
    if (price > t.purse) fail('Not enough purse.');
    const sq = squad(room, t);
    if (sq.length >= room.cfg.max) fail('Squad full.');
    if (isOverseas(p) && sq.filter(isOverseas).length >= room.cfg.os) fail('Overseas limit reached.');
    Object.assign(p, { status: 'retained', soldTo: t.id, price, via: 'retention' });
    t.purse -= price;
    log(room, `📌 ${t.name} retained ${p.name} for ${money(price)}`);
  },
  revert(room, msg) {
    const p = room.players[msg.pid];
    if (!p || !['sold', 'retained'].includes(p.status)) fail('Only sold or retained players can be reverted.');
    if (room.lot && room.lot.pid === p.id && room.lot.stage !== 'result') fail('Player is on the block.');
    const t = team(room, p.soldTo);
    t.purse += p.price;
    if (p.via === 'rtm') t.rtmLeft += 1;
    log(room, `↩️ ${p.name} returned from ${t.name} (${money(p.price)} refunded)`);
    Object.assign(p, { status: 'pending', soldTo: null, price: 0, via: null });
    if (room.phase !== 'lobby') {
      room.queue.push(p.id);
      if (room.phase === 'done') { room.phase = 'live'; startLot(room); }
    }
  },
  start(room) {
    if (room.phase !== 'lobby') fail('Already started.');
    let pending = room.players.filter((p) => p.status === 'pending');
    if (!pending.length) fail('No players left to auction.');
    if (room.cfg.shuffle) {
      const order = [...new Set(pending.map((p) => p.set))];
      pending = order.flatMap((s) => pending.filter((p) => p.set === s).sort(() => Math.random() - 0.5));
    }
    room.queue = pending.map((p) => p.id);
    room.phase = 'live';
    log(room, '🔨 Auction started');
    startLot(room);
  },
  pause(room) {
    const l = room.lot; if (!l || l.paused) return;
    l.paused = true; l.pausedLeft = l.deadline ? Math.max(0, l.deadline - now()) : 0;
  },
  resume(room) {
    const l = room.lot; if (!l || !l.paused) return;
    l.paused = false;
    if (l.deadline) l.deadline = now() + (l.stage === 'result' ? l.total : l.pausedLeft);
  },
  undo(room) {
    const l = needLot(room, 'bidding');
    if (l.type !== 'english' || !l.trail.length) fail('Nothing to undo.');
    l.trail.pop(); l.deadline = now() + l.total;
  },
  close(room) { needLot(room); if (room.lot.stage === 'result') fail('Already decided.'); closeNow(room); },
  unsold(room) { needLot(room, 'bidding'); markUnsold(room); },
  skip(room) {
    const l = needLot(room, 'bidding');
    room.queue = room.queue.filter((id) => id !== l.pid).concat(l.pid);
    startLot(room);
  },
  restart(room) { needLot(room, 'bidding'); startLot(room); },
  next(room) {
    if (room.phase !== 'live') fail('Auction is not running.');
    if (room.lot && room.lot.stage !== 'result') fail('Finish the current player first.');
    startLot(room);
  },
  setType(room, msg) {
    if (!TYPES[msg.auctionType]) fail('Unknown auction type.');
    room.cfg.type = msg.auctionType;
    log(room, `🔀 Auction type: ${TYPES[msg.auctionType]}`);
  },
  pickNext(room, msg) {
    const id = +msg.pid;
    if (!room.queue.includes(id)) fail('Player is not in the queue.');
    const onBlock = room.lot && room.lot.stage !== 'result' ? room.lot.pid : null;
    if (id === onBlock) return;
    room.queue = room.queue.filter((x) => x !== id);
    room.queue.splice(onBlock === null ? 0 : 1, 0, id);
  },
  requeue(room, msg) {
    const factor = Math.min(1, Math.max(0.1, +msg.factor || 1));
    const ids = room.players.filter((p) => p.status === 'unsold').map((p) => p.id);
    if (!ids.length) fail('No unsold players.');
    for (const id of ids) {
      const p = room.players[id];
      p.status = 'pending';
      p.base = Math.max(room.cfg.minBase, r5(p.base * factor));
    }
    room.queue.push(...ids);
    log(room, `♻️ ${ids.length} unsold player(s) back in the auction${factor < 1 ? ` at ${Math.round(factor * 100)}% base` : ''}`);
    if (room.phase === 'done') { room.phase = 'live'; startLot(room); }
  },
  end(room) {
    if (room.lot && room.lot.stage !== 'result') room.players[room.lot.pid].status = 'pending';
    room.lot = null; room.phase = 'done';
    log(room, '🏁 Auction ended by the auctioneer');
  },
  release(room, msg) {
    const t = team(room, msg.teamId); if (!t) fail('No such team.');
    t.token = null; t.owner = null;
    for (const s of socketsIn(room)) if (s.data.teamId === t.id) Object.assign(s.data, { role: 'viewer', teamId: null });
  },
  adjust(room, msg) {
    const t = team(room, msg.teamId); if (!t) fail('No such team.');
    const d = Math.round(+msg.delta || 0);
    t.purse += d;
    log(room, `💰 ${t.name} purse adjusted by ${d >= 0 ? '+' : '-'}${money(Math.abs(d))}`);
  },
  restore(room, msg) {
    const d = msg.data;
    if (!d || !Array.isArray(d.teams) || !Array.isArray(d.players) || !d.cfg) fail('Not a valid backup file.');
    Object.assign(room, {
      title: d.title || room.title, cfg: { ...DEFAULT_CFG, ...d.cfg },
      teams: d.teams.map((t) => ({ ...t, token: null, owner: null })), players: d.players,
      queue: d.queue || [], phase: d.phase || 'lobby', lot: d.lot || null, log: d.log || [],
    });
    if (room.lot) { room.lot.paused = true; room.lot.pausedLeft = room.lot.total || 0; }
    for (const s of socketsIn(room)) if (s.data.role === 'team') Object.assign(s.data, { role: 'viewer', teamId: null });
    log(room, '📂 Auction restored from backup (paused)');
  },
};

// ---------------------------------------------------------------- views
function socketsIn(room) {
  const ids = io.sockets.adapter.rooms.get(room.code) || new Set();
  return [...ids].map((id) => io.sockets.sockets.get(id)).filter(Boolean);
}
function view(room, sd) {
  const t = now();
  const online = {};
  for (const s of socketsIn(room)) if (s.data.teamId) online[s.data.teamId] = true;
  let lot = null;
  if (room.lot) {
    const l = room.lot; const p = room.players[l.pid];
    const left = l.paused ? l.pausedLeft : l.deadline ? Math.max(0, l.deadline - t) : null;
    lot = {
      pid: l.pid, type: l.type, stage: l.stage, paused: l.paused, left, total: l.total,
      trail: l.trail, price: l.price, floor: l.floor, start: l.start, step: l.step,
      rtm: l.rtm || null, result: l.result || null, passes: l.passes,
      submitted: Object.keys(l.bids),
      myBid: sd.teamId && l.bids[sd.teamId] ? l.bids[sd.teamId].amount : null,
    };
    if (l.stage === 'bidding') {
      const price = l.type === 'english' ? englishNext(room) : l.type === 'dutch' ? l.price : p.base;
      lot.next = l.type === 'english' ? price : null;
      lot.block = Object.fromEntries(room.teams.map((tm) => [tm.id, blockReason(room, tm, price, p)]));
    }
  }
  return {
    code: room.code, title: room.title, cfg: room.cfg, types: TYPES, phase: room.phase,
    role: sd.role, teamId: sd.teamId || null,
    teams: room.teams.map(({ token: _x, ...tm }) => ({ ...tm, claimed: !!_x, online: !!online[tm.id] })),
    players: room.players, queue: room.queue, lot, log: room.log.slice(0, 60), chat: room.chat.slice(-80),
    viewers: socketsIn(room).length,
  };
}
function changed(room) {
  room.touched = now(); dirty = true;
  for (const s of socketsIn(room)) s.emit('state', view(room, s.data));
}

// ---------------------------------------------------------------- sockets
io.on('connection', (socket) => {
  socket.data = { role: null, code: null, teamId: null };
  const reply = (ack, v) => typeof ack === 'function' && ack(v);
  const roomOf = () => rooms.get(socket.data.code);

  socket.on('create', (msg, ack) => {
    const room = createRoom(msg && msg.title);
    log(room, '🆕 Room created');
    dirty = true;
    reply(ack, { code: room.code, hostKey: room.hostKey });
  });

  socket.on('join', (msg = {}, ack) => {
    const room = rooms.get(String(msg.code || '').toUpperCase().trim());
    if (!room) return reply(ack, { error: 'Room not found. Check the code.' });
    if (socket.data.code) socket.leave(socket.data.code);
    let role = 'viewer'; let teamId = null;
    if (msg.hostKey && msg.hostKey === room.hostKey) role = 'host';
    else if (msg.teamId && msg.token) {
      const t = team(room, msg.teamId);
      if (t && t.token === msg.token) { role = 'team'; teamId = t.id; }
    }
    socket.data = { role, code: room.code, teamId, name: String(msg.name || '').slice(0, 30) };
    socket.join(room.code);
    reply(ack, { ok: true, role, teamId });
    changed(room);
  });

  socket.on('act', (msg = {}, ack) => {
    const room = roomOf();
    if (!room) return reply(ack, { error: 'Not in a room.' });
    try {
      const sd = socket.data;
      let result = { ok: true };
      if (msg.type === 'chat') {
        const text = String(msg.text || '').trim().slice(0, 200);
        if (!text) return reply(ack, result);
        const t = team(room, sd.teamId);
        const who = sd.role === 'host' ? '🎙️ Auctioneer' : t ? `${t.code}${t.owner ? ' · ' + t.owner : ''}` : (String(msg.name || '').slice(0, 30) || 'Guest');
        room.chat.push({ at: now(), who, color: t ? t.color : null, text });
        room.chat = room.chat.slice(-150);
      } else if (msg.type === 'claim') {
        const t = team(room, msg.teamId);
        if (!t) fail('No such team.');
        if (t.token) fail('That team already has an owner.');
        t.token = token(); t.owner = String(msg.owner || '').trim().slice(0, 30) || null;
        Object.assign(sd, { role: 'team', teamId: t.id });
        log(room, `🙋 ${t.owner || 'Someone'} is now running ${t.name}`);
        result = { ok: true, teamId: t.id, token: t.token };
      } else if (msg.type === 'backup') {
        if (sd.role !== 'host') fail('Only the auctioneer can do that.');
        const { hostKey: _k, ...rest } = room;
        result = { ok: true, data: { ...rest, teams: room.teams.map(({ token: _t, ...x }) => x) } };
        return reply(ack, result);
      } else if (TEAM_ACTIONS[msg.type]) {
        if (sd.role !== 'host' && sd.role !== 'team') fail('Claim a team to bid.');
        TEAM_ACTIONS[msg.type](room, teamFor(room, sd, msg), msg);
      } else if (HOST_ACTIONS[msg.type]) {
        if (sd.role !== 'host') fail('Only the auctioneer can do that.');
        HOST_ACTIONS[msg.type](room, msg);
      } else fail('Unknown action.');
      changed(room);
      reply(ack, result);
    } catch (e) {
      reply(ack, { error: e.message });
    }
  });

  socket.on('disconnect', () => { const room = roomOf(); if (room) changed(room); });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Cricket Auction running on http://localhost:${PORT}`));
