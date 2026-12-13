// Starts a real server on a free port with its own data folder, and connects Socket.IO clients to it.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { io } = require('socket.io-client');

async function startServer() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-test-'));
  const proc = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: '0', DATA_DIR: dir }, stdio: ['ignore', 'pipe', 'inherit'],
  });
  const url = await new Promise((resolve, reject) => {
    let out = '';
    proc.stdout.on('data', (d) => {
      out += d;
      const m = /http:\/\/localhost:(\d+)/.exec(out);
      if (m) resolve(`http://localhost:${m[1]}`);
    });
    proc.on('exit', (code) => reject(new Error(`server exited with code ${code}`)));
    setTimeout(() => reject(new Error('server did not start')), 15000);
  });
  return {
    url,
    stop() { proc.kill(); fs.rmSync(dir, { recursive: true, force: true }); },
  };
}

// A client that keeps the latest state with full player objects (catalog + live fields), like the browser does.
function connect(url) {
  const socket = io(url, { transports: ['websocket'], forceNew: true, reconnection: false });
  const c = { socket, state: null, cat: null, players: [] };
  socket.on('catalog', (x) => { c.cat = x; });
  socket.on('state', (s) => {
    const ps = (c.cat ? c.cat.players : []).map((p) => ({ ...p, status: 'pending', soldTo: null, price: 0, via: null, type: null, value: 0, sale: 0, nb: 0 }));
    for (const [id, status, soldTo, price, via, type, value, sale, nb] of s.pdyn || []) if (ps[id]) Object.assign(ps[id], { status, soldTo, price, via, type, value, sale, nb });
    c.state = s; c.players = ps;
  });
  c.emit = (ev, msg) => new Promise((resolve) => socket.emit(ev, msg, resolve));
  c.act = (type, data = {}) => c.emit('act', { ...data, type });
  c.until = (pred, ms = 10000, what = 'condition') => new Promise((resolve, reject) => {
    const t0 = Date.now();
    const iv = setInterval(() => {
      let ok = false;
      try { ok = !!(c.state && pred(c.state, c)); } catch { ok = false; }
      if (ok) { clearInterval(iv); resolve(c.state); } else if (Date.now() - t0 > ms) { clearInterval(iv); reject(new Error(`timed out waiting for ${what}`)); }
    }, 40);
  });
  c.close = () => socket.close();
  return c;
}

// A new room with the caller as its auctioneer.
async function hostRoom(url, title = 'Test') {
  const h = connect(url);
  const made = await h.emit('create', { title });
  if (made.error) throw new Error(made.error);
  const joined = await h.emit('join', { code: made.code, hostKey: made.hostKey });
  if (joined.error) throw new Error(joined.error);
  await h.until((s) => s.code === made.code && h.cat, 5000, 'first state');
  return Object.assign(h, { code: made.code, hostKey: made.hostKey });
}

module.exports = { startServer, connect, hostRoom };
