// Ready-made rule sets for the lobby. Applying one sets every rule (and for some the teams or the player list), and
// resets purses and retentions like saving the setup does. Anything can still be changed afterwards.
const U = require('./util');
const E = require('./engine');
const POOL = require('./pool');

const IPL_SLABS = '30,40,50,75,100,125,150,200';
const RULES = {
  ipl2025: {
    label: 'IPL 2025 mega auction',
    about: '₹120 Cr purse, 18–25 players, 8 overseas. Up to 6 retentions (₹18, 14, 11, 18, 14 Cr; uncapped ₹4 Cr) and an RTM card for each one not used, with the winner\'s final raise. Accelerated round after set 26.',
    cfg: {
      purse: 12000, min: 18, max: 25, os: 8, minBase: 30, baseSlabs: IPL_SLABS, increments: '0:5,100:10,200:20,500:25', type: 'english', timer: 15, autoNext: 5,
      rtm: true, rtmCards: 6, rtmRaise: true, linkRetainRtm: true, maxRetain: 6, maxRetainCapped: 5, maxRetainUncapped: 2,
      retainSlabs: '1800,1400,1100,1800,1400', retainUncapped: 400, timeouts: 1, accelAfter: 26, accelPicks: 8,
    },
  },
  mini: {
    label: 'IPL mini auction',
    about: 'Teams keep most of their squad: retain as many players as you like at the price you type, then auction the rest. ₹120 Cr purse, 18–25 players, 8 overseas, no RTM. Accelerated round after set 10.',
    cfg: {
      purse: 12000, min: 18, max: 25, os: 8, minBase: 30, baseSlabs: IPL_SLABS, increments: '0:5,100:10,200:20,500:25', type: 'english', timer: 15, autoNext: 5,
      rtm: false, rtmCards: 0, linkRetainRtm: false, maxRetain: 25, maxRetainCapped: 25, maxRetainUncapped: 25, timeouts: 1, accelAfter: 10, accelPicks: 6,
    },
  },
  wpl: {
    label: 'WPL auction',
    about: '5 teams, ₹15 Cr purse, 15–18 players, 6 overseas, base prices ₹10–50 L. Up to 5 retentions (₹3.5, 2.5, 1.75, 1 Cr and ₹50 L; uncapped ₹50 L) and an RTM card for each one not used. Load your own WPL player list as a CSV: the current list is re-priced to these base prices.',
    teams: 'Mumbai, MUM, #004ba0\nDelhi, DEL, #17479e\nBengaluru, BLR, #d1171b\nGujarat, GUJ, #f26522\nUttar Pradesh, UP, #6a3fb5',
    cfg: {
      purse: 1500, min: 15, max: 18, os: 6, minBase: 10, baseSlabs: '10,20,30,40,50', increments: '0:5,100:10,200:20', type: 'english', timer: 15, autoNext: 5,
      rtm: true, rtmCards: 5, rtmRaise: false, linkRetainRtm: true, maxRetain: 5, maxRetainCapped: 5, maxRetainUncapped: 2,
      retainSlabs: '350,250,175,100,50', retainUncapped: 50, timeouts: 1, accelAfter: 0,
    },
  },
  quick: {
    label: 'Quick 30-minute game',
    about: 'The best 14 current players per team, 11–14 players a team, ₹60 Cr purse, 5 overseas, bigger bid steps, 7-second bidding and the next player after 2 seconds. No retentions or RTM.',
    cfg: {
      purse: 6000, min: 11, max: 14, os: 5, minBase: 30, baseSlabs: IPL_SLABS, increments: '0:10,100:25,200:50,500:100', type: 'english', timer: 7, autoNext: 2,
      sealedTime: 15, dutchSteps: 10, dutchTick: 1, rtm: false, rtmCards: 0, maxRetain: 0, maxRetainCapped: 0, maxRetainUncapped: 0, timeouts: 0, accelAfter: 0,
    },
    pool: { preset: 'current', perTeam: 14 },
  },
};
const INFO = Object.entries(RULES).map(([id, r]) => ({ id, label: r.label, about: r.about }));
const noRoles = () => Object.fromEntries(U.ROLES.map((r) => [r, 0]));

// Base prices moved onto new slabs: scaled by the change in the top slab, then the nearest slab (ties go up).
function reprice(players, from, to, minBase) {
  const a = U.parseNums(from, true); const b = U.parseNums(to, true);
  if (a.join() === b.join() || !b.length) return;
  const k = b[b.length - 1] / (a[a.length - 1] || b[b.length - 1]);
  for (const p of players) {
    const want = p.base * k;
    p.base = Math.max(minBase, b.reduce((best, s) => (Math.abs(s - want) <= Math.abs(best - want) ? s : best), b[0]));
  }
}

function apply(room, id) {
  const R = RULES[id];
  if (!R) U.fail('Unknown rule set.');
  if (room.phase !== 'lobby') U.fail('Rules can only change before the auction starts.');
  const cfg = U.sanitizeCfg({ ...R.cfg, breakAfter: '', roleMin: noRoles(), roleMax: noRoles() }, U.DEFAULT_CFG);
  const teams = R.teams ? U.parseTeams(R.teams, cfg, room.teams) : room.teams;
  for (const t of teams) Object.assign(t, { purse: cfg.purse, timeoutsLeft: cfg.timeouts, wishlist: {} });
  let players; let pool = room.pool;
  if (R.pool) {
    const limit = teams.length * R.pool.perTeam;
    players = POOL.build(R.pool.preset, 0, cfg, limit);
    pool = { preset: R.pool.preset, minMatches: 0, limit };
  } else {
    players = room.players.map((p) => (p.status === 'withdrawn' ? p : Object.assign(p, U.FRESH)));
    reprice(players, room.cfg.baseSlabs, cfg.baseSlabs, cfg.minBase);
  }
  Object.assign(room, { cfg, teams, players, pool, rules: id, queue: [], bids: [], trades: [], fillUp: false, nominations: null, brk: null, breaksDone: [] });
  E.applyRtm(room);
  E.log(room, `📋 Rules: ${R.label}`);
}
// Whether cfg still has every rule the set gives (so the lobby can keep showing its name after Save setup).
const matches = (id, cfg) => !!RULES[id] && Object.entries(RULES[id].cfg).every(([k, v]) => cfg[k] === v);

module.exports = { RULES, INFO, apply, matches };
