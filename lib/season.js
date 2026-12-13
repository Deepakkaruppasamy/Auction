// Season simulator: a league from each squad's rating (best XI batting and bowling, see rating.js), then IPL-style
// playoffs. It is seeded, so everyone in the room sees the same season, and "simulate again" plays a new one.
const R = require('../public/js/rating');
const { fail } = require('./util');

function rng(seed) { // mulberry32: a small, repeatable random number generator
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

const XI = 11; // players a team needs to take part

function simulate(room, seed) {
  const rand = rng(seed);
  const normal = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return (u - 3) / 0.7071; };
  // Only teams that can field a full XI take part; the others sit out.
  const all = room.teams.map((t) => ({ t, sq: room.players.filter((p) => p.soldTo === t.id) }));
  const squads = all.filter((x) => x.sq.length >= XI).map(({ t, sq }) => ({ id: t.id, r: R.rate(sq), runs: 0, balls: 0, against: 0, bowled: 0, w: 0, l: 0, p: 0 }));
  if (squads.length < 2) fail(`A season needs at least two teams with ${XI} or more players.`);
  const out = all.filter((x) => x.sq.length < XI).map((x) => x.t.id);
  const tally = new Map(); // player id -> { runs, wkts }
  const add = (p) => { if (!tally.has(p.id)) tally.set(p.id, { runs: 0, wkts: 0 }); return tally.get(p.id); };
  const pick = (list, weight) => {
    const w = list.map((p) => weight(p) * (0.25 + 1.5 * rand())); let x = rand() * w.reduce((s, v) => s + v, 0);
    for (let i = 0; i < list.length; i++) { x -= w[i]; if (x <= 0) return list[i]; }
    return list[list.length - 1];
  };

  // One innings. Equal sides score about 165; each batting point above the bowling attack adds about 1.6 runs.
  function innings(bat, bowl, target) {
    let runs = clamp(Math.round(165 + 1.6 * (bat.r.batting - bowl.r.bowling) + 22 * normal()), 50, 290);
    let wkts = clamp(Math.round(6 + (bowl.r.bowling - bat.r.batting) / 10 + 2.2 * normal()), 1, 10);
    let balls = wkts === 10 ? clamp(Math.round(120 - 30 * rand()), 70, 120) : 120;
    if (target && runs >= target) { // the chase is done before the end: the faster they score, the sooner
      balls = clamp(Math.round((120 * target) / runs + 6 * rand()), 60, 120);
      runs = target + Math.floor(5 * rand());
      wkts = Math.min(wkts, 9);
    }
    // credit the runs to the top seven batters and the wickets to the other side's five main bowlers
    const order = bat.r.xi.slice().sort((a, b) => bat.r.pts.get(b).bat - bat.r.pts.get(a).bat).slice(0, 7);
    const bowlers = bowl.r.xi.slice().sort((a, b) => bowl.r.pts.get(b).bowl - bowl.r.pts.get(a).bowl).slice(0, 5);
    if (order.length) {
      const w = order.map((p) => (bat.r.pts.get(p).bat + 5) ** 1.6 * (0.25 + 1.5 * rand())); const sum = w.reduce((s, v) => s + v, 0);
      order.forEach((p, i) => { add(p).runs += Math.round((runs * 0.94 * w[i]) / sum); }); // about 6% are extras
    }
    if (bowlers.length) for (let k = 0; k < Math.min(wkts, 9); k++) add(pick(bowlers, (p) => (bowl.r.pts.get(p).bowl + 5) ** 1.6)).wkts++;
    Object.assign(bat, { runs: bat.runs + runs, balls: bat.balls + (wkts === 10 ? 120 : balls) });
    Object.assign(bowl, { against: bowl.against + runs, bowled: bowl.bowled + (wkts === 10 ? 120 : balls) });
    return [runs, wkts, balls];
  }
  function match(A, B, stage) {
    const [F, S] = rand() < 0.5 ? [A, B] : [B, A]; // the toss
    const first = innings(F, S, 0); const second = innings(S, F, first[0] + 1);
    let win; let margin;
    if (second[0] > first[0]) { win = S; margin = `${10 - second[1]} wkts`; }
    else if (second[0] < first[0]) { win = F; margin = `${first[0] - second[0]} runs`; }
    else { win = rand() < 0.5 + (F.r.overall - S.r.overall) / 100 ? F : S; margin = 'super over'; }
    const lose = win === F ? S : F;
    if (!stage) { win.w++; win.p += 2; lose.l++; }
    return { stage, a: F.id, b: S.id, sa: first, sb: second, w: win.id, m: margin };
  }

  // League: everyone plays everyone (twice with 6 teams or fewer), in a shuffled order.
  const pairs = [];
  for (let i = 0; i < squads.length; i++) for (let j = i + 1; j < squads.length; j++) pairs.push([squads[i], squads[j]]);
  if (squads.length <= 6) pairs.push(...pairs.map(([a, b]) => [b, a]));
  for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
  const league = pairs.map(([a, b]) => match(a, b, ''));
  const nrr = (s) => (s.balls && s.bowled ? (s.runs / s.balls - s.against / s.bowled) * 6 : 0);
  const table = squads.slice().sort((a, b) => b.p - a.p || nrr(b) - nrr(a));

  // Playoffs: Qualifier 1 (1 v 2), Eliminator (3 v 4), Qualifier 2 (loser of Q1 v winner of the Eliminator), Final.
  const byId = (id) => squads.find((s) => s.id === id);
  const other = (m) => byId(m.w === m.a ? m.b : m.a);
  const playoffs = [];
  if (table.length >= 4) {
    const q1 = match(table[0], table[1], 'Qualifier 1'); const el = match(table[2], table[3], 'Eliminator');
    const q2 = match(other(q1), byId(el.w), 'Qualifier 2');
    playoffs.push(q1, el, q2, match(byId(q1.w), byId(q2.w), 'Final'));
  } else if (table.length === 3) {
    const q = match(table[1], table[2], 'Qualifier');
    playoffs.push(q, match(table[0], byId(q.w), 'Final'));
  } else playoffs.push(match(table[0], table[1], 'Final'));
  const final = playoffs[playoffs.length - 1];

  const owner = (id) => (room.players[id] || {}).soldTo;
  const best = (f, k = 3) => [...tally.entries()].sort((a, b) => f(b[1]) - f(a[1])).slice(0, k)
    .map(([pid, v]) => ({ pid, team: owner(pid), runs: v.runs, wkts: v.wkts }));
  return {
    seed, at: Date.now(), champion: final.w, runnerUp: other(final).id, out,
    table: table.map((s) => ({ team: s.id, p: s.w + s.l, w: s.w, l: s.l, pts: s.p, nrr: +nrr(s).toFixed(3) })),
    matches: league, playoffs, orange: best((v) => v.runs), purple: best((v) => v.wkts), mvp: best((v) => v.runs + 25 * v.wkts, 1)[0] || null,
  };
}

module.exports = { simulate, rng, XI };
