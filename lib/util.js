// Shared helpers. All money is in lakhs (100 L = 1 Cr).
const crypto = require('crypto');

const ROLES = ['Batter', 'Wicketkeeper', 'All-rounder', 'Bowler'];
const TYPES = {
  english: 'English (rising bids)',
  dutch: 'Dutch (falling price)',
  sealed1: 'Sealed bid (highest pays own bid)',
  sealed2: 'Vickrey (highest pays 2nd price)',
};
const DEFAULT_CFG = {
  purse: 12000, min: 18, max: 25, os: 8, minBase: 30,
  increments: '0:5,100:10,200:20,500:25', baseSlabs: '30,40,50,75,100,125,150,200',
  type: 'english', timer: 15, sealedTime: 30, dutchMult: 5, dutchSteps: 12, dutchTick: 2,
  autoNext: 5, shuffle: false, autoBid: true, timeouts: 1, timeoutSecs: 60,
  rtm: true, rtmCards: 2, rtmTime: 15, rtmRaise: true,
  linkRetainRtm: false, maxRetain: 6, maxRetainCapped: 5, maxRetainUncapped: 2,
  retainSlabs: '1800,1400,1100,1800,1400', retainUncapped: 400,
  accelAfter: 26, accelPicks: 8, // accelerated round opens by itself once the auction passes this many sets (0 = never)
  breakAfter: '', breakMins: 3, // strategic breaks after these set numbers (e.g. "4,8"), each this many minutes
  roleMin: { Batter: 0, Wicketkeeper: 0, 'All-rounder': 0, Bowler: 0 },
  roleMax: { Batter: 0, Wicketkeeper: 0, 'All-rounder': 0, Bowler: 0 },
};
const CFG_NUM = {
  purse: [100, 1e6], min: [1, 50], max: [1, 50], os: [0, 50], minBase: [5, 1e4],
  timer: [5, 300], sealedTime: [5, 600], dutchMult: [2, 50], dutchSteps: [2, 100], dutchTick: [1, 30],
  autoNext: [0, 60], timeouts: [0, 5], timeoutSecs: [10, 300], rtmCards: [0, 10], rtmTime: [5, 120],
  maxRetain: [0, 25], maxRetainCapped: [0, 25], maxRetainUncapped: [0, 25], retainUncapped: [5, 1e5],
  accelAfter: [0, 500], accelPicks: [1, 40], breakMins: [1, 30],
};
const CFG_BOOL = ['shuffle', 'autoBid', 'rtm', 'rtmRaise', 'linkRetainRtm'];

const now = () => Date.now();
const r5 = (n) => Math.max(5, Math.round(n / 5) * 5);
const token = () => crypto.randomBytes(12).toString('hex');
const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`);
const isOverseas = (p) => String(p.country || '').trim().toLowerCase() !== 'india';
const fail = (msg) => { throw new Error(msg); };
const clampInt = (v, lo, hi, dflt) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
};
const str = (v, max) => String(v ?? '').trim().slice(0, max);
// A player's auction fields before they are sold. value: expected price when they came up, sale: order of the sale,
// nb: number of bids on them.
const FRESH = { status: 'pending', soldTo: null, price: 0, via: null, type: null, value: 0, sale: 0, nb: 0 };
// "4, 8" -> [4, 8]: set numbers after which the auction takes a strategic break.
const setNums = (text) => [...new Set(String(text || '').split(/[,\s]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0 && n <= 500))].sort((a, b) => a - b).slice(0, 10);

function hashSecret(secret) {
  const salt = crypto.randomBytes(8).toString('hex');
  return `${salt}:${crypto.scryptSync(String(secret), salt, 32).toString('hex')}`;
}
function checkSecret(secret, stored) {
  if (!stored || typeof stored !== 'string' || !stored.includes(':')) return false;
  const [salt, h] = stored.split(':');
  const ref = Buffer.from(h, 'hex');
  const test = crypto.scryptSync(String(secret), salt, 32);
  return ref.length === test.length && crypto.timingSafeEqual(ref, test);
}

// "20,30,50" -> [20,30,50]. sorted=true also sorts and removes duplicates.
function parseNums(text, sorted) {
  const list = String(text || '').split(/[,\s]+/).map((x) => parseInt(x, 10)).filter((n) => n > 0).map(r5);
  return sorted ? [...new Set(list)].sort((a, b) => a - b) : list;
}
// "0:5,100:10" -> [[0,5],[100,10]] (from-amount : step)
function parseIncrements(text) {
  const out = String(text || '').split(',').map((pair) => pair.split(':').map((x) => parseInt(x, 10)))
    .filter(([from, step]) => from >= 0 && step > 0).map(([from, step]) => [from, r5(step)])
    .sort((a, b) => a[0] - b[0]);
  return out.length ? out : [[0, 5], [100, 10], [200, 20], [500, 25]];
}

function sanitizeCfg(input = {}, current = DEFAULT_CFG) {
  const c = { ...DEFAULT_CFG, ...current, roleMin: { ...DEFAULT_CFG.roleMin, ...(current.roleMin || {}) }, roleMax: { ...DEFAULT_CFG.roleMax, ...(current.roleMax || {}) } };
  for (const [k, [lo, hi]] of Object.entries(CFG_NUM)) if (input[k] !== undefined) c[k] = clampInt(input[k], lo, hi, c[k]);
  for (const k of CFG_BOOL) if (input[k] !== undefined) c[k] = !!input[k];
  if (TYPES[input.type]) c.type = input.type;
  if (input.increments !== undefined) c.increments = parseIncrements(input.increments).map(([a, b]) => `${a}:${b}`).join(',');
  if (input.baseSlabs !== undefined) c.baseSlabs = parseNums(input.baseSlabs, true).join(',') || DEFAULT_CFG.baseSlabs;
  if (input.retainSlabs !== undefined) c.retainSlabs = parseNums(input.retainSlabs, false).join(',') || DEFAULT_CFG.retainSlabs;
  if (input.breakAfter !== undefined) c.breakAfter = setNums(input.breakAfter).join(',');
  for (const r of ROLES) {
    if (input.roleMin && input.roleMin[r] !== undefined) c.roleMin[r] = clampInt(input.roleMin[r], 0, 25, 0);
    if (input.roleMax && input.roleMax[r] !== undefined) c.roleMax[r] = clampInt(input.roleMax[r], 0, 50, 0);
  }
  if (c.min > c.max) fail('Min squad size cannot be more than max squad size.');
  const roleMins = ROLES.reduce((s, r) => s + c.roleMin[r], 0);
  if (roleMins > c.max) fail('Role minimums add up to more than the max squad size.');
  return c;
}

function splitCSV(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}
function normRole(r) {
  const s = String(r || '').toLowerCase();
  if (/wk|keep/.test(s)) return 'Wicketkeeper';
  if (/all|^ar$/.test(s)) return 'All-rounder';
  if (/bowl/.test(s)) return 'Bowler';
  return 'Batter';
}
// A photo is a web address or a path on this site, such as /players/virat-kohli.jpg (never //host).
const safeUrl = (u) => {
  const s = String(u || '').trim();
  return /^https?:\/\/[^\s"'<>]+$/i.test(s) || /^\/(?!\/)[\w\-.~%/]+$/.test(s) ? s.slice(0, 400) : '';
};

const COLS = {
  name: ['name', 'player', 'player name'], role: ['role', 'skill', 'speciality', 'specialism'],
  country: ['country', 'nationality'], base: ['base', 'base price', 'baseprice', 'base (l)', 'base price (l)'],
  set: ['set', 'category', 'pool'], prevTeam: ['prevteam', 'prev team', 'previous team', 'prev', 'rtm team'],
  capped: ['capped', 'capped/uncapped', 'c/u'], photo: ['photo', 'image', 'img', 'photo url', 'picture'],
  credit: ['credit', 'photo credit', 'image credit', 'photo by'],
  rank: ['rank', 'all-time rank', 'overall rank'], formRank: ['formrank', 'form rank'], form: ['form', 'recent form'],
};
const MAX_STATS = 12;
// rank: all-time rank, formRank: rank over recent seasons (0 = none), form: a line about recent form.
const ranks = (rank, formRank, form) => ({ rank: clampInt(rank, 0, 1e5, 0), formRank: clampInt(formRank, 0, 1e5, 0), form: str(form, 120) });
function parsePlayers(text, defBase = 30) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let raw = ['name', 'role', 'country', 'base', 'set', 'prevTeam', 'capped', 'photo'];
  if (lines.length && splitCSV(lines[0]).some((h) => COLS.name.includes(h.toLowerCase()))) raw = splitCSV(lines.shift());
  const header = raw.map((h) => h.toLowerCase());
  const idx = Object.fromEntries(Object.entries(COLS).map(([f, names]) => [f, header.findIndex((h) => names.includes(h))]));
  const known = new Set(Object.values(idx));
  const statCols = raw.map((h, i) => [h, i]).filter(([h, i]) => h && !known.has(i)).slice(0, MAX_STATS);
  const players = lines.slice(0, 2000).map(splitCSV).filter((c) => idx.name >= 0 && str(c[idx.name], 60)).map((c, i) => {
    const get = (f) => (idx[f] >= 0 ? str(c[idx[f]], 400) : '');
    const set = get('set').slice(0, 40) || 'General';
    const cap = get('capped').toLowerCase();
    const stats = {};
    for (const [h, j] of statCols) if (str(c[j], 20)) stats[str(h, 20)] = str(c[j], 20);
    return {
      id: i, name: get('name').slice(0, 60), role: normRole(get('role')), country: get('country').slice(0, 30) || 'India',
      base: r5(parseInt(get('base'), 10) || defBase), set, prevTeam: get('prevTeam').toUpperCase().slice(0, 5),
      capped: cap ? !/^(no|n|false|0|uncapped|u)$/.test(cap) : !/uncapped/i.test(set),
      photo: safeUrl(get('photo')), credit: get('credit').slice(0, 160), ...ranks(get('rank'), get('formRank'), get('form')),
      stats, ...FRESH,
    };
  });
  if (!players.length) fail('Add at least one player (CSV needs a name column).');
  return players;
}

// A team keeps its id while its short code stays the same, so its owners stay signed in.
function parseTeams(text, cfg, old = []) {
  const rows = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 20).map((l, i) => {
    const [name, code, color] = splitCSV(l);
    const c = str(code || name.replace(/[^a-z]/gi, '').slice(0, 3), 5).toUpperCase() || `T${i + 1}`;
    return { name, c, color, prev: old.find((t) => t.code === c) };
  });
  const used = new Set(rows.filter((r) => r.prev).map((r) => r.prev.id)); let n = 0;
  const teams = rows.map(({ name, c, color, prev }) => {
    let id = prev && prev.id;
    if (!id) { while (used.has(`t${n}`)) n++; id = `t${n}`; used.add(id); }
    return {
      id, name: str(name, 40) || c, code: c, color: /^#[0-9a-f]{3,8}$/i.test(color) ? color : '#00e5ff',
      purse: cfg.purse, rtmLeft: cfg.rtm ? cfg.rtmCards : 0, timeoutsLeft: cfg.timeouts,
      token: prev ? prev.token : null, pinHash: prev ? prev.pinHash : null, owners: prev ? prev.owners : [], wishlist: {}, bot: !!(prev && prev.bot),
      logo: prev ? prev.logo || '' : '',
    };
  });
  if (teams.length < 2) fail('Add at least 2 teams.');
  if (new Set(teams.map((t) => t.code)).size !== teams.length) fail('Team short codes must be unique.');
  return teams;
}

// Simple sliding-window rate limiter: allow(key) -> true/false.
function limiter(limit, windowMs) {
  const hits = new Map();
  return (key) => {
    const t = now();
    if (hits.size > 20000) hits.clear();
    const arr = (hits.get(key) || []).filter((x) => t - x < windowMs);
    const ok = arr.length < limit;
    if (ok) arr.push(t);
    hits.set(key, arr);
    return ok;
  };
}

module.exports = {
  ROLES, TYPES, DEFAULT_CFG, MAX_STATS, FRESH, setNums, ranks, now, r5, token, money, isOverseas, fail, clampInt, str,
  hashSecret, checkSecret, parseNums, parseIncrements, sanitizeCfg, parsePlayers, parseTeams, limiter, safeUrl,
};
