// charts.js — small SVG charts for the Summary tab: purse left over the auction (one team highlighted, the rest in
// grey), spending by role (stacked bars) and average price by set (bars). Each has a hover / focus tooltip and a table
// view. Colours come from CSS variables (--s1…--s4, --deemph, --grid, --axis) set for the dark and light themes.
const CHARTS = new Map(); // chart id -> data the pointer handlers read
const crore = (l) => (!l ? '₹0' : l >= 100 ? `₹${+(l / 100).toFixed(l >= 1000 ? 0 : 1)} Cr` : `₹${l} L`);
const SVGNS = 'http://www.w3.org/2000/svg';

// Clean axis ticks: 0, step, 2·step… up to max, with about `n` of them.
function niceTicks(max, n = 4) {
  if (!(max > 0)) return [0];
  const raw = max / n; const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw);
  const out = [];
  for (let v = 0; v <= max + step * 0.001; v += step) out.push(Math.round(v * 100) / 100);
  if (out[out.length - 1] < max) out.push(out[out.length - 1] + step);
  return out;
}

// The frame every chart sits in: title, subtitle, a "Table" toggle, the plot and its table twin.
function chartFrame(id, title, sub, body, table, legend = '') {
  const showTable = $(id) && $(id).dataset.table === '1';
  return `<figure class="chart" id="${id}" data-table="${showTable ? 1 : 0}"><figcaption><span><b>${esc(title)}</b><span class="muted small">${sub}</span></span>
    <button class="btn-sm btn-ghost" data-a="chartTable" data-id="${id}" aria-pressed="${showTable}">${showTable ? 'Chart' : 'Table'}</button></figcaption>
    ${legend ? `<div class="chart-legend">${legend}</div>` : ''}<div class="chart-body ${showTable ? 'hidden' : ''}">${body}</div>
    <div class="chart-table table-wrap ${showTable ? '' : 'hidden'}">${table}</div></figure>`;
}
UI.chartTable = (d) => { const f = $(d.id); f.dataset.table = f.dataset.table === '1' ? '0' : '1'; renderSummary(); };
const emptyChart = (text) => `<div class="chart-empty muted small">${esc(text)}</div>`;

// ---------------------------------------------------------------- purse left over the auction
// series: [{ id, code, name, pts: [purse after 0, 1, 2… sales] }]; hi = the team drawn in colour.
function purseChart(id, series, hi, width) {
  const n = series.length ? series[0].pts.length - 1 : 0;
  if (n < 1) return chartFrame(id, 'Purse left as players were sold', '', emptyChart('The chart appears after the first sale.'), '');
  const top = series.find((s) => s.id === hi);
  const endText = top ? `${top.code} ${crore(top.pts[n])}` : '';
  const W = Math.max(300, width); const H = 240; const m = { l: 52, r: Math.max(56, Math.round(endText.length * 7.4) + 16), t: 12, b: 30 };
  const max = Math.max(...series.flatMap((s) => s.pts), 1); // lakhs
  const yt = niceTicks(max / 100); const ymax = yt[yt.length - 1] * 100; // ticks in crores
  const x = (i) => m.l + (i / n) * (W - m.l - m.r); const y = (v) => m.t + (1 - v / ymax) * (H - m.t - m.b);
  const xt = niceTicks(n, Math.max(2, Math.floor((W - m.l - m.r) / 90))).filter((v) => v <= n && Number.isInteger(v));
  const path = (s) => s.pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const grid = yt.map((v) => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v * 100)}" y2="${y(v * 100)}" class="grid"/><text x="${m.l - 8}" y="${y(v * 100) + 4}" class="tick" text-anchor="end">${crore(v * 100)}</text>`).join('');
  const xticks = xt.map((v) => `<text x="${x(v)}" y="${H - 10}" class="tick" text-anchor="middle">${v}</text>`).join('');
  const others = series.filter((s) => s !== top).map((s) => `<path d="${path(s)}" class="line deemph"/>`).join('');
  const last = top ? top.pts[n] : 0;
  const hiLine = top ? `<path d="${path(top)}" class="line hi"/><circle cx="${x(n)}" cy="${y(last)}" r="4" class="dot hi"/>
    <text x="${x(n) + 9}" y="${y(last) + 4}" class="end-label">${esc(endText)}</text>` : '';
  CHARTS.set(id, { series, hi, n, x, y, W, H, m });
  const svg = `<svg class="chart-svg" data-chart="${id}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Purse left by each team after each sale">
    ${grid}<line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" class="axis"/>${xticks}
    <text x="${W - m.r}" y="${H - 10}" class="tick" text-anchor="start" dx="6">sold</text>${others}${hiLine}
    <line class="crosshair hidden" y1="${m.t}" y2="${H - m.b}"/><rect class="hit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" tabindex="0"/></svg>`;
  const marks = [0, Math.round(n / 4), Math.round(n / 2), Math.round((3 * n) / 4), n].filter((v, i, a) => a.indexOf(v) === i);
  const table = `<table class="data"><tr><th>Team</th>${marks.map((v) => `<th class="num-col">${v ? `after ${v}` : 'start'}</th>`).join('')}</tr>${series.map((s) => `<tr class="${s.id === hi ? 'lead' : ''}"><td>${esc(s.name)}</td>${marks.map((v) => `<td class="num-col">${crore(s.pts[v])}</td>`).join('')}</tr>`).join('')}</table>`;
  const legend = top ? `<span><i class="key-line hi"></i>${esc(top.name)}</span><span><i class="key-line deemph"></i>Other teams</span>` : '';
  return chartFrame(id, 'Purse left as players were sold', `after each of the ${n} sale${n > 1 ? 's' : ''} (trades and purse changes not shown)`, svg, table, legend);
}

// ---------------------------------------------------------------- spending by role (stacked bars)
// rows: [{ id, code, name, parts: [lakhs per role] }], keys: role names (in colour order).
function roleChart(id, rows, keys, width, hi) {
  if (!rows.some((r) => r.parts.some(Boolean))) return chartFrame(id, 'Spending by role', '', emptyChart('Nothing spent yet.'), '');
  const W = Math.max(300, width); const bar = 18; const gap = 12; const m = { l: 60, r: 64, t: 8, b: 26 };
  const H = m.t + rows.length * (bar + gap) + m.b;
  const max = Math.max(...rows.map((r) => r.parts.reduce((s, v) => s + v, 0)), 1);
  const xt = niceTicks(max / 100, Math.max(2, Math.floor((W - m.l - m.r) / 80))); const xmax = xt[xt.length - 1] * 100;
  const x = (v) => m.l + (v / xmax) * (W - m.l - m.r);
  const grid = xt.map((v) => `<line x1="${x(v * 100)}" x2="${x(v * 100)}" y1="${m.t}" y2="${H - m.b}" class="grid"/><text x="${x(v * 100)}" y="${H - 8}" class="tick" text-anchor="middle">${v ? `${v}` : '0'}</text>`).join('');
  const body = rows.map((r, i) => {
    const y0 = m.t + i * (bar + gap); const total = r.parts.reduce((s, v) => s + v, 0);
    let acc = 0; const segs = []; const tips = [[total ? crore(total) : '₹0', `${r.name}`]];
    const lastIdx = r.parts.reduce((li, v, k) => (v ? k : li), -1);
    r.parts.forEach((v, k) => {
      if (!v) return;
      const x0 = x(acc) + (acc ? 1 : 0); const x1 = x(acc + v) - (k === lastIdx ? 0 : 1); acc += v; // a 2px surface gap between segments
      const w = Math.max(1, x1 - x0);
      const shape = k === lastIdx ? roundEnd(x0, y0, w, bar) : `M${x0} ${y0}h${w}v${bar}h${-w}z`;
      const label = w >= 42 ? `<text x="${x0 + 6}" y="${y0 + bar / 2 + 4}" class="seg-label s${k + 1}">${ROLE_SHORT[keys[k]] || ''}</text>` : '';
      segs.push(`<path d="${shape}" class="seg s${k + 1}" data-tip="${esc(`${crore(v)}|${keys[k]} · ${r.code}`)}"/>${label}`);
      tips.push([crore(v), `${keys[k]}s`, `s${k + 1}`]);
    });
    return `<g class="bar-row ${r.id === hi ? 'hi' : ''}" tabindex="0" data-tips="${esc(JSON.stringify(tips))}"><text x="${m.l - 8}" y="${y0 + bar / 2 + 4}" class="row-label" text-anchor="end">${esc(r.code)}</text>${segs.join('')}
      <text x="${x(total) + 6}" y="${y0 + bar / 2 + 4}" class="bar-value">${total ? crore(total) : ''}</text></g>`;
  }).join('');
  const svg = `<svg class="chart-svg" data-chart="${id}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Money each team spent on each role">${grid}
    <line x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}" class="axis"/>${body}</svg>`;
  const legend = keys.map((k, i) => `<span><i class="key-box s${i + 1}"></i>${esc(k)}s</span>`).join('');
  const table = `<table class="data"><tr><th>Team</th>${keys.map((k) => `<th class="num-col">${esc(k)}s</th>`).join('')}<th class="num-col">Total</th></tr>${rows.map((r) => `<tr><td>${esc(r.name)}</td>${r.parts.map((v) => `<td class="num-col">${v ? crore(v) : '—'}</td>`).join('')}<td class="num-col">${crore(r.parts.reduce((s, v) => s + v, 0))}</td></tr>`).join('')}</table>`;
  return chartFrame(id, 'Spending by role', '₹ Cr on each squad, retentions included', svg, table, legend);
}
// A bar with a 4px rounded data end on the right and a square end at the baseline.
function roundEnd(x0, y0, w, h) {
  const r = Math.min(4, w / 2, h / 2);
  return `M${x0} ${y0}h${w - r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - r)}z`;
}

// ---------------------------------------------------------------- average price by set (bars)
// rows: [{ set, avg, n, top }] in auction order.
function setChart(id, rows, width) {
  if (!rows.length) return chartFrame(id, 'Average price by set', '', emptyChart('The chart appears after the first sale.'), '');
  const W = Math.max(300, width); const bar = 14; const gap = 8;
  const short = (t) => (t.length > 24 ? `${t.slice(0, 23)}…` : t);
  const labelW = Math.min(170, Math.max(...rows.map((r) => short(r.set).length)) * 6.4 + 10); const m = { l: labelW, r: 64, t: 6, b: 26 };
  const H = m.t + rows.length * (bar + gap) + m.b;
  const max = Math.max(...rows.map((r) => r.avg), 1);
  const xt = niceTicks(max / 100, Math.max(2, Math.floor((W - m.l - m.r) / 80))); const xmax = xt[xt.length - 1] * 100;
  const x = (v) => m.l + (v / xmax) * (W - m.l - m.r);
  const grid = xt.map((v) => `<line x1="${x(v * 100)}" x2="${x(v * 100)}" y1="${m.t}" y2="${H - m.b}" class="grid"/><text x="${x(v * 100)}" y="${H - 8}" class="tick" text-anchor="middle">${v}</text>`).join('');
  const body = rows.map((r, i) => {
    const y0 = m.t + i * (bar + gap); const w = Math.max(2, x(r.avg) - m.l);
    return `<g class="bar-row" tabindex="0" data-tips="${esc(JSON.stringify([[`${crore(r.avg)} average`, r.set], [`${r.n} sold`, `top: ${r.top}`]]))}"><text x="${m.l - 8}" y="${y0 + bar / 2 + 4}" class="row-label" text-anchor="end">${esc(short(r.set))}</text>
      <path d="${roundEnd(m.l, y0, w, bar)}" class="seg s1" data-tip="${esc(`${crore(r.avg)} average|${r.set} · ${r.n} sold · top ${r.top}`)}"/>
      <text x="${m.l + w + 6}" y="${y0 + bar / 2 + 4}" class="bar-value">${crore(r.avg)}</text></g>`;
  }).join('');
  const svg = `<svg class="chart-svg" data-chart="${id}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Average price paid in each set">${grid}
    <line x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}" class="axis"/>${body}</svg>`;
  const table = `<table class="data"><tr><th>Set</th><th class="num-col">Average</th><th class="num-col">Sold</th><th>Top buy</th></tr>${rows.map((r) => `<tr><td>${esc(r.set)}</td><td class="num-col">${crore(r.avg)}</td><td class="num-col">${r.n}</td><td>${esc(r.top)}</td></tr>`).join('')}</table>`;
  return chartFrame(id, 'Average price by set', '₹ Cr, in auction order, retentions left out', svg, table);
}

// ---------------------------------------------------------------- tooltip (hover and keyboard focus)
const tipEl = document.createElement('div');
tipEl.className = 'chart-tip hidden'; tipEl.setAttribute('role', 'status');
document.body.appendChild(tipEl);
// rows: [{ value, label, cls, box }]: the value leads, the label follows; cls is a line key, box a swatch.
function showTip(px, py, rows) {
  tipEl.replaceChildren(...rows.map((r) => {
    const row = document.createElement('div'); row.className = 'tip-row';
    if (r.cls || r.box) { const k = document.createElement('i'); k.className = r.box ? `key-box ${r.box}` : `key-line ${r.cls}`; row.appendChild(k); }
    const v = document.createElement('b'); v.textContent = r.value; row.appendChild(v);
    const l = document.createElement('span'); l.textContent = r.label; row.appendChild(l);
    return row;
  }));
  tipEl.classList.remove('hidden');
  const w = tipEl.offsetWidth; const h = tipEl.offsetHeight;
  tipEl.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, px + 14))}px`;
  tipEl.style.top = `${Math.max(6, Math.min(innerHeight - h - 6, py - h - 10))}px`;
}
const hideTip = () => tipEl.classList.add('hidden');
// The purse chart: a crosshair at sale i and a tooltip listing every team there, highest purse first.
function purseAt(svg, i, clientX, clientY) {
  const c = CHARTS.get(svg.dataset.chart);
  if (!c) return;
  i = Math.max(0, Math.min(c.n, i)); svg.dataset.i = i;
  const ch = svg.querySelector('.crosshair');
  ch.setAttribute('x1', c.x(i)); ch.setAttribute('x2', c.x(i)); ch.classList.remove('hidden');
  const rows = c.series.slice().sort((a, b) => b.pts[i] - a.pts[i]).map((s) => ({ value: crore(s.pts[i]), label: s.code, cls: s.id === c.hi ? 'hi' : 'deemph' }));
  if (clientX === undefined) { const box = svg.getBoundingClientRect(); clientX = box.left + (c.x(i) / c.W) * box.width; clientY = box.top + 24; }
  showTip(clientX, clientY, [{ value: i ? `After ${i} sale${i > 1 ? 's' : ''}` : 'Start', label: '' }, ...rows]);
}
function purseHover(svg, clientX, clientY) {
  const c = CHARTS.get(svg.dataset.chart);
  if (!c) return;
  const box = svg.getBoundingClientRect();
  const px = ((clientX - box.left) / box.width) * c.W;
  purseAt(svg, Math.round(((px - c.m.l) / (c.W - c.m.l - c.m.r)) * c.n), clientX, clientY);
}
let tipOn = false;
function clearTips() {
  if (!tipOn) return;
  tipOn = false; hideTip();
  $$('.chart-svg .crosshair').forEach((l) => l.classList.add('hidden'));
}
document.addEventListener('pointermove', (e) => {
  const svg = e.target.closest && e.target.closest('svg.chart-svg');
  if (!svg) return clearTips();
  tipOn = true;
  if (svg.querySelector('.crosshair')) return purseHover(svg, e.clientX, e.clientY);
  const seg = e.target.closest('[data-tip]');
  if (!seg) return hideTip();
  const [value, label] = seg.dataset.tip.split('|');
  showTip(e.clientX, e.clientY, [{ value, label }]);
});
// Keyboard: Tab onto a chart. The purse chart starts at the latest sale and moves with the arrow keys; each bar row
// shows all of its numbers.
document.addEventListener('focusin', (e) => {
  const t = e.target;
  if (!t.closest || !t.closest('svg.chart-svg')) return;
  tipOn = true;
  const svg = t.closest('svg.chart-svg');
  if (svg.querySelector('.crosshair')) return purseAt(svg, CHARTS.get(svg.dataset.chart) ? CHARTS.get(svg.dataset.chart).n : 0);
  const g = t.closest('[data-tips]');
  if (!g) return;
  const box = g.getBoundingClientRect();
  showTip(box.left + Math.min(box.width, 220), box.top, JSON.parse(g.dataset.tips).map(([value, label, cls]) => ({ value, label, box: cls })));
});
document.addEventListener('focusout', clearTips);
document.addEventListener('keydown', (e) => {
  const svg = e.target.closest && e.target.closest('svg.chart-svg');
  if (!svg || !svg.querySelector('.crosshair') || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  const c = CHARTS.get(svg.dataset.chart); const i = +svg.dataset.i || 0;
  e.preventDefault();
  purseAt(svg, { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: c ? c.n : 0 }[e.key]);
});
