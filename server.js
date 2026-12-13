// Auction Arena server: Express + Socket.IO, no database.
// Rooms live in memory; each changed room is written to data/rooms/<CODE>.json every few seconds.
const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { Server } = require('socket.io');
const U = require('./lib/util');
const E = require('./lib/engine');
const V = require('./lib/view');
const { TEAM, PUBLIC } = require('./lib/actions');
const { HOST, backup, loadBackup, catalogChanged } = require('./lib/host');
const B = require('./lib/bots');
const RULES = require('./lib/rules');
const PRED = require('./lib/predict');
const SAMPLE = require('./sample');
const { SAMPLE_PLAYERS } = require('./lib/pool');

const MAX_ROOMS = 200;
const app = express();
app.disable('x-powered-by');
const server = http.createServer(app);
// Restoring a backup with uploaded photos can be a few MB.
const io = new Server(server, { maxHttpBufferSize: 5e6, perMessageDeflate: { threshold: 2048 } });
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.get('/health', (_req, res) => res.send('ok'));
// The built-in teams, for the home page's practice mode.
const SAMPLE_TEAMS = U.parseTeams(SAMPLE.TEAMS, U.DEFAULT_CFG).map(({ code, name, color }) => ({ code, name, color }));
app.get('/api/teams', (_req, res) => res.json(SAMPLE_TEAMS));
// Player photos uploaded by an auctioneer (kept inside the room). The ids are random, so they work as links.
app.get('/photos/:file', (req, res) => {
  const m = /^([a-f0-9]{16})\.(jpg|png|webp)$/.exec(req.params.file);
  for (const r of m ? rooms.values() : []) {
    const d = r.photos && r.photos[m[1]];
    if (!d) continue;
    const [, type, b64] = /^data:(image\/[a-z]+);base64,(.*)$/.exec(d);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.type(type).send(Buffer.from(b64, 'base64'));
  }
  res.sendStatus(404);
});

// ---------------------------------------------------------------- storage
const DATA_ROOT = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data');
const DATA_DIR = path.join(DATA_ROOT, 'rooms');
const LEGACY_FILE = path.join(DATA_ROOT, 'rooms.json'); // older versions kept every room in one file
const rooms = new Map();
const dirty = new Set(); // codes of rooms to write
const roomFile = (c) => path.join(DATA_DIR, `${c}.json`);
try {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const f of fs.readdirSync(DATA_DIR)) {
    if (!/^[A-Z0-9]{5}\.json$/.test(f)) continue;
    try { const r = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8')); rooms.set(r.code, r); } catch { /* skip a damaged file */ }
  }
  if (fs.existsSync(LEGACY_FILE)) {
    for (const r of JSON.parse(fs.readFileSync(LEGACY_FILE, 'utf8'))) if (!rooms.has(r.code)) { rooms.set(r.code, r); dirty.add(r.code); }
    fs.renameSync(LEGACY_FILE, `${LEGACY_FILE}.old`);
  }
  console.log(`Loaded ${rooms.size} room(s)`);
} catch (e) { console.error('Could not load saved rooms:', e.message); }
setInterval(() => {
  const cutoff = Date.now() - 7 * 864e5;
  for (const [c, r] of rooms) {
    if ((r.touched || 0) >= cutoff) continue;
    rooms.delete(c); dirty.delete(c);
    fs.rm(roomFile(c), { force: true }, () => {});
  }
  for (const c of dirty) {
    const r = rooms.get(c);
    if (!r) continue;
    const tmp = `${roomFile(c)}.tmp`;
    fs.writeFile(tmp, JSON.stringify(r), (e) => { if (!e) fs.rename(tmp, roomFile(c), () => {}); });
  }
  dirty.clear();
}, 5000);

function newCode(wanted) {
  const w = U.str(wanted, 5).toUpperCase();
  if (/^[A-Z0-9]{5}$/.test(w) && !rooms.has(w)) return w;
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let c;
  do c = Array.from({ length: 5 }, () => A[crypto.randomInt(A.length)]).join('');
  while (rooms.has(c));
  return c;
}
function createRoom(title, wantedCode) {
  const cfg = { ...U.DEFAULT_CFG };
  const room = {
    code: newCode(wantedCode), hostKey: U.token() + U.token(), title: U.str(title, 60) || 'Auction Arena',
    viewPassHash: null, cfg, teams: U.parseTeams(SAMPLE.TEAMS, cfg), players: SAMPLE_PLAYERS.map((p) => ({ ...p })),
    queue: [], phase: 'lobby', lot: null, fillUp: false, nominations: null, trades: [], tradesOpen: false,
    bids: [], log: [], chat: [], touched: Date.now(), pool: { preset: 'all', minMatches: 0 }, accelDone: false, photos: {},
    preds: {}, predNames: {}, huddles: {}, brk: null, breaksDone: [], saleNo: 0, season: null, nextRoom: null, seasonNo: 1,
    carried: false, practice: false, rules: null,
  };
  catalogChanged(room);
  E.applyRtm(room);
  rooms.set(room.code, room);
  return room;
}

// ---------------------------------------------------------------- broadcasting
function socketsIn(room) {
  const ids = io.sockets.adapter.rooms.get(room.code) || new Set();
  return [...ids].map((id) => io.sockets.sockets.get(id)).filter(Boolean);
}
function changed(room) {
  room.touched = Date.now(); dirty.add(room.code);
  const socks = socketsIn(room);
  const online = {};
  for (const s of socks) if (s.data.teamId) online[s.data.teamId] = (online[s.data.teamId] || 0) + 1;
  const base = V.shared(room, online, socks.length);
  let cat = null;
  for (const s of socks) {
    if (s.data.catRev !== base.catRev) { // new viewer, or player details changed
      cat = cat || V.catalog(room);
      s.emit('catalog', cat);
      s.data.catRev = base.catRev;
    }
    s.emit('state', V.forSocket(base, room, s.data));
  }
}
function ctxFor(room, ip) {
  return {
    demote(teamId) { // teamId null = every team owner. The auctioneer stays the auctioneer and only stops playing the team.
      for (const s of socketsIn(room)) {
        if (!s.data.teamId || (teamId !== null && s.data.teamId !== teamId)) continue;
        Object.assign(s.data, { role: s.data.role === 'host' ? 'host' : 'viewer', teamId: null });
      }
    },
    // After a new team list: owners whose team is gone (its id now has another short code, or none) become viewers.
    dropGone(codes) {
      for (const s of socketsIn(room)) {
        const t = s.data.teamId && E.team(room, s.data.teamId);
        if (s.data.teamId && (!t || t.code !== codes.get(s.data.teamId))) Object.assign(s.data, { role: s.data.role === 'host' ? 'host' : 'viewer', teamId: null });
      }
    },
    newRoom(title) { // for the next season
      if (!allowCreate(ip)) U.fail('Too many rooms created from your network. Try again later.');
      if (rooms.size >= MAX_ROOMS) U.fail('The server is full right now. Try again later.');
      const r = createRoom(title);
      dirty.add(r.code);
      return r;
    },
  };
}
setInterval(() => {
  for (const room of rooms.values()) {
    try {
      const a = E.tick(room); const b = B.tick(room); // the clock first, then the computer-controlled teams
      if (a || b) changed(room);
    } catch (e) { console.error('tick', room.code, e); }
  }
}, 200);

// ---------------------------------------------------------------- rate limits
const allowCreate = U.limiter(12, 60 * 60e3);   // rooms per IP per hour
const allowAct = U.limiter(30, 3e3);            // actions per socket
const allowChat = U.limiter(6, 10e3);           // chat messages per socket
const allowSecret = U.limiter(8, 60e3);         // PIN / password attempts per socket
const allowReact = U.limiter(8, 4e3);           // emoji reactions per socket
const REACTIONS = ['🔥', '👏', '😮', '😂', '💸', '🎉', '😱', '👀'];

// ---------------------------------------------------------------- sockets
io.on('connection', (socket) => {
  const ip = String(socket.handshake.headers['x-forwarded-for'] || socket.handshake.address || '').split(',')[0].trim();
  socket.data = { role: null, code: null, teamId: null, name: '' };
  const reply = (ack, v) => typeof ack === 'function' && ack(v);
  const roomOf = () => rooms.get(socket.data.code);

  socket.on('create', (msg = {}, ack) => {
    if (!allowCreate(ip)) return reply(ack, { error: 'Too many rooms created from your network. Try again later.' });
    if (rooms.size >= MAX_ROOMS) return reply(ack, { error: 'The server is full right now. Try again later.' });
    try {
      const room = createRoom(msg.title, msg.restore && msg.restore.code);
      if (msg.restore) {
        try { loadBackup(room, msg.restore, true); } catch (e) { rooms.delete(room.code); throw e; }
        E.log(room, '🛟 Auction recovered from the auctioneer\'s auto-backup (paused)');
      } else E.log(room, '🆕 Room created');
      dirty.add(room.code);
      reply(ack, { code: room.code, hostKey: room.hostKey });
    } catch (e) { reply(ack, { error: e.message }); }
  });

  // Practice: a quick game where you run one team (and the auction) and the computer runs the others.
  socket.on('practice', (msg = {}, ack) => {
    if (!allowCreate(ip)) return reply(ack, { error: 'Too many rooms created from your network. Try again later.' });
    if (rooms.size >= MAX_ROOMS) return reply(ack, { error: 'The server is full right now. Try again later.' });
    try {
      const room = createRoom('Practice auction');
      RULES.apply(room, 'quick');
      catalogChanged(room);
      const me = room.teams.find((t) => t.code === U.str(msg.team, 5).toUpperCase()) || room.teams[0];
      const name = U.str(msg.name, 30) || 'You';
      Object.assign(me, { token: U.token(), owners: [name] });
      for (const t of room.teams) if (t !== me) t.bot = true;
      room.practice = true;
      E.log(room, `🎮 Practice: ${name} runs ${me.name}, the computer runs the other teams`);
      HOST.start(room);
      dirty.add(room.code);
      reply(ack, { code: room.code, hostKey: room.hostKey, teamId: me.id, token: me.token });
    } catch (e) { reply(ack, { error: e.message }); }
  });

  socket.on('join', (msg = {}, ack) => {
    const room = rooms.get(U.str(msg.code, 5).toUpperCase());
    if (!room) return reply(ack, { error: 'Room not found.', notFound: true });
    let role = 'viewer'; let teamId = null;
    if (msg.hostKey && msg.hostKey === room.hostKey) role = 'host';
    if (msg.teamId && msg.token) { // a team owner, or the auctioneer playing a team too
      const t = E.team(room, msg.teamId);
      if (t && t.token && t.token === msg.token) { teamId = t.id; if (role !== 'host') role = 'team'; }
    }
    if (role === 'viewer' && room.viewPassHash) {
      if (!msg.viewPass) return reply(ack, { error: 'This room is private. Enter the room password.', needPass: true });
      if (!allowSecret(socket.id) || !U.checkSecret(msg.viewPass, room.viewPassHash)) return reply(ack, { error: 'Wrong room password.', needPass: true });
    }
    if (socket.data.code && socket.data.code !== room.code) socket.leave(socket.data.code);
    socket.data = { role, code: room.code, teamId, name: U.str(msg.name, 30), uid: PRED.UID.test(msg.uid || '') ? msg.uid : null };
    socket.join(room.code);
    reply(ack, { ok: true, role, teamId });
    changed(room);
  });

  socket.on('act', (msg = {}, ack) => {
    const room = roomOf();
    if (!room) return reply(ack, { error: 'You are not in a room. Refresh the page.' });
    if (!allowAct(socket.id)) return reply(ack, { error: 'Slow down a little.' });
    const sd = socket.data;
    try {
      let result = {};
      const type = String(msg.type || '');
      if (type === 'chat') {
        if (!allowChat(socket.id)) throw new Error('You are sending messages too fast.');
        result = PUBLIC.chat(room, sd, msg);
      } else if (type === 'claim') {
        if (!allowSecret(socket.id)) throw new Error('Too many PIN attempts. Wait a minute.');
        result = PUBLIC.claim(room, sd, msg);
      } else if (type === 'leave') {
        result = PUBLIC.leave(room, sd);
      } else if (type === 'huddle') {
        if (!allowChat(socket.id)) throw new Error('You are sending messages too fast.');
        result = PUBLIC.huddle(room, sd, msg);
      } else if (type === 'predict') {
        result = PUBLIC.predict(room, sd, msg);
      } else if (type === 'history') {
        return reply(ack, { ok: true, ...PUBLIC.history(room, sd, msg) });
      } else if (type === 'backup') {
        if (sd.role !== 'host') throw new Error('Only the auctioneer can do that.');
        return reply(ack, { ok: true, data: backup(room, !!msg.full, msg.photos === 'small' ? 'small' : msg.photos !== false) });
      } else if (TEAM[type]) {
        if (sd.role !== 'host' && sd.role !== 'team') throw new Error('Join a team to do that.');
        const t = E.team(room, sd.role === 'host' ? msg.teamId || sd.teamId : sd.teamId); // the auctioneer acts for any team, or plays their own
        if (!t) throw new Error('Pick a team.');
        TEAM[type](room, t, msg);
      } else if (HOST[type]) {
        if (sd.role !== 'host') throw new Error('Only the auctioneer can do that.');
        const ctx = ctxFor(room, ip); const codes = new Map(room.teams.map((t) => [t.id, t.code]));
        result = HOST[type](room, msg, ctx) || {};
        ctx.dropGone(codes);
      } else throw new Error('Unknown action.');
      changed(room);
      reply(ack, { ok: true, ...result });
    } catch (e) {
      if (!(e instanceof Error) || /TypeError|ReferenceError/.test(e.name)) console.error(e);
      reply(ack, { error: e.message || 'Something went wrong.' });
    }
  });

  // Emoji reactions float up on every screen in the room (not stored).
  socket.on('react', (msg = {}) => {
    const room = roomOf();
    if (!room || !REACTIONS.includes(msg.e) || !allowReact(socket.id)) return;
    const t = socket.data.teamId ? E.team(room, socket.data.teamId) : null;
    io.to(room.code).emit('reaction', { e: msg.e, c: t ? t.color : null });
  });

  socket.on('disconnect', () => { const room = roomOf(); if (room) changed(room); });
});

const PORT = process.env.PORT === undefined ? 3000 : +process.env.PORT; // PORT=0 picks a free port (the tests use it)
server.listen(PORT, () => console.log(`Auction Arena running on http://localhost:${server.address().port}`));
