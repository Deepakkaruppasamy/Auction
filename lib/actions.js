// Actions a team owner can take (the auctioneer may also take them on a team's behalf),
// plus public ones: claiming a team with a PIN, chat, the team huddle, predictions and bid history.
const { FRESH, now, token, money, fail, str, hashSecret, checkSecret } = require('./util');
const E = require('./engine');
const PH = require('./photos');
const PRED = require('./predict');

function need(room, stage, type) {
  const l = room.lot;
  if (room.phase !== 'live' || !l) fail('No player is up for auction.');
  if (l.paused) fail(l.timeout ? 'A timeout is in progress.' : 'The auction is paused.');
  if (stage && l.stage !== stage) fail('Not possible right now.');
  if (type && (type === 'sealed' ? !l.type.startsWith('sealed') : l.type !== type)) fail('Not possible in this auction type.');
  return l;
}
function rtmStep(room, t, step, who) {
  const l = need(room, 'rtm');
  if (l.rtm.step !== step || l.rtm[who] !== t.id) fail('This decision is not yours.');
  return l;
}
const nominatable = (room, p) => p.status === 'unsold'
  || (p.status === 'pending' && room.queue.includes(p.id) && !(room.lot && room.lot.stage !== 'result' && room.lot.pid === p.id));

const TEAM = {
  bid(room, t, msg) {
    need(room, 'bidding', 'english');
    E.placeBid(room, t, msg.amount ? Math.round(+msg.amount) : E.englishNext(room));
  },
  buy(room, t) {
    const l = need(room, 'bidding', 'dutch');
    const why = E.blockReason(room, t, l.price, E.lotPlayer(room));
    if (why) fail(why);
    E.record(room, { pid: l.pid, team: t.id, amount: l.price, kind: 'buy' });
    E.hammer(room, t.id, l.price);
  },
  sealed(room, t, msg) {
    const l = need(room, 'bidding', 'sealed');
    const p = E.lotPlayer(room); const amount = Math.round(+msg.amount);
    if (!(amount >= p.base)) fail(`Bid at least the base price ${money(p.base)}.`);
    if (amount % 5) fail('Bid must be a multiple of ₹5 L.');
    const why = E.blockReason(room, t, amount, p);
    if (why) fail(why);
    l.bids[t.id] = { amount, at: now() };
    l.passes = l.passes.filter((x) => x !== t.id);
    E.record(room, { pid: p.id, team: t.id, amount, kind: 'sealed' });
    if (E.allSealedIn(room)) E.resolveSealed(room);
  },
  pass(room, t) {
    const l = need(room, 'bidding', 'sealed');
    delete l.bids[t.id];
    if (!l.passes.includes(t.id)) l.passes.push(t.id);
    if (E.allSealedIn(room)) E.resolveSealed(room);
  },
  rtmUse(room, t) { rtmStep(room, t, 'ask', 'team'); E.RTM.use(room); },
  rtmDecline(room, t) {
    const l = need(room, 'rtm');
    if (!['ask', 'match'].includes(l.rtm.step) || l.rtm.team !== t.id) fail('This decision is not yours.');
    E.RTM.decline(room);
  },
  rtmRaise(room, t, msg) { rtmStep(room, t, 'raise', 'winner'); E.RTM.raise(room, Math.round(+msg.amount)); },
  rtmNoRaise(room, t) { rtmStep(room, t, 'raise', 'winner'); E.RTM.noRaise(room); },
  rtmMatch(room, t) { rtmStep(room, t, 'match', 'team'); E.RTM.match(room); },
  timeout(room, t) { E.startTimeout(room, t); },
  wish(room, t, msg) {
    const p = room.players[+msg.pid];
    if (!p) fail('No such player.');
    t.wishlist = t.wishlist || {};
    if (!msg.on) { delete t.wishlist[p.id]; return; }
    const max = Math.max(0, Math.round(+msg.max || 0));
    if (max % 5) fail('Max price must be a multiple of ₹5 L.');
    if (!t.wishlist[p.id] && Object.keys(t.wishlist).length >= 150) fail('Wishlist is full.');
    t.wishlist[p.id] = { max, auto: !!msg.auto && max > 0 && room.cfg.autoBid };
    const l = room.lot;
    if (l && l.pid === p.id && l.stage === 'bidding' && l.type === 'english' && !l.paused && room.cfg.autoBid) l.autoAt = now() + 800;
  },
  nominate(room, t, msg) {
    const n = room.nominations;
    if (!n) fail('Nominations are closed.');
    const p = room.players[+msg.pid];
    if (!p || !nominatable(room, p)) fail('That player cannot be nominated.');
    const picks = n.picks[t.id] || (n.picks[t.id] = []);
    const i = picks.indexOf(p.id);
    if (i >= 0) picks.splice(i, 1);
    else if (picks.length >= n.max) fail(`You can nominate up to ${n.max} players.`);
    else picks.push(p.id);
  },
  tradePropose(room, t, msg) {
    if (!room.tradesOpen) fail('The trade window is closed.');
    const to = E.team(room, msg.to);
    if (!to || to.id === t.id) fail('Pick another team.');
    const ids = (a) => [...new Set((Array.isArray(a) ? a : []).map(Number))].slice(0, 10);
    const give = ids(msg.give); const get = ids(msg.get);
    if (give.some((id) => !room.players[id] || room.players[id].soldTo !== t.id)) fail('You can only offer your own players.');
    if (get.some((id) => !room.players[id] || room.players[id].soldTo !== to.id)) fail('You can only ask for their players.');
    if (!give.length && !get.length) fail('Add at least one player.');
    const cash = Math.round(+msg.cash || 0);
    if (cash % 5) fail('Cash must be a multiple of ₹5 L.');
    if (room.trades.filter((x) => x.status === 'pending' && x.from === t.id).length >= 5) fail('You already have 5 open offers.');
    room.trades.push({ id: token().slice(0, 10), from: t.id, to: to.id, give, get, cash, status: 'pending', at: now() });
    E.log(room, `🤝 ${t.code} sent a trade offer to ${to.code}`);
  },
  tradeRespond(room, t, msg) {
    const tr = room.trades.find((x) => x.id === msg.id && x.status === 'pending');
    if (!tr || tr.to !== t.id) fail('No such offer.');
    if (!msg.accept) { tr.status = 'rejected'; E.log(room, `🤝 ${t.code} rejected an offer from ${E.team(room, tr.from).code}`); return; }
    if (!room.tradesOpen) fail('The trade window is closed.');
    E.executeTrade(room, tr);
    tr.status = 'accepted';
  },
  tradeCancel(room, t, msg) {
    const tr = room.trades.find((x) => x.id === msg.id && x.status === 'pending');
    if (!tr || tr.from !== t.id) fail('No such offer.');
    tr.status = 'cancelled';
  },
  // The team's logo (an image resized in the browser; empty = remove it).
  logo(room, t, msg) {
    t.logo = msg.data ? PH.store(room, msg.data) : '';
    PH.prune(room);
  },
  // Before the auction starts, a team can let a retained player go: the player joins the auction and the money comes back.
  releasePlayer(room, t, msg) {
    if (room.phase !== 'lobby') fail('Players can only be released before the auction starts.');
    const p = room.players[+msg.pid];
    if (!p || p.soldTo !== t.id || p.status !== 'retained') fail('That player is not one of your retained players.');
    t.purse += p.price;
    E.log(room, `↩️ ${t.name} released ${p.name} (${money(p.price)} back in the purse)`);
    Object.assign(p, FRESH);
    E.applyRtm(room);
  },
};

const PUBLIC = {
  chat(room, sd, msg) {
    const text = str(msg.text, 200);
    if (!text) return {};
    const t = E.team(room, sd.teamId);
    const who = sd.role === 'host' ? '🎙️ Auctioneer' : t ? `${t.code} · ${sd.name || 'Owner'}` : (str(msg.name, 30) || 'Guest');
    room.chat.push({ at: now(), who, color: t ? t.color : null, text });
    if (room.chat.length > 150) room.chat.splice(0, room.chat.length - 150);
    return {};
  },
  claim(room, sd, msg) {
    const t = E.team(room, msg.teamId);
    if (!t) fail('No such team.');
    const pin = str(msg.pin, 8);
    if (!/^\d{4,8}$/.test(pin)) fail('The PIN must be 4 to 8 digits.');
    const owner = str(msg.owner, 30) || 'Owner';
    if (t.pinHash) { if (!checkSecret(pin, t.pinHash)) fail('Wrong PIN for this team.'); } else t.pinHash = hashSecret(pin);
    if (!t.token) t.token = token();
    if (t.bot) { t.bot = false; E.log(room, `🙋 ${owner} took over ${t.name} from the computer`); }
    t.owners = [...(t.owners || []).filter((o) => o !== owner), owner].slice(-6);
    Object.assign(sd, { role: sd.role === 'host' ? 'host' : 'team', teamId: t.id, name: owner }); // the auctioneer can play a team too
    E.log(room, `🙋 ${owner} joined ${t.name}`);
    return { teamId: t.id, token: t.token };
  },
  // An owner stops running their team on this device. The team keeps its PIN, so they (or a co-owner) can come back.
  leave(room, sd) {
    const t = sd.teamId ? E.team(room, sd.teamId) : null;
    if (!t) fail('You are not running a team.');
    if (sd.name) t.owners = (t.owners || []).filter((o) => o !== sd.name);
    E.log(room, `👋 ${sd.name || 'An owner'} left ${t.name}`);
    Object.assign(sd, { role: sd.role === 'host' ? 'host' : 'viewer', teamId: null });
    return {};
  },
  // Messages only the team's own owners see.
  huddle(room, sd, msg) {
    const t = sd.teamId ? E.team(room, sd.teamId) : null;
    if (!t) fail('Join a team to talk to its owners.');
    const text = str(msg.text, 200);
    if (!text) return {};
    room.huddles = room.huddles || {};
    const list = room.huddles[t.id] || (room.huddles[t.id] = []);
    list.push({ at: now(), who: sd.name || (sd.role === 'host' ? 'Auctioneer' : 'Owner'), text });
    if (list.length > 80) list.splice(0, list.length - 80);
    return {};
  },
  predict: PRED.predict,
  history(room, sd, msg) {
    const l = room.lot;
    const hidden = (b) => b.kind === 'sealed' && l && l.stage === 'bidding' && b.pid === l.pid;
    const pid = msg.pid === undefined || msg.pid === null ? null : +msg.pid;
    return { bids: room.bids.filter((b) => (pid === null || b.pid === pid) && !hidden(b)) };
  },
};

module.exports = { TEAM, PUBLIC, nominatable };
