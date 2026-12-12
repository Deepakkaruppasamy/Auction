// Actions only the auctioneer can take, plus backup / restore.
const U = require('./util');
const E = require('./engine');
const POOL = require('./pool');
const { nominatable } = require('./actions');

const { fail, money, r5, str, now, token } = U;
const STATUSES = ['pending', 'sold', 'unsold', 'retained', 'withdrawn'];

function idle(room) { // no player is being bid on right now
  return !room.lot || room.lot.stage === 'result';
}
function needBidding(room) {
  if (room.phase !== 'live' || !room.lot || room.lot.stage !== 'bidding') fail('No player is being bid on.');
  return room.lot;
}
// Static player details (name, base, photo, stats...) are sent to browsers only when they change: bump the revision.
function catalogChanged(room) { room.catRev = (room.catRev || 0) + 1; }
function playerFields(p, f, cfg) {
  if (f.name !== undefined) p.name = str(f.name, 60) || p.name;
  if (f.role !== undefined) p.role = U.ROLES.includes(f.role) ? f.role : p.role;
  if (f.country !== undefined) p.country = str(f.country, 30) || 'India';
  if (f.base !== undefined) p.base = Math.max(cfg.minBase, r5(+f.base || cfg.minBase));
  if (f.set !== undefined) p.set = str(f.set, 40) || 'General';
  if (f.prevTeam !== undefined) p.prevTeam = str(f.prevTeam, 5).toUpperCase();
  if (f.capped !== undefined) p.capped = !!f.capped;
  if (f.photo !== undefined) p.photo = U.safeUrl(f.photo);
  if (f.credit !== undefined) p.credit = str(f.credit, 160);
  if (f.rank !== undefined || f.formRank !== undefined || f.form !== undefined) {
    Object.assign(p, U.ranks(f.rank ?? p.rank, f.formRank ?? p.formRank, f.form ?? p.form));
  }
  if (f.stats !== undefined) {
    p.stats = {};
    for (const line of String(f.stats).split(/[\n;]/).slice(0, U.MAX_STATS)) {
      const [k, ...v] = line.split(/[:=]/);
      if (str(k, 20) && str(v.join(':'), 20)) p.stats[str(k, 20)] = str(v.join(':'), 20);
    }
  }
}

// ---------------------------------------------------------------- uploaded photos
// Photos the auctioneer uploads are kept in the room (as small JPEG/PNG/WebP data) and served from /photos/<id>.<ext>,
// so player details stay small. A photo nobody uses any more is dropped.
const PHOTO_RX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const MAX_PHOTO = 48000; // characters of base64, about 35 KB of image
const MAX_PHOTOS = 80;
function setPhoto(room, p, data) {
  const m = PHOTO_RX.exec(String(data || ''));
  if (!m || data.length > MAX_PHOTO) fail('Use a JPG, PNG or WebP photo (it is resized before upload).');
  room.photos = room.photos || {};
  prunePhotos(room);
  if (Object.keys(room.photos).length >= MAX_PHOTOS) fail(`This room already has ${MAX_PHOTOS} uploaded photos.`);
  const id = token().slice(0, 16);
  room.photos[id] = data;
  p.photo = `/photos/${id}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
}
function prunePhotos(room) {
  if (!room.photos) return;
  const used = new Set(room.players.map((p) => (/^\/photos\/([a-f0-9]{16})\./.exec(p.photo || '') || [])[1]).filter(Boolean));
  for (const id of Object.keys(room.photos)) if (!used.has(id)) delete room.photos[id];
}
function cleanPhotos(photos) {
  const out = {};
  for (const [id, d] of Object.entries(photos && typeof photos === 'object' ? photos : {}).slice(0, MAX_PHOTOS)) {
    if (/^[a-f0-9]{16}$/.test(id) && typeof d === 'string' && d.length <= MAX_PHOTO && PHOTO_RX.test(d)) out[id] = d;
  }
  return out;
}

const HOST = {
  setup(room, msg) {
    if (room.phase !== 'lobby') fail('Setup can only change before the auction starts.');
    const cfg = U.sanitizeCfg(msg.cfg || {}, room.cfg);
    const teams = U.parseTeams(msg.teams, cfg, room.teams);
    const players = U.parsePlayers(msg.players, cfg.minBase);
    const same = players.length === room.players.length && players.every((p, i) => p.name === room.players[i].name);
    Object.assign(room, { cfg, teams, players, queue: [], bids: [], trades: [], fillUp: false, nominations: null, pool: same ? room.pool : null });
    prunePhotos(room);
    catalogChanged(room);
    if (msg.title) room.title = str(msg.title, 60);
    E.applyRtm(room);
    E.log(room, `⚙️ Setup saved: ${teams.length} teams, ${players.length} players`);
  },
  retain(room, msg) {
    if (room.phase !== 'lobby') fail('Retentions happen before the auction starts.');
    const p = room.players[+msg.pid]; const t = E.team(room, msg.teamId);
    if (!p || p.status !== 'pending' || !t) fail('Pick a team and an available player.');
    const why = E.retainCheck(room, t, p);
    if (why) fail(why);
    const price = msg.price ? r5(+msg.price) : E.retainPrice(room, t, p);
    if (price > t.purse) fail('Not enough purse.');
    Object.assign(p, { status: 'retained', soldTo: t.id, price, via: 'retention' });
    t.purse -= price;
    E.applyRtm(room);
    E.log(room, `📌 ${t.name} retained ${p.name} for ${money(price)}`);
  },
  revert(room, msg) {
    const p = room.players[+msg.pid];
    if (!p || !['sold', 'retained'].includes(p.status)) fail('Only sold or retained players can be returned.');
    if (room.lot && room.lot.pid === p.id && room.lot.stage !== 'result') fail('That player is on the block.');
    const t = E.team(room, p.soldTo);
    t.purse += p.price;
    if (p.via === 'rtm') t.rtmLeft += 1;
    E.log(room, `↩️ ${p.name} returned from ${t.name} (${money(p.price)} refunded)`);
    Object.assign(p, { status: 'pending', soldTo: null, price: 0, via: null, type: null });
    if (room.phase === 'lobby') E.applyRtm(room);
    else if (!room.queue.includes(p.id)) room.queue.push(p.id);
  },
  // Replace the players with one of the ready-made lists from the built-in pool (re-priced and grouped into sets).
  pool(room, msg) {
    if (room.phase !== 'lobby') fail('Change the player list before the auction starts.');
    const preset = String(msg.preset || '');
    if (!POOL.PRESETS[preset]) fail('Unknown player list.');
    const minMatches = POOL.MIN_MATCHES.includes(+msg.minMatches) ? +msg.minMatches : 0;
    const players = POOL.build(preset, minMatches, room.cfg);
    if (!players.length) fail('No players match. Lower the minimum number of matches.');
    Object.assign(room, { players, queue: [], bids: [], fillUp: false, nominations: null, pool: { preset, minMatches } });
    for (const t of room.teams) { t.purse = room.cfg.purse; t.wishlist = {}; }
    prunePhotos(room);
    E.applyRtm(room);
    catalogChanged(room);
    E.log(room, `👥 Player list: ${POOL.PRESETS[preset].label}${minMatches ? `, ${minMatches}+ IPL matches` : ''} (${players.length} players)`);
  },
  // Retain several players at once (the lobby's suggested retentions); skips any that break a rule.
  retainMany(room, msg) {
    if (room.phase !== 'lobby') fail('Retentions happen before the auction starts.');
    const list = (Array.isArray(msg.list) ? msg.list : []).slice(0, 200);
    let done = 0; const skipped = [];
    for (const x of list) {
      try { HOST.retain(room, { teamId: x && x.teamId, pid: x && x.pid }); done++; } catch (e) {
        const p = room.players[+(x && x.pid)];
        skipped.push(`${p ? p.name : 'Unknown player'}: ${e.message}`);
      }
    }
    if (!done && skipped.length) fail(skipped[0]);
    return { done, skipped };
  },
  // The computer runs a team: it bids, buys, decides RTM, nominates and answers trade offers. msg.all = every team without an owner.
  setBot(room, msg, ctx) {
    const on = !!msg.on;
    const list = msg.all ? room.teams.filter((t) => (on ? !t.token && !t.bot : t.bot)) : [E.team(room, msg.teamId)].filter(Boolean);
    if (!list.length) fail(msg.all ? (on ? 'Every team already has an owner or the computer.' : 'No team is run by the computer.') : 'No such team.');
    for (const t of list) {
      t.bot = on;
      if (on) { Object.assign(t, { token: null, pinHash: null, owners: [], wishlist: {} }); ctx.demote(t.id); }
    }
    const names = list.map((t) => t.code).join(', ');
    E.log(room, on ? `🤖 The computer now runs ${names}` : `🙋 ${names} ${list.length > 1 ? 'are' : 'is'} open for owners again`);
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
    room.accelDone = false;
    E.applyRtm(room);
    for (const t of room.teams) t.timeoutsLeft = room.cfg.timeouts;
    E.log(room, '🔨 Auction started');
    E.startLot(room);
  },
  pause(room) { if (!room.lot) fail('Nothing to pause.'); E.pause(room); },
  resume(room) { if (!room.lot) fail('Nothing to resume.'); E.resume(room); },
  undo(room) {
    const l = needBidding(room);
    if (l.type !== 'english' || !l.trail.length) fail('Nothing to undo.');
    const b = l.trail.pop();
    E.record(room, { pid: l.pid, team: b.team, amount: b.amount, kind: 'undo-bid' });
    l.deadline = now() + l.total;
    l.autoAt = null;
  },
  close(room) { if (!room.lot || room.lot.stage === 'result') fail('Nothing to close.'); E.closeNow(room); },
  unsold(room) { needBidding(room); E.markUnsold(room); },
  skip(room) {
    const l = needBidding(room);
    room.queue = room.queue.filter((id) => id !== l.pid).concat(l.pid);
    E.startLot(room);
  },
  restart(room) { needBidding(room); E.startLot(room); },
  next(room) {
    if (room.phase === 'lobby') fail('Start the auction first.');
    if (!idle(room)) fail('Finish the current player first.');
    if (room.nominations) fail('Close the nominations first.');
    if (!room.queue.length) fail('No players left in the queue.');
    E.advance(room);
  },
  undoSale(room) { E.undoSale(room); },
  setType(room, msg) {
    if (!U.TYPES[msg.auctionType]) fail('Unknown auction type.');
    room.cfg.type = msg.auctionType;
    E.log(room, `🔀 Auction type: ${U.TYPES[msg.auctionType]}`);
  },
  pickNext(room, msg) {
    const id = +msg.pid;
    if (!room.queue.includes(id)) fail('That player is not in the queue.');
    const onBlock = !idle(room) ? room.lot.pid : null;
    if (id === onBlock) return;
    room.queue = room.queue.filter((x) => x !== id);
    room.queue.splice(onBlock === null ? 0 : 1, 0, id);
  },
  requeue(room, msg) {
    const factor = Math.min(1, Math.max(0.1, +msg.factor || 1));
    const ids = room.players.filter((p) => p.status === 'unsold').map((p) => p.id);
    if (!ids.length) fail('There are no unsold players.');
    for (const id of ids) {
      const p = room.players[id];
      Object.assign(p, { status: 'pending', base: Math.max(room.cfg.minBase, r5(p.base * factor)) });
    }
    room.queue.push(...ids);
    catalogChanged(room);
    E.log(room, `♻️ ${ids.length} unsold player(s) back in the auction${factor < 1 ? ` at ${Math.round(factor * 100)}% base` : ''}`);
    if (room.phase === 'done') E.startLot(room);
  },
  fillUp(room, msg) {
    if (room.phase !== 'done') fail('Run the fill-up round after the main auction ends.');
    if (!room.teams.some((t) => E.squad(room, t).length < room.cfg.min)) fail('Every team already has the minimum squad.');
    room.fillUp = true;
    try { HOST.requeue(room, msg); } catch (e) { room.fillUp = false; throw e; }
    E.log(room, '🧩 Fill-up round: only teams below the minimum squad can bid');
  },
  nominateOpen(room, msg) {
    if (room.phase === 'lobby') fail('Start the auction first.');
    if (!idle(room)) fail('Finish the current player first.');
    if (room.nominations) fail('Nominations are already open.');
    E.openNominations(room, U.clampInt(msg.max, 1, 40, 5), Math.min(1, Math.max(0.1, +msg.factor || 1)), false);
  },
  nominateClose(room) {
    const n = room.nominations;
    if (!n) fail('Nominations are not open.');
    const count = {};
    for (const ids of Object.values(n.picks)) for (const id of ids) count[id] = (count[id] || 0) + 1;
    const chosen = Object.keys(count).map(Number).filter((id) => nominatable(room, room.players[id]))
      .sort((a, b) => count[b] - count[a] || room.players[b].base - room.players[a].base);
    for (const p of room.players) if (nominatable(room, p) && !count[p.id] && p.status === 'pending') p.status = 'unsold';
    for (const id of chosen) {
      const p = room.players[id];
      Object.assign(p, { status: 'pending', base: Math.max(room.cfg.minBase, r5(p.base * n.factor)) });
    }
    room.queue = chosen;
    room.nominations = null;
    room.accelDone = true; // one accelerated round per auction happens by itself
    catalogChanged(room);
    E.log(room, `📝 Accelerated round: ${chosen.length} nominated player(s) to be auctioned`);
    E.startLot(room);
  },
  nominateCancel(room) {
    if (!room.nominations) fail('Nominations are not open.');
    if (room.nominations.auto) room.accelDone = true; // cancelling the automatic round turns it off for this auction
    room.nominations = null;
    E.log(room, '📝 Accelerated round cancelled');
  },
  end(room) {
    if (room.lot && room.lot.stage !== 'result') room.players[room.lot.pid].status = 'pending';
    Object.assign(room, { lot: null, phase: 'done', fillUp: false, nominations: null });
    E.log(room, '🏁 Auction ended by the auctioneer');
  },
  release(room, msg, ctx) {
    const t = E.team(room, msg.teamId);
    if (!t) fail('No such team.');
    Object.assign(t, { token: null, pinHash: null, owners: [], wishlist: {} });
    ctx.demote(t.id);
    E.log(room, `🚪 ${t.name} is open again`);
  },
  setPin(room, msg, ctx) {
    const t = E.team(room, msg.teamId);
    if (!t) fail('No such team.');
    const pin = str(msg.pin, 8);
    if (!/^\d{4,8}$/.test(pin)) fail('The PIN must be 4 to 8 digits.');
    Object.assign(t, { pinHash: U.hashSecret(pin), token: token() });
    ctx.demote(t.id);
  },
  adjust(room, msg) {
    const t = E.team(room, msg.teamId);
    if (!t) fail('No such team.');
    const d = Math.round(+msg.delta || 0);
    if (!d) fail('Enter an amount.');
    if (t.purse + d < 0) fail('Purse cannot go below ₹0.');
    t.purse += d;
    E.log(room, `💰 ${t.name} purse ${d > 0 ? '+' : '−'}${money(Math.abs(d))}`);
  },
  editPlayer(room, msg) {
    const p = room.players[+msg.pid];
    if (!p) fail('No such player.');
    const live = room.lot && room.lot.pid === p.id && room.lot.stage !== 'result';
    if (live && msg.fields && msg.fields.base !== undefined && +msg.fields.base !== p.base) fail('Change the base price after this player leaves the block.');
    playerFields(p, msg.fields || {}, room.cfg);
    if (msg.fields && msg.fields.photoData) setPhoto(room, p, msg.fields.photoData);
    prunePhotos(room);
    catalogChanged(room);
  },
  addPlayer(room, msg) {
    if (room.players.length >= 2000) fail('Player limit reached.');
    const p = { id: room.players.length, name: 'New player', role: 'Batter', country: 'India', base: room.cfg.minBase, set: 'Late entries', prevTeam: '', capped: true, photo: '', credit: '', rank: 0, formRank: 0, form: '', stats: {}, status: 'pending', soldTo: null, price: 0, via: null, type: null };
    playerFields(p, msg.fields || {}, room.cfg);
    if (msg.fields && msg.fields.photoData) setPhoto(room, p, msg.fields.photoData);
    room.players.push(p);
    catalogChanged(room);
    if (room.phase !== 'lobby') room.queue.push(p.id);
    E.log(room, `➕ ${p.name} added to the auction`);
  },
  removePlayer(room, msg) {
    const p = room.players[+msg.pid];
    if (!p || !['pending', 'unsold'].includes(p.status)) fail('Only players not yet sold can be withdrawn.');
    if (room.lot && room.lot.pid === p.id && room.lot.stage !== 'result') fail('That player is on the block.');
    p.status = 'withdrawn';
    room.queue = room.queue.filter((id) => id !== p.id);
    E.log(room, `🚫 ${p.name} withdrawn`);
  },
  tradesToggle(room, msg) {
    room.tradesOpen = !!msg.open;
    E.log(room, room.tradesOpen ? '🤝 Trade window is OPEN' : '🤝 Trade window closed');
  },
  tradeVeto(room, msg) {
    const tr = room.trades.find((x) => x.id === msg.id && x.status === 'pending');
    if (!tr) fail('No such offer.');
    tr.status = 'vetoed';
  },
  setViewPass(room, msg) {
    const pass = str(msg.pass, 40);
    room.viewPassHash = pass ? U.hashSecret(pass) : null;
    E.log(room, pass ? '🔒 Room is now private (password needed to watch)' : '🔓 Room is now public');
  },
  restore(room, msg, ctx) {
    loadBackup(room, msg.data, false);
    ctx.demote(null);
    E.log(room, '📂 Auction restored from a backup file (paused)');
  },
};

// photos: true = include uploaded photos, 'small' = only when they add up to under 1 MB (the browser's auto-backup).
function backup(room, full, photos = true) {
  const { touched: _t, catRev: _c, ...rest } = room;
  const data = { ...rest, version: 4, savedAt: now(), teams: room.teams.map(({ wishlist: _w, ...t }) => t) };
  const size = Object.values(room.photos || {}).reduce((s, d) => s + d.length, 0);
  if (!photos || (photos === 'small' && size > 1e6)) delete data.photos;
  if (!full) {
    delete data.hostKey; delete data.viewPassHash;
    data.teams = data.teams.map(({ token: _x, pinHash: _y, ...t }) => t);
  }
  return data;
}

// Rebuild a room from backup data, keeping only known fields of the right type.
function loadBackup(room, d, keepSecrets) {
  if (!d || !Array.isArray(d.teams) || !Array.isArray(d.players) || !d.cfg) fail('Not a valid backup file.');
  if (d.teams.length < 2 || d.teams.length > 20 || d.players.length > 2000) fail('The backup is incomplete or too large.');
  const cfg = U.sanitizeCfg(d.cfg, U.DEFAULT_CFG);
  const teams = d.teams.map((t, i) => ({
    id: /^t\d+$/.test(t.id) ? t.id : `t${i}`, name: str(t.name, 40) || `Team ${i + 1}`, code: str(t.code, 5).toUpperCase() || `T${i + 1}`,
    color: /^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : '#00e5ff', purse: Math.round(+t.purse) || 0,
    rtmLeft: U.clampInt(t.rtmLeft, 0, 15, 0), timeoutsLeft: U.clampInt(t.timeoutsLeft, 0, 5, 0),
    owners: Array.isArray(t.owners) ? t.owners.map((o) => str(o, 30)).slice(0, 6) : [], wishlist: {},
    token: keepSecrets && typeof t.token === 'string' ? t.token : null, pinHash: keepSecrets && typeof t.pinHash === 'string' ? t.pinHash : null,
    bot: !!t.bot,
  }));
  const teamIds = new Set(teams.map((t) => t.id));
  const players = d.players.map((p, i) => {
    const out = { id: i, status: STATUSES.includes(p.status) ? p.status : 'pending', soldTo: teamIds.has(p.soldTo) ? p.soldTo : null, price: Math.max(0, Math.round(+p.price) || 0), via: str(p.via, 12) || null, type: U.TYPES[p.type] ? p.type : null };
    playerFields(out, { name: p.name, role: p.role, country: p.country, base: p.base, set: p.set, prevTeam: p.prevTeam, capped: p.capped !== false, photo: p.photo, credit: p.credit || '', rank: p.rank || 0, formRank: p.formRank || 0, form: p.form || '', stats: Object.entries(p.stats || {}).map(([k, v]) => `${k}:${v}`).join('\n') }, cfg);
    if (!out.soldTo && ['sold', 'retained'].includes(out.status)) out.status = 'pending';
    return out;
  });
  const valid = (id) => Number.isInteger(id) && players[id] && players[id].status === 'pending';
  let queue = (Array.isArray(d.queue) ? d.queue : []).filter(valid);
  const onBlock = d.lot && valid(d.lot.pid) && d.lot.stage !== 'result' ? d.lot.pid : null;
  if (onBlock !== null) queue = [onBlock, ...queue.filter((id) => id !== onBlock)];
  Object.assign(room, {
    title: str(d.title, 60) || room.title, cfg, teams, players, queue, lot: null, fillUp: false, nominations: null,
    accelDone: !!d.accelDone, photos: cleanPhotos(d.photos),
    pool: d.pool && POOL.PRESETS[d.pool.preset] ? { preset: d.pool.preset, minMatches: POOL.MIN_MATCHES.includes(+d.pool.minMatches) ? +d.pool.minMatches : 0 } : null,
    phase: ['lobby', 'live', 'done'].includes(d.phase) ? d.phase : 'lobby', tradesOpen: false,
    trades: (Array.isArray(d.trades) ? d.trades : []).filter((x) => x && x.status === 'accepted').slice(-200),
    bids: (Array.isArray(d.bids) ? d.bids : []).slice(-20000), log: (Array.isArray(d.log) ? d.log : []).slice(0, 400),
    chat: (Array.isArray(d.chat) ? d.chat : []).slice(-150),
  });
  catalogChanged(room);
  if (keepSecrets) {
    if (typeof d.hostKey === 'string' && d.hostKey.length >= 16) room.hostKey = d.hostKey;
    room.viewPassHash = typeof d.viewPassHash === 'string' ? d.viewPassHash : null;
  }
  if (room.phase === 'live') { E.startLot(room); if (room.lot) E.pause(room); }
}

module.exports = { HOST, backup, loadBackup, catalogChanged };
