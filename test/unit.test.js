// Rules that need no server: CSV parsing, ratings, the ready-made player lists and the engine's accelerated round.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const U = require('../lib/util');
const E = require('../lib/engine');
const R = require('../public/js/rating');
const POOL = require('../lib/pool');

const byName = (n) => POOL.SAMPLE_PLAYERS.find((p) => p.name === n);

test('player CSV: known columns, ranks, recent form and up to 12 stats', () => {
  const [p] = U.parsePlayers('name,role,country,base,set,prevTeam,capped,photo,credit,rank,formRank,form,Matches,Runs,SR\n'
    + 'Test Player,wk,Australia,85,Marquee,mum,no,javascript:alert(1),Me,7,3,"2025: 10 matches · 300 runs",50,"1,500",140.5');
  assert.equal(p.role, 'Wicketkeeper');
  assert.equal(p.base, 85);
  assert.equal(p.prevTeam, 'MUM');
  assert.equal(p.capped, false);
  assert.equal(p.photo, '', 'unsafe photo links are dropped');
  assert.deepEqual([p.rank, p.formRank, p.form], [7, 3, '2025: 10 matches · 300 runs']);
  assert.deepEqual(p.stats, { Matches: '50', Runs: '1,500', SR: '140.5' });
});

test('built-in pool: 809 players with ranks, form and stats', () => {
  assert.equal(POOL.SAMPLE_PLAYERS.length, 809);
  const kohli = byName('Virat Kohli');
  assert.equal(kohli.rank, 1);
  assert.ok(kohli.formRank > 0 && /^2024–2026: /.test(kohli.form));
  assert.equal(kohli.stats.Runs, '9336');
  assert.ok(POOL.SAMPLE_PLAYERS.every((p, i) => p.id === i && p.rank > 0));
});

test('ready-made lists: filtered, re-priced and grouped into fresh sets', () => {
  const cfg = U.DEFAULT_CFG;
  const cur = POOL.build('current', 0, cfg);
  assert.equal(cur.length, POOL.INFO.find((x) => x.id === 'current').counts[0]);
  assert.ok(cur.every((p) => p.formRank > 0), 'current era = played 2024-26');
  assert.equal(cur[0].formRank, 1);
  assert.equal(cur[0].set, 'Marquee 1');
  assert.ok(cur.every((p, i) => p.id === i && p.status === 'pending'));
  assert.equal(cur[0].base, 200);
  assert.equal(Math.min(...cur.map((p) => p.base)), 30);
  assert.equal(POOL.build('top250', 0, cfg).length, 250);
  const legends = POOL.build('legends', 0, cfg);
  assert.equal(legends.length, 200);
  assert.ok(legends.every((p) => !p.formRank));
  assert.ok(POOL.build('all', 50, cfg).every((p) => +p.stats.Matches >= 50));
  assert.equal(POOL.build('all', 0, cfg)[0].name, POOL.SAMPLE_PLAYERS[0].name, 'the full list keeps the built-in order');
  // the built-in list itself is not changed by building a list
  assert.equal(byName('Virat Kohli').set, 'Marquee 1');
});

test('ratings: stars beat squad players, and stats count for more with more matches', () => {
  const kohli = R.points(byName('Virat Kohli'));
  const bumrah = R.points(byName('Jasprit Bumrah'));
  assert.ok(kohli.bat > 80 && kohli.bowl < 10);
  assert.ok(bumrah.bowl > 75 && bumrah.bat < 10);
  const rookie = { name: 'Rookie', role: 'Bowler', base: 30, stats: { Matches: '1', Wkts: '4', Econ: '6.00' } };
  assert.ok(R.points(rookie).bowl < bumrah.bowl, 'one great match is not a career');
  const noStats = { name: 'Unknown', role: 'Batter', base: 200, stats: {} };
  assert.ok(R.points(noStats).q > 0 && R.points(noStats).q < kohli.q);
  assert.equal(R.stat({ stats: { Wickets: '1,234' } }, 'wk'), 1234);
});

test('best XI: at most 4 overseas, a wicketkeeper and five bowling options', () => {
  const os = ['David Warner', 'Chris Gayle', 'AB de Villiers', 'Jos Buttler', 'Kieron Pollard', 'Andre Russell', 'Glenn Maxwell'].map(byName);
  const indians = ['Virat Kohli', 'Rohit Sharma', 'Shikhar Dhawan', 'Suresh Raina', 'Jasprit Bumrah', 'Yuzvendra Chahal',
    'Bhuvneshwar Kumar', 'Ravichandran Ashwin', 'Amit Mishra', 'Ambati Rayudu'].map(byName);
  const { xi } = R.bestXI([...os, ...indians]);
  assert.equal(xi.length, 11);
  assert.ok(xi.filter(U.isOverseas).length <= 4);
  assert.ok(xi.some((p) => p.role === 'Wicketkeeper'), 'Buttler keeps');
  assert.ok(xi.filter((p) => R.points(p).bowl >= R.BOWL_OPTION).length >= 5);
  const r = R.rate([...os, ...indians]);
  assert.ok(r.overall > 50 && r.overall <= 100);
  assert.deepEqual(R.rate([]).notes, ['only 0 players']);
});

test('automatic accelerated round: opens once the queue is past the chosen number of sets', () => {
  const players = U.parsePlayers('name,set\nA1,A\nB1,B\nC1,C\nC2,C');
  const room = { code: 'TEST1', cfg: { ...U.DEFAULT_CFG, accelAfter: 2, accelPicks: 3 }, players, teams: [], queue: [0, 1, 2, 3], log: [], lot: null, phase: 'live' };
  E.advance(room);
  assert.equal(room.lot.pid, 0, 'set A is auctioned normally');
  room.queue = [1, 2, 3];
  assert.equal(E.accelDue(room), false, 'set B is still within the first 2 sets');
  room.queue = [2, 1, 3];
  assert.equal(E.accelDue(room), false, 'one player pulled forward does not start it');
  room.queue = [2, 3];
  assert.equal(E.accelDue(room), true);
  E.advance(room);
  assert.equal(room.nominations.max, 3);
  assert.equal(room.nominations.auto, true);
  room.nominations = null; room.accelDone = true;
  assert.equal(E.accelDue(room), false, 'only once per auction');
});
