// rating.js — player points, best XI and squad ratings. Runs in the browser (window.Rating) and on the server,
// where the computer-controlled teams use it to value players.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Rating = factory();
}(typeof self !== 'undefined' ? self : this, () => {
  // Stat columns are free-form, so match the usual names for each figure.
  const KEYS = {
    m: /^(m|mat|mats|matches|games|apps)$/i,
    runs: /^(r|runs)$/i,
    sr: /^(sr|s\/r|strike ?rate)$/i,
    avg: /^(avg|ave|average)$/i,
    wk: /^(w|wk|wkt|wkts|wickets?)$/i,
    econ: /^(e|eco|econ|economy|er|rpo)$/i,
  };
  const num = (v) => { const n = parseFloat(String(v ?? '').replace(/[,\s]/g, '')); return Number.isFinite(n) ? n : null; };
  function stat(p, key) {
    for (const [k, v] of Object.entries(p.stats || {})) if (KEYS[key].test(String(k).trim())) return num(v);
    return null;
  }
  const clamp = (x) => Math.max(0, Math.min(100, x));
  const PRIOR = { Batter: [42, 3], Wicketkeeper: [36, 0], 'All-rounder': [30, 32], Bowler: [5, 42] }; // [batting, bowling] with no stats
  const BOWL_OPTION = 28; // bowling points that make a player one of the XI's five bowling options
  const MAX_OVERSEAS_XI = 4;

  // Batting and bowling points out of 100, and q, the player's overall value.
  // Few matches means the stats are trusted less and the role's usual level counts more.
  function points(p) {
    const [pb, pw] = PRIOR[p.role] || PRIOR.Batter;
    const hint = 0.8 + 0.5 * Math.min(1, (p.base || 0) / 200); // a high base price suggests a better player when stats are missing
    let bat = pb * hint; let bowl = pw * hint;
    const m = stat(p, 'm');
    if (m > 0) {
      const trust = m / (m + 8);
      const runs = stat(p, 'runs'); const sr = stat(p, 'sr'); const wk = stat(p, 'wk'); const econ = stat(p, 'econ');
      if (runs != null) bat = trust * clamp((runs / m) * ((sr || 120) / 130) ** 1.2 * 2.6) + (1 - trust) * bat;
      if (wk != null) bowl = trust * clamp((wk / m) * Math.min(1.35, 7.8 / Math.max(econ || 8.5, 4)) * 68) + (1 - trust) * bowl;
    }
    bat = Math.round(bat); bowl = Math.round(bowl);
    const q = Math.min(100, Math.round(Math.max(bat, bowl) + 0.35 * Math.min(bat, bowl) + (p.role === 'Wicketkeeper' ? 4 : 0)));
    return { bat, bowl, q };
  }

  // How much of a squad place's money a player is worth to a team: about 0.1 for a weak player, 1 at a rating of 62,
  // 3.5 at 100. The computer teams and the expected prices both use it.
  const worth = (q) => 0.08 + (q / 62) ** 2.6;

  const isOs = (p) => String(p.country || '').trim().toLowerCase() !== 'india';
  const isWK = (p) => p.role === 'Wicketkeeper';

  // Best playing XI: at most 4 overseas players, a wicketkeeper and five bowling options when the squad has them.
  function bestXI(list, pointsOf = points) {
    const pts = new Map(list.map((p) => [p, pointsOf(p)]));
    const q = (p) => pts.get(p).q;
    const canBowl = (p) => pts.get(p).bowl >= BOWL_OPTION;
    const sorted = list.slice().sort((a, b) => q(b) - q(a));
    const xi = [];
    const os = () => xi.filter(isOs).length;
    for (const p of sorted) if (xi.length < 11 && (!isOs(p) || os() < MAX_OVERSEAS_XI)) xi.push(p);
    const bench = () => sorted.filter((p) => !xi.includes(p));
    // Bring in the best bench player who meets `need`, dropping the weakest player that `keep` does not protect.
    const swap = (need, keep) => {
      const cand = bench().find((p) => need(p) && (!isOs(p) || os() < MAX_OVERSEAS_XI || xi.some((x) => isOs(x) && !keep(x))));
      if (!cand) return false;
      if (xi.length < 11 && (!isOs(cand) || os() < MAX_OVERSEAS_XI)) { xi.push(cand); return true; }
      const out = xi.filter((x) => !keep(x) && (!isOs(cand) || isOs(x) || os() < MAX_OVERSEAS_XI)).sort((a, b) => q(a) - q(b))[0];
      if (!out) return false;
      xi[xi.indexOf(out)] = cand;
      return true;
    };
    const bowlers = () => xi.filter(canBowl).length;
    if (!xi.some(isWK)) swap(isWK, (x) => canBowl(x) && bowlers() <= 5);
    for (let i = 0; i < 5 && bowlers() < 5; i++) if (!swap(canBowl, (x) => canBowl(x) || (isWK(x) && xi.filter(isWK).length === 1))) break;
    xi.sort((a, b) => pts.get(b).bat - pts.get(a).bat); // roughly the batting order
    return { xi, bench: bench(), pts };
  }

  // Squad rating out of 100: the XI's top 6 batters and top 5 bowlers, plus a little for bench strength.
  function rate(list, pointsOf = points) {
    const { xi, bench, pts } = bestXI(list, pointsOf);
    const avgTop = (arr, k, f) => { const v = arr.map(f).sort((a, b) => b - a).slice(0, k); return v.reduce((s, x) => s + x, 0) / k; };
    const batting = avgTop(xi, 6, (p) => pts.get(p).bat);
    const bowling = avgTop(xi, 5, (p) => pts.get(p).bowl);
    const depth = avgTop(bench, 4, (p) => pts.get(p).q);
    const notes = [];
    if (xi.length < 11) notes.push(`only ${xi.length} player${xi.length === 1 ? '' : 's'}`);
    if (list.length && !xi.some(isWK)) notes.push('no wicketkeeper');
    const opts = xi.filter((p) => pts.get(p).bowl >= BOWL_OPTION).length;
    if (xi.length >= 11 && opts < 5) notes.push(`${opts} bowling options`);
    return {
      overall: Math.round(0.46 * batting + 0.46 * bowling + 0.08 * depth), batting: Math.round(batting), bowling: Math.round(bowling),
      depth: Math.round(depth), xi, bench, pts, notes,
    };
  }

  return { KEYS, BOWL_OPTION, stat, points, worth, bestXI, rate };
}));
