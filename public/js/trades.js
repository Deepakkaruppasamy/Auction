// trades.js — trade window: owners swap players (plus optional cash); the other team accepts or rejects.
let tradeTo = '';

function buildTrades() {
  $('tab-trades').innerHTML = '<div id="tr-head"></div><div id="tr-form"></div><div class="panel"><h3>Offers & completed trades</h3><div id="tr-list"></div></div>';
  $('tab-trades')._built = true;
}
function renderTrades() {
  if (!$('tab-trades')._built) buildTrades();
  const mt = myTeam(); const open = S.tradesOpen;
  patch($('tr-head'), `<div class="panel hud"><h3>🤝 Trade window <span class="status ${open ? 'sold' : 'unsold'}">${open ? 'open' : 'closed'}</span></h3>
    <p class="muted small">Teams swap players, optionally with cash. Each player's price moves with them: the receiving team pays it from its purse and the other team gets it back.</p>
    <div class="row host-only"><button class="${open ? 'btn-danger' : 'btn-primary'}" data-a="tradesToggle">${open ? 'Close trade window' : 'Open trade window'}</button></div>
    ${!open ? '<p class="small muted guest-only">The auctioneer opens the trade window, usually after the auction.</p>' : ''}</div>`);

  if (mt && open) {
    const others = S.teams.filter((t) => t.id !== mt.id);
    if (!others.some((t) => t.id === tradeTo)) tradeTo = others[0].id;
    const them = team(tradeTo);
    const list = (t, name) => squad(t).map((p) => `<label class="pick"><input type="checkbox" name="${name}" value="${p.id}"> ${esc(p.name)} <span class="muted small">${ROLE_SHORT[p.role]} · ${money(p.price)}</span></label>`).join('') || '<span class="muted small">No players</span>';
    const key = `${mt.id}-${tradeTo}-${squad(mt).map((p) => p.id).join('.')}-${squad(them).map((p) => p.id).join('.')}`;
    if (patchMode($('tr-form'), key, `<div class="panel"><h3>New offer</h3>
      <label>Trade with <select id="tr-to">${others.map((t) => `<option value="${t.id}" ${t.id === tradeTo ? 'selected' : ''}>${esc(t.name)}${t.bot ? ' 🤖' : ''}</option>`).join('')}</select></label>
      ${them.bot ? '<p class="muted small">🤖 The computer runs this team. It answers in a few seconds and accepts when the deal is worth more to it than what it gives up.</p>' : ''}
      <div class="trade-cols"><div><div class="label">You give · ${esc(mt.code)}</div><div class="pick-list">${list(mt, 'give')}</div></div>
        <div class="center big-code">⇄</div>
        <div><div class="label">You get · ${esc(them.code)}</div><div class="pick-list">${list(them, 'get')}</div></div></div>
      <div class="row"><label style="margin:0">Cash you pay them (₹ L, negative = they pay you) <input id="tr-cash" type="number" step="5" value="0"></label><button class="btn-primary" data-a="tradeSend">Send offer</button></div></div>`)) {
      $('tr-to').onchange = (e) => { tradeTo = e.target.value; renderTrades(); };
    }
  } else patchMode($('tr-form'), 'none', '');

  patch($('tr-list'), S.trades.slice().reverse().map((tr) => {
    const A = team(tr.from); const B = team(tr.to);
    const names = (ids) => ids.map((id) => esc(S.players[id] ? S.players[id].name : '?')).join(', ') || '—';
    let btns = '';
    if (tr.status === 'pending') {
      if (mt && tr.to === mt.id) btns = `<button class="btn-primary btn-sm" data-a="tradeRespond" data-id="${tr.id}" data-x="1">Accept</button><button class="btn-danger btn-sm" data-a="tradeRespond" data-id="${tr.id}" data-x="0">Reject</button>`;
      if (mt && tr.from === mt.id) btns = `<button class="btn-sm" data-a="tradeCancel" data-id="${tr.id}">Withdraw</button>`;
      if (isHost()) btns += `<button class="btn-sm" data-a="tradeVeto" data-id="${tr.id}">Veto</button>`;
    }
    const cls = tr.status === 'accepted' ? 'sold' : tr.status === 'pending' ? 'pending' : 'unsold';
    return `<div class="trade-card"><div class="row" style="margin:0 0 6px"><b>${tname(tr.from)} → ${tname(tr.to)}</b><span class="status ${cls}">${tr.status}</span><span class="muted small">${clock(tr.at)}</span><span class="spacer"></span>${btns}</div>
      <div class="small">${esc(A.code)} gives <b>${names(tr.give)}</b> · ${esc(B.code)} gives <b>${names(tr.get)}</b>${tr.cash ? ` · cash ${money(Math.abs(tr.cash))} ${tr.cash > 0 ? `${esc(A.code)} → ${esc(B.code)}` : `${esc(B.code)} → ${esc(A.code)}`}` : ''}</div></div>`;
  }).join('') || '<p class="muted">No trades yet.</p>');
}

UI.tradesToggle = () => act('tradesToggle', { open: !S.tradesOpen });
UI.tradeSend = () => {
  const ids = (name) => $$(`#tr-form input[name=${name}]:checked`).map((el) => +el.value);
  act('tradePropose', { to: tradeTo, give: ids('give'), get: ids('get'), cash: +$('tr-cash').value || 0 }).then((r) => {
    if (r.ok) { $('tr-form')._mode = null; toast('Offer sent', 'ok'); renderTrades(); }
  });
};
UI.tradeRespond = (d) => act('tradeRespond', { id: d.id, accept: d.x === '1' }).then((r) => r.ok && toast(d.x === '1' ? 'Trade completed' : 'Offer rejected', 'ok'));
UI.tradeCancel = (d) => act('tradeCancel', { id: d.id });
UI.tradeVeto = (d) => confirm('Veto this offer?') && act('tradeVeto', { id: d.id });
