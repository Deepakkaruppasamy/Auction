// The built-in player pool (every IPL player, 2008 to 2026) and the ready-made lists the lobby can load from it.
const U = require('./util');
const SAMPLE = require('../sample');

const SAMPLE_PLAYERS = U.parsePlayers(SAMPLE.PLAYERS); // parsed once; rooms copy it
const matches = (p) => parseInt(p.stats && p.stats.Matches, 10) || 0;
const byRank = (p) => p.rank || p.id + 1;
const PRESETS = {
  all: { label: 'Everyone, 2008–2026', test: () => true, rank: byRank },
  current: { label: 'Current era (played IPL 2024–26)', test: (p) => p.formRank > 0, rank: (p) => p.formRank },
  top250: { label: 'All-time top 250', test: () => true, rank: byRank, limit: 250 },
  legends: { label: 'Retired legends (best 200 not seen since 2023)', test: (p) => !p.formRank, rank: byRank, limit: 200 },
};
const MIN_MATCHES = [0, 5, 10, 25, 50, 100];
const ROLE_ORDER = ['Batter', 'All-rounder', 'Wicketkeeper', 'Bowler'];
const SET_SIZE = { Batter: 8, 'All-rounder': 8, Wicketkeeper: 6, Bowler: 8 };
const PLURAL = { Batter: 'Batters', 'All-rounder': 'All-rounders', Wicketkeeper: 'Wicketkeepers', Bowler: 'Bowlers' };
// Share of players in each base price tier, best players first (the same split as the built-in list); the rest get the lowest slab.
const TIERS = [0.099, 0.049, 0.037, 0.062, 0.099, 0.124, 0.148];

function select(preset, minMatches) {
  const P = PRESETS[preset];
  if (!P) U.fail('Unknown player list.');
  const list = SAMPLE_PLAYERS.filter((p) => P.test(p) && matches(p) >= minMatches).sort((a, b) => P.rank(a) - P.rank(b));
  return P.limit ? list.slice(0, P.limit) : list;
}

// Price and group players who are sorted best first: base price tiers, then two marquee sets,
// then rounds of capped and uncapped sets by role, as in the IPL. Ids follow the new auction order.
function arrange(list, cfg) {
  const slabs = U.parseNums(cfg.baseSlabs, true).reverse(); // highest first
  const slab = (tier) => Math.max(cfg.minBase, slabs[Math.min(slabs.length - 1, Math.floor((tier * slabs.length) / 8))] || cfg.minBase);
  let i = 0;
  TIERS.forEach((share, tier) => {
    const k = Math.round(share * list.length);
    for (const p of list.slice(i, i + k)) p.base = slab(tier);
    i += k;
  });
  for (const p of list.slice(i)) p.base = slab(7);
  const marquee = list.length >= 60 ? 12 : list.length >= 30 ? 6 : 0;
  const order = list.slice(0, marquee).map((p, j) => Object.assign(p, { set: `Marquee ${Math.floor(j / 6) + 1}` }));
  const pools = [true, false].flatMap((capped) => ROLE_ORDER.map((role) => ({ capped, role, left: list.slice(marquee).filter((p) => p.capped === capped && p.role === role) })));
  for (let round = 1; pools.some((x) => x.left.length); round++) {
    for (const x of pools) for (const p of x.left.splice(0, SET_SIZE[x.role])) order.push(Object.assign(p, { set: `${x.capped ? '' : 'Uncapped '}${PLURAL[x.role]} ${round}` }));
  }
  return order.map((p, id) => Object.assign(p, { id, ...U.FRESH }));
}

// A fresh copy of a ready-made list (limit = only its best players). The full list with no minimum keeps the
// built-in prices and sets.
function build(preset, minMatches, cfg, limit = 0) {
  if (preset === 'all' && !minMatches && !limit) return SAMPLE_PLAYERS.map((p) => ({ ...p }));
  const list = select(preset, minMatches);
  return arrange((limit ? list.slice(0, limit) : list).map((p) => ({ ...p })), cfg);
}

// For the lobby: each list's size at each minimum number of matches.
const INFO = Object.entries(PRESETS).map(([id, P]) => ({ id, label: P.label, counts: Object.fromEntries(MIN_MATCHES.map((m) => [m, select(id, m).length])) }));

module.exports = { SAMPLE_PLAYERS, PRESETS, MIN_MATCHES, INFO, build, arrange };
