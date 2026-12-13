// End-to-end checks for rule presets, practice mode, the value meter, strategic breaks, predictions, the team
// huddle, reactions, team logos, the season simulator and the next season.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, hostRoom } = require('./helpers');

let srv;
before(async () => { srv = await startServer(); });
after(() => srv && srv.stop());

const TEAMS = 'Alpha, ALP, #ff0000\nBravo, BRA, #00ff00\nCharlie, CHA, #0000ff';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const UID = 'viewer0001abcd';
// Sell the player on the block to team `tid` for `amount` (the auctioneer bids for the team, then closes).
async function sell(h, tid, amount) {
  await h.until((s) => s.lot && s.lot.stage === 'bidding' && !s.lot.paused, 5000, 'a player up for bidding');
  const r = await h.act('bid', { teamId: tid, amount });
  assert.ok(r.ok, r.error);
  const c = await h.act('close');
  assert.ok(c.ok, c.error);
  await h.until((s) => s.lot.stage === 'result', 5000, 'result');
}

test('rule presets set every rule, re-price the list and keep claimed teams', async () => {
  const h = await hostRoom(srv.url);
  const owner = connect(srv.url);
  try {
    assert.deepEqual(h.state.rulesInfo.map((r) => r.id), ['ipl2025', 'mini', 'wpl', 'quick']);
    await owner.emit('join', { code: h.code });
    const mum = h.state.teams.find((t) => t.code === 'MUM');
    assert.ok((await owner.act('claim', { teamId: mum.id, owner: 'Asha', pin: '4321' })).token);
    let r = await h.act('rules', { preset: 'wpl' });
    assert.ok(r.ok, r.error);
    await h.until((s) => s.rules === 'wpl' && s.teams.length === 5, 5000, 'WPL rules');
    const c = h.state.cfg;
    assert.deepEqual([c.purse, c.min, c.max, c.os, c.minBase, c.maxRetain, c.rtmCards, c.linkRetainRtm], [1500, 15, 18, 6, 10, 5, 5, true]);
    assert.ok(h.cat.players.every((p) => [10, 20, 30, 40, 50].includes(p.base)), 'bases moved onto the WPL slabs');
    assert.ok(h.state.teams.every((t) => t.purse === 1500));
    await owner.until((s) => s.teamId && s.teams.find((t) => t.id === s.teamId).code === 'MUM', 5000, 'the MUM owner keeps the team');
    // Saving the setup without changing a rule keeps the name of the rule set.
    r = await h.act('setup', { cfg: {}, teams: h.state.teams.map((t) => `${t.name}, ${t.code}, ${t.color}`).join('\n'), players: 'name,role,base\nA,Batter,20' });
    assert.ok(r.ok, r.error);
    await h.until((s) => s.rules === 'wpl' && h.cat.players.length === 1, 5000, 'rules kept');
    r = await h.act('rules', { preset: 'quick' });
    assert.ok(r.ok, r.error);
    await h.until((s) => s.rules === 'quick' && h.cat.players.length === 5 * 14, 5000, 'quick game list');
    assert.ok(h.cat.players.every((p) => p.formRank > 0), 'current players only');
    assert.equal(h.state.cfg.timer, 7);
    assert.match((await h.act('rules', { preset: 'nope' })).error, /Unknown/);
  } finally { h.close(); owner.close(); }
});

test('practice mode starts at once: you run a team and the auction, the computer runs the rest', async () => {
  const me = connect(srv.url);
  try {
    const made = await me.emit('practice', { team: 'KOL', name: 'Dev' });
    assert.ok(made.code, made.error);
    const j = await me.emit('join', { code: made.code, hostKey: made.hostKey, teamId: made.teamId, token: made.token, uid: UID });
    assert.equal(j.role, 'host');
    assert.equal(j.teamId, made.teamId);
    await me.until((s) => s.phase === 'live' && s.lot && me.cat, 5000, 'live auction');
    const s = me.state;
    assert.equal(s.practice, true);
    assert.equal(s.teams.find((t) => t.id === made.teamId).code, 'KOL');
    assert.ok(s.teams.every((t) => t.bot === (t.id !== made.teamId)));
    assert.ok(s.lot.value >= me.players[s.lot.pid].base, 'an expected price for the player on the block');
    // The auctioneer's own bids go to their team without naming it.
    const r = await me.act('bid');
    assert.ok(r.ok, r.error);
    await me.until((x) => x.lot.trail.some((b) => b.team === made.teamId), 5000, 'own bid');
    await me.until((x) => x.lot.trail.some((b) => b.bot), 9000, 'computer bids');
  } finally { me.close(); }
});

test('each sale keeps its expected price, order and number of bids; breaks pause between sets', async () => {
  const h = await hostRoom(srv.url);
  try {
    const csv = 'name,role,base,set,Matches,Runs,SR\nA1,Batter,30,Set A,100,3000,140\nA2,Batter,30,Set A,10,100,110\nB1,Batter,30,Set B,50,900,130\nB2,Batter,30,Set B,5,40,100';
    let r = await h.act('setup', { cfg: { autoNext: 0, timer: 60, min: 1, max: 3, breakAfter: '1', breakMins: 2 }, teams: TEAMS, players: csv });
    assert.ok(r.ok, r.error);
    assert.equal(h.state.cfg.breakAfter, '1');
    assert.ok((await h.act('start')).ok);
    await sell(h, 't0', 200);
    let p = h.players[0];
    assert.deepEqual([p.status, p.soldTo, p.price, p.sale, p.nb], ['sold', 't0', 200, 1, 1]);
    assert.ok(p.value >= 30, 'expected price kept');
    assert.ok((await h.act('next')).ok);
    await h.until((s) => s.lot.pid === 1 && s.lot.stage === 'bidding', 5000, 'second player');
    await h.act('bid', { teamId: 't1' });
    await h.act('bid', { teamId: 't2' });
    await sell(h, 't1', 100);
    p = h.players[1];
    assert.deepEqual([p.sale, p.nb], [2, 3]);
    // The next player comes from set B, so the break after set 1 starts instead.
    assert.ok((await h.act('next')).ok);
    await h.until((s) => s.brk && s.brk.after === 1, 5000, 'break');
    const left = h.state.brk.left;
    assert.ok(left > 100e3 && left <= 120e3);
    assert.equal(h.state.lot.pid, 1, 'no new player during the break');
    assert.ok((await h.act('extendBreak')).ok);
    await h.until((s) => s.brk.left > left + 30e3, 5000, 'longer break');
    assert.ok((await h.act('next')).ok, 'Next ends the break');
    await h.until((s) => !s.brk && s.lot.pid === 2 && s.lot.stage === 'bidding', 5000, 'set B starts');
    // Undoing a sale clears its record.
    await sell(h, 't2', 30);
    assert.ok((await h.act('undoSale')).ok);
    await h.until((s, c) => c.players[2].status === 'pending' && !c.players[2].sale && s.lot.stage === 'bidding', 5000, 'undone');
    assert.match((await h.act('endBreak')).error, /no break/);
  } finally { h.close(); }
});

test('predictions lock when the player comes up and score from the result', async () => {
  const h = await hostRoom(srv.url);
  const v = connect(srv.url); const w = connect(srv.url);
  try {
    const csv = 'name,role,base\nP1,Batter,30\nP2,Batter,30\nP3,Batter,30\nP4,Batter,30\nP5,Batter,30';
    assert.ok((await h.act('setup', { cfg: { autoNext: 0, timer: 60 }, teams: TEAMS, players: csv })).ok);
    await v.emit('join', { code: h.code, uid: UID, name: 'Vik' });
    await w.emit('join', { code: h.code, uid: 'viewer0002wxyz' });
    assert.match((await v.act('predict', { pid: 1, team: 't0', price: 50 })).error, /once the auction starts/);
    assert.ok((await h.act('start')).ok);
    await v.until((s) => s.predict.open.join() === '1,2,3', 5000, 'open predictions');
    assert.match((await v.act('predict', { pid: 0, team: 't0', price: 50 })).error, /closed/, 'the player on the block is locked');
    assert.match((await v.act('predict', { pid: 1, team: 't0', price: 10 })).error, /base price/);
    assert.ok((await v.act('predict', { pid: 1, team: 't1', price: 100, name: 'Vik' })).ok);
    assert.ok((await w.act('predict', { pid: 1, team: 'unsold' })).ok);
    assert.ok((await v.act('predict', { pid: 2, team: 'unsold' })).ok);
    await v.until((s) => s.myPreds[1] && s.myPreds[1][0] === 't1' && s.predict.counts[1] === 2, 5000, 'guess stored');
    await sell(h, 't0', 30);
    assert.ok((await h.act('next')).ok);
    await sell(h, 't1', 110); // right team, price within 10%: 6 points
    await v.until((s) => s.myScore && s.myScore.pts === 6 && s.myScore.rank === 1, 5000, 'points');
    assert.deepEqual(v.state.predict.board.map((x) => [x.name, x.pts]), [['Vik', 6], ['Guest XYZ', 0]]);
    assert.ok((await h.act('next')).ok);
    await h.until((s) => s.lot.pid === 2 && s.lot.stage === 'bidding', 5000, 'third player');
    assert.ok((await h.act('unsold')).ok); // called unsold: 3 more
    await v.until((s) => s.myScore.pts === 9, 5000, 'unsold points');
    assert.ok((await h.act('undoSale')).ok); // back on the block: those points go
    await v.until((s) => s.myScore.pts === 6, 5000, 'points undone');
  } finally { h.close(); v.close(); w.close(); }
});

test('the team huddle reaches only that team, and reactions reach everyone', async () => {
  const h = await hostRoom(srv.url);
  const a = connect(srv.url); const b = connect(srv.url); const v = connect(srv.url);
  try {
    assert.ok((await h.act('setup', { cfg: {}, teams: TEAMS, players: 'name,role,base\nP1,Batter,30' })).ok);
    for (const c of [a, b, v]) await c.emit('join', { code: h.code });
    assert.ok((await a.act('claim', { teamId: 't0', owner: 'Ann', pin: '1234' })).token);
    assert.ok((await b.act('claim', { teamId: 't1', owner: 'Ben', pin: '5678' })).token);
    assert.ok((await a.act('huddle', { text: 'Go big on P1' })).ok);
    await a.until((s) => s.huddle.length === 1 && s.huddle[0].who === 'Ann', 5000, 'own huddle');
    await b.until((s) => Array.isArray(s.huddle), 5000, 'state');
    assert.equal(b.state.huddle.length, 0);
    assert.equal(v.state.huddle, null);
    assert.match((await v.act('huddle', { text: 'hi' })).error, /Join a team/);
    // The auctioneer playing a team shares that team's huddle.
    assert.ok((await h.act('claim', { teamId: 't0', owner: 'Host', pin: '1234' })).token);
    await h.until((s) => s.role === 'host' && s.teamId === 't0' && s.huddle.length === 1, 5000, 'auctioneer in the huddle');
    const got = new Promise((resolve) => v.socket.once('reaction', resolve));
    a.socket.emit('react', { e: '🔥' });
    const r = await got;
    assert.deepEqual(r, { e: '🔥', c: '#ff0000' });
    a.socket.emit('react', { e: '<b>' }); // not on the list: ignored
  } finally { for (const c of [h, a, b, v]) c.close(); }
});

test('team logos are stored as images, shown to everyone and kept in backups', async () => {
  const h = await hostRoom(srv.url);
  const o = connect(srv.url);
  try {
    let r = await h.act('logo', { teamId: 't0', data: PNG });
    assert.ok(r.ok, r.error);
    await h.until((s) => /^\/photos\/[a-f0-9]{16}\.png$/.test(s.teams[0].logo), 5000, 'logo path');
    const logo = h.state.teams[0].logo;
    assert.equal((await fetch(srv.url + logo)).status, 200);
    await o.emit('join', { code: h.code });
    assert.ok((await o.act('claim', { teamId: 't1', owner: 'Oz', pin: '1234' })).token);
    assert.ok((await o.act('logo', { data: PNG })).ok, 'an owner sets their own logo');
    r = await o.act('logo', { teamId: 't0', data: '' }); // an owner can only change their own team's logo
    assert.ok(r.ok, r.error);
    await h.until((s) => s.teams[1].logo === '' && s.teams[0].logo === logo, 5000, 'own logo removed only');
    const b = await h.act('backup', { full: true });
    const h2 = connect(srv.url);
    try {
      const made = await h2.emit('create', { restore: b.data });
      await h2.emit('join', { code: made.code, hostKey: made.hostKey });
      await h2.until((s) => s.code === made.code, 5000, 'restored room');
      assert.equal(h2.state.teams[0].logo, logo);
    } finally { h2.close(); }
  } finally { h.close(); o.close(); }
});

test('the season simulator plays a league and playoffs, and the next season carries the squads over', async () => {
  const h = await hostRoom(srv.url);
  const o = connect(srv.url);
  try {
    const rows = Array.from({ length: 36 }, (_, i) => `P${i + 1},${['Batter', 'Bowler', 'All-rounder', 'Wicketkeeper'][i % 4]},30,${60 + i},${1000 + 100 * i},${130 + i},${10 + 3 * i},${8 - i / 10}`);
    const csv = `name,role,base,Matches,Runs,SR,Wkts,Econ\n${rows.join('\n')}`;
    const cfg = { autoNext: 0, timer: 60, min: 1, max: 14, rtm: false, linkRetainRtm: false, maxRetain: 10, maxRetainCapped: 10, maxRetainUncapped: 10, retainSlabs: '30', retainUncapped: 30 };
    assert.ok((await h.act('setup', { cfg, teams: TEAMS, players: csv })).ok);
    await o.emit('join', { code: h.code });
    const { token } = await o.act('claim', { teamId: 't2', owner: 'Cat', pin: '9999' });
    assert.ok(token);
    // Each team keeps 10 players and buys one more at the auction: a season needs XIs.
    const kept0 = await h.act('retainMany', { list: Array.from({ length: 30 }, (_, i) => ({ teamId: `t${Math.floor(i / 10)}`, pid: i })) });
    assert.equal(kept0.done, 30, JSON.stringify(kept0.skipped));
    assert.ok((await h.act('start')).ok);
    for (let i = 0; i < 6; i++) {
      if (i < 3) await sell(h, `t${i}`, 50 + 5 * i);
      else {
        await h.until((s) => s.lot && s.lot.stage === 'bidding', 5000, 'a player up');
        assert.ok((await h.act('unsold')).ok);
        await h.until((s) => s.lot.stage === 'result', 5000, 'unsold');
      }
      if (i === 1) assert.match((await h.act('season')).error, /once the auction is over/);
      if (i < 5) assert.ok((await h.act('next')).ok);
      await new Promise((resolve) => setTimeout(resolve, 320)); // stay under the limit of 30 actions in 3 seconds
    }
    assert.ok((await h.act('next')).ok);
    await h.until((s) => s.phase === 'done', 5000, 'auction over');
    let r = await h.act('season');
    assert.ok(r.ok, r.error);
    await h.until((s) => s.season, 5000, 'season');
    const se = h.state.season;
    assert.equal(se.table.length, 3);
    assert.equal(se.matches.length, 6, 'three teams play each other twice');
    assert.deepEqual(se.playoffs.map((m) => m.stage), ['Qualifier', 'Final']);
    assert.equal(se.champion, se.playoffs[1].w);
    assert.ok(se.orange[0].runs > 0 && se.purple[0].wkts > 0 && se.mvp);
    assert.equal(se.table.reduce((s, x) => s + x.w, 0), 6);
    // Next season: same teams, PINs and auctioneer; squads come back as retentions; purses are the new purse minus them.
    r = await h.act('nextSeason', { purse: 1000 });
    assert.ok(r.code, r.error);
    await h.until((s) => s.nextRoom === r.code, 5000, 'pointer to the next season');
    assert.match((await h.act('nextSeason', {})).error, /already/);
    const h2 = connect(srv.url); const o2 = connect(srv.url);
    try {
      assert.equal((await h2.emit('join', { code: r.code, hostKey: h.hostKey })).role, 'host');
      assert.equal((await o2.emit('join', { code: r.code, teamId: 't2', token })).role, 'team');
      await h2.until((s) => s.code === r.code && h2.cat && s.carried, 5000, 'next season room');
      assert.equal(h2.state.seasonNo, 2);
      assert.match(h2.state.title, /Season 2$/);
      const kept = h2.players.filter((p) => p.soldTo === 't2');
      assert.equal(kept.length, 11);
      assert.ok(kept.every((p) => p.status === 'retained' && p.prevTeam === 'CHA'));
      const spent = kept.reduce((s, p) => s + p.price, 0);
      assert.equal(h2.state.teams[2].purse, 1000 - spent);
      assert.equal(h2.state.cfg.rtm, false);
      // The owner releases a player: the money comes back.
      const out = kept[0];
      r = await o2.act('releasePlayer', { pid: out.id });
      assert.ok(r.ok, r.error);
      await h2.until((s, c) => c.players[out.id].status === 'pending' && s.teams[2].purse === 1000 - spent + out.price, 5000, 'released');
      const theirs = h2.players.find((p) => p.soldTo === 't0');
      assert.match((await o2.act('releasePlayer', { pid: theirs.id })).error, /not one of your/);
    } finally { h2.close(); o2.close(); }
  } finally { h.close(); o.close(); }
});

test('a season needs XIs: teams with fewer than 11 players sit out', () => {
  const { simulate } = require('../lib/season');
  const roles = ['Batter', 'Bowler', 'All-rounder', 'Wicketkeeper'];
  const players = [];
  const give = (team, n) => {
    for (let i = 0; i < n; i++) {
      const id = players.length;
      players.push({ id, name: `${team}${i}`, role: roles[i % 4], country: 'India', soldTo: team, status: 'sold', stats: { Matches: 50 + i, Runs: 900 + 40 * i, SR: 128 + i, Wkts: 5 + 3 * i, Econ: 8.4 - i / 20 } });
    }
  };
  give('t0', 11); give('t1', 12); give('t2', 5);
  const room = { teams: ['t0', 't1', 't2'].map((id) => ({ id })), players };
  const se = simulate(room, 42);
  assert.deepEqual(se.out, ['t2']);
  assert.equal(se.table.length, 2);
  assert.deepEqual(se.playoffs.map((m) => m.stage), ['Final']);
  assert.ok(!se.matches.some((m) => m.a === 't2' || m.b === 't2'));
  players.splice(11); // now only t0 can field an XI
  assert.throws(() => simulate({ teams: room.teams, players }, 42), /at least two teams with 11/);
});
