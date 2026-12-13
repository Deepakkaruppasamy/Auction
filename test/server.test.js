// End-to-end checks against a real server: rooms, ready-made lists, retentions, computer teams, the automatic
// accelerated round, uploaded photos and backups.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, hostRoom } = require('./helpers');

let srv;
before(async () => { srv = await startServer(); });
after(() => srv && srv.stop());

const TEAMS = 'Alpha, ALP, #ff0000\nBravo, BRA, #00ff00\nCharlie, CHA, #0000ff';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

test('a new room has the 809-player list and every ready-made list can be loaded', async () => {
  const h = await hostRoom(srv.url);
  try {
    assert.equal(h.cat.players.length, 809);
    assert.equal(h.state.pool.preset, 'all');
    const current = h.state.pools.find((x) => x.id === 'current');
    let r = await h.act('pool', { preset: 'current', minMatches: 0 });
    assert.ok(r.ok, r.error);
    await h.until((s) => s.pool.preset === 'current' && h.cat.players.length === current.counts[0], 5000, 'current-era list');
    assert.ok(h.cat.players.every((p) => p.formRank > 0));
    r = await h.act('pool', { preset: 'legends', minMatches: 50 });
    assert.ok(r.ok, r.error);
    await h.until(() => h.cat.players.length === h.state.pools.find((x) => x.id === 'legends').counts[50], 5000, 'legends list');
    r = await h.act('pool', { preset: 'nope' });
    assert.match(r.error, /Unknown/);
  } finally { h.close(); }
});

test('suggested retentions are applied in one go and skip what breaks a rule', async () => {
  const h = await hostRoom(srv.url);
  try {
    const id = (n) => h.cat.players.find((p) => p.name === n).id;
    const mum = h.state.teams.find((t) => t.code === 'MUM');
    const r = await h.act('retainMany', { list: [{ teamId: mum.id, pid: id('Rohit Sharma') }, { teamId: mum.id, pid: id('Jasprit Bumrah') }, { teamId: mum.id, pid: id('Rohit Sharma') }] });
    assert.equal(r.done, 2);
    assert.equal(r.skipped.length, 1);
    await h.until((s) => s.teams.find((t) => t.id === mum.id).purse === 12000 - 1800 - 1400, 5000, 'retention prices');
  } finally { h.close(); }
});

test('computer teams bid in English auctions and a claimed team stops being a computer', async () => {
  const h = await hostRoom(srv.url);
  const owner = connect(srv.url);
  try {
    let r = await h.act('setup', { cfg: { type: 'english', timer: 20, autoNext: 0 }, teams: TEAMS, players: 'name,role,base,Matches,Runs,SR\nStar Batter,Batter,50,150,5000,145' });
    assert.ok(r.ok, r.error);
    r = await h.act('setBot', { all: true, on: true });
    assert.ok(r.ok, r.error);
    await h.until((s) => s.teams.every((t) => t.bot), 5000, 'bot flags');
    await owner.emit('join', { code: h.code });
    r = await owner.act('claim', { teamId: 't2', owner: 'Human', pin: '1234' });
    assert.ok(r.token, r.error);
    await h.until((s) => !s.teams[2].bot && s.teams[0].bot, 5000, 'claimed team is human');
    r = await h.act('start');
    assert.ok(r.ok, r.error);
    await h.until((s) => s.lot && s.lot.trail.length >= 2, 9000, 'computer bids');
    assert.ok(h.state.lot.trail.every((b) => b.bot && b.team !== 't2'));
    r = await h.act('close');
    assert.ok(r.ok, r.error);
    await h.until((s) => s.lot.stage === 'result' && s.lot.result.sold, 5000, 'sale');
    const hist = await h.act('history', { pid: 0 });
    assert.ok(hist.bids.some((b) => b.kind === 'computer bid'));
  } finally { h.close(); owner.close(); }
});

test('the accelerated round opens by itself and computer teams nominate', async () => {
  const h = await hostRoom(srv.url);
  try {
    const csv = 'name,role,base,set,Matches,Runs,SR,Wkts,Econ\nA One,Batter,30,Set A,100,3000,140,,\nB One,Bowler,30,Set B,100,50,90,120,7.5\n'
      + 'C One,Batter,30,Set C,90,2500,150,,\nC Two,Bowler,30,Set C,80,40,100,90,7.9\nC Three,All-rounder,30,Set C,5,40,100,2,9.5';
    let r = await h.act('setup', { cfg: { type: 'sealed2', sealedTime: 20, autoNext: 1, accelAfter: 2, accelPicks: 2, min: 1, max: 4 }, teams: TEAMS, players: csv });
    assert.ok(r.ok, r.error);
    await h.act('setBot', { all: true, on: true });
    r = await h.act('start');
    assert.ok(r.ok, r.error);
    await h.until((s) => s.nominations, 20000, 'automatic nominations');
    assert.equal(h.state.nominations.max, 2);
    assert.equal(h.state.accel.after, 2);
    assert.deepEqual(h.players.slice(0, 2).map((p) => p.status === 'pending'), [false, false], 'sets A and B were auctioned first');
    // Computer teams count as ready at once; a team with money left picks someone (one that spent its purse may pass).
    await h.until((s) => s.nominations.teamsDone === 3 && Object.keys(s.nominations.counts).length > 0, 5000, 'computer nominations');
    const rich = h.state.teams.filter((t) => t.purse >= 1000).map((t) => t.id);
    assert.ok(rich.length > 0);
    await h.until((s) => rich.every((id) => (s.nominations.picks[id] || []).length > 0), 5000, 'nominations from teams with money');
    r = await h.act('nominateClose');
    assert.ok(r.ok, r.error);
    await h.until((s) => !s.nominations && s.accel.done, 5000, 'round closed');
    await h.until((s) => s.phase === 'done', 30000, 'end of auction');
    assert.equal(h.state.nominations, null, 'no second automatic round');
  } finally { h.close(); }
});

test('uploaded photos are served from the room and survive a backup and restore', async () => {
  const h = await hostRoom(srv.url);
  try {
    let r = await h.act('editPlayer', { pid: 0, fields: { photoData: PNG } });
    assert.ok(r.ok, r.error);
    await h.until(() => /^\/photos\/[a-f0-9]{16}\.png$/.test(h.cat.players[0].photo), 5000, 'photo path');
    const photo = h.cat.players[0].photo;
    let res = await fetch(srv.url + photo);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'image/png');
    assert.equal(Buffer.from(await res.arrayBuffer()).length, 70);
    r = await h.act('editPlayer', { pid: 1, fields: { photoData: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' } });
    assert.match(r.error, /JPG, PNG or WebP/);
    await h.act('setBot', { teamId: 't0', on: true });
    const b = await h.act('backup', { full: true });
    assert.ok(b.data.photos && Object.keys(b.data.photos).length === 1);
    const h2 = connect(srv.url);
    try {
      const made = await h2.emit('create', { restore: { ...b.data, code: 'ZZZZZ' } });
      assert.ok(made.code, made.error);
      await h2.emit('join', { code: made.code, hostKey: made.hostKey });
      await h2.until((s) => s.code === made.code && h2.cat, 5000, 'restored room');
      assert.equal(h2.cat.players[0].photo, photo);
      assert.equal(h2.state.teams[0].bot, true);
      // the photo stays available after its first room clears it
      r = await h.act('editPlayer', { pid: 0, fields: { photo: '' } });
      assert.ok(r.ok, r.error);
      res = await fetch(srv.url + photo);
      assert.equal(res.status, 200);
    } finally { h2.close(); }
    res = await fetch(`${srv.url}/photos/0000000000000000.png`);
    assert.equal(res.status, 404);
  } finally { h.close(); }
});

test('only the auctioneer can load lists or switch teams to the computer', async () => {
  const h = await hostRoom(srv.url);
  const v = connect(srv.url);
  try {
    await v.emit('join', { code: h.code });
    assert.match((await v.act('pool', { preset: 'current' })).error, /auctioneer/);
    assert.match((await v.act('setBot', { all: true, on: true })).error, /auctioneer/);
    await h.act('start');
    assert.match((await h.act('pool', { preset: 'current' })).error, /before the auction starts/);
  } finally { h.close(); v.close(); }
});

test('people can claim a team after the auction has started, join it again with the PIN, and leave it', async () => {
  const h = await hostRoom(srv.url);
  const csv = 'name,role,base,set\nA One,Batter,30,Set A\nB One,Bowler,30,Set A';
  const viewer = connect(srv.url); const friend = connect(srv.url);
  try {
    let r = await h.act('setup', { cfg: { autoNext: 0, timer: 30 }, teams: TEAMS, players: csv });
    assert.ok(r.ok, r.error);
    r = await h.act('start');
    assert.ok(r.ok, r.error);
    await h.until((s) => s.phase === 'live' && s.lot, 5000, 'first lot');
    // A late joiner opens the link mid-auction and claims a free team.
    assert.ok((await viewer.emit('join', { code: h.state.code })).ok);
    r = await viewer.act('claim', { teamId: 't1', owner: 'Ravi', pin: '2468' });
    assert.ok(r.token, r.error);
    await viewer.until((s) => s.teamId === 't1' && s.role === 'team', 5000, 'owner view');
    r = await viewer.act('bid');
    assert.ok(r.ok, r.error);
    await h.until((s) => s.lot.trail.some((b) => b.team === 't1'), 5000, 'the late owner\'s bid');
    // The team is locked: a wrong PIN is refused, the right one makes a co-owner.
    assert.ok((await friend.emit('join', { code: h.state.code })).ok);
    r = await friend.act('claim', { teamId: 't1', owner: 'Sam', pin: '1111' });
    assert.match(r.error, /Wrong PIN/);
    r = await friend.act('claim', { teamId: 't1', owner: 'Sam', pin: '2468' });
    assert.equal(r.token, (await viewer.act('claim', { teamId: 't1', owner: 'Ravi', pin: '2468' })).token);
    // Leaving drops the team on this connection only; the PIN still works afterwards.
    r = await friend.act('leave');
    assert.ok(r.ok, r.error);
    await friend.until((s) => s.role === 'viewer' && !s.teamId, 5000, 'viewer again');
    await h.until((s) => !s.teams.find((t) => t.id === 't1').owners.includes('Sam'), 5000, 'owner list');
    r = await friend.act('bid');
    assert.match(r.error, /Join a team/);
    assert.match((await friend.act('leave')).error, /not running a team/);
    await viewer.until((s) => s.teamId === 't1', 5000, 'the other owner keeps the team');
  } finally { h.close(); viewer.close(); friend.close(); }
});
