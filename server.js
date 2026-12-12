// Auction Arena server: Express + Socket.IO, no database.
// Rooms live in memory and are written to data/rooms.json every few seconds.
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
const { HOST, backup, loadBackup } = require('./lib/host');
const SAMPLE = require('./sample');

const MAX_ROOMS = 1000;
const app = express();
app.disable('x-powered-by');
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 2e6 });
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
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
  const cutoff = Date.now() - 7 * 864e5;
  for (const [c, r] of rooms) if ((r.touched || 0) < cutoff) rooms.delete(c);
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFile(DATA_FILE, JSON.stringify([...rooms.values()]), () => {});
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
    viewPassHash: null, cfg, teams: U.parseTeams(SAMPLE.TEAMS, cfg), players: U.parsePlayers(SAMPLE.PLAYERS),
    queue: [], phase: 'lobby', lot: null, fillUp: false, nominations: null, trades: [], tradesOpen: false,
    bids: [], log: [], chat: [], touched: Date.now(),
  };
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
  room.touched = Date.now(); dirty = true;
  const socks = socketsIn(room);
  const online = {};
  for (const s of socks) if (s.data.teamId) online[s.data.teamId] = (online[s.data.teamId] || 0) + 1;
  const base = V.shared(room, online, socks.length);
  for (const s of socks) s.emit('state', V.forSocket(base, room, s.data));
}
function ctxFor(room) {
  return {
    demote(teamId) { // teamId null = every team owner
      for (const s of socketsIn(room)) if (s.data.role === 'team' && (teamId === null || s.data.teamId === teamId)) Object.assign(s.data, { role: 'viewer', teamId: null });
    },
  };
}
setInterval(() => {
  for (const room of rooms.values()) {
    try { if (E.tick(room)) changed(room); } catch (e) { console.error('tick', room.code, e); }
  }
}, 200);

// ---------------------------------------------------------------- rate limits
const allowCreate = U.limiter(12, 60 * 60e3);   // rooms per IP per hour
const allowAct = U.limiter(30, 3e3);            // actions per socket
const allowChat = U.limiter(6, 10e3);           // chat messages per socket
const allowSecret = U.limiter(8, 60e3);         // PIN / password attempts per socket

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
      dirty = true;
      reply(ack, { code: room.code, hostKey: room.hostKey });
    } catch (e) { reply(ack, { error: e.message }); }
  });

  socket.on('join', (msg = {}, ack) => {
    const room = rooms.get(U.str(msg.code, 5).toUpperCase());
    if (!room) return reply(ack, { error: 'Room not found.', notFound: true });
    let role = 'viewer'; let teamId = null;
    if (msg.hostKey && msg.hostKey === room.hostKey) role = 'host';
    else if (msg.teamId && msg.token) {
      const t = E.team(room, msg.teamId);
      if (t && t.token && t.token === msg.token) { role = 'team'; teamId = t.id; }
    }
    if (role === 'viewer' && room.viewPassHash) {
      if (!msg.viewPass) return reply(ack, { error: 'This room is private. Enter the room password.', needPass: true });
      if (!allowSecret(socket.id) || !U.checkSecret(msg.viewPass, room.viewPassHash)) return reply(ack, { error: 'Wrong room password.', needPass: true });
    }
    if (socket.data.code && socket.data.code !== room.code) socket.leave(socket.data.code);
    socket.data = { role, code: room.code, teamId, name: U.str(msg.name, 30) };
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
      } else if (type === 'history') {
        return reply(ack, { ok: true, ...PUBLIC.history(room, sd, msg) });
      } else if (type === 'backup') {
        if (sd.role !== 'host') throw new Error('Only the auctioneer can do that.');
        return reply(ack, { ok: true, data: backup(room, !!msg.full) });
      } else if (TEAM[type]) {
        if (sd.role !== 'host' && sd.role !== 'team') throw new Error('Join a team to do that.');
        const t = E.team(room, sd.role === 'host' ? msg.teamId : sd.teamId);
        if (!t) throw new Error('Pick a team.');
        TEAM[type](room, t, msg);
      } else if (HOST[type]) {
        if (sd.role !== 'host') throw new Error('Only the auctioneer can do that.');
        HOST[type](room, msg, ctxFor(room));
      } else throw new Error('Unknown action.');
      changed(room);
      reply(ack, { ok: true, ...result });
    } catch (e) {
      if (!(e instanceof Error) || /TypeError|ReferenceError/.test(e.name)) console.error(e);
      reply(ack, { error: e.message || 'Something went wrong.' });
    }
  });

  socket.on('disconnect', () => { const room = roomOf(); if (room) changed(room); });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Auction Arena running on http://localhost:${PORT}`));
