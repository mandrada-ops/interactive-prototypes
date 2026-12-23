/* Shopping Bag. The heart never touches the line. Save to List moves it to the chosen lists. */
let openTiles = null, customTip = false;
const OFFERS = { february: { name: 'February Mystery Sale', of: s => s * 0.05 }, missu: { name: 'MISSU', of: () => 2.5 } };
const totals = () => {
  const sum = m => S.bag.filter(l => !m || l.method === m).reduce((n, l) => n + l.price * l.qty, 0);
  const sub = sum(), hd = sum('2hd'), r = n => Math.round(n * 100) / 100;
  const ship = S.bag.some(l => l.method === 'ship') ? 10 : 0;
  const tip = hd ? r(typeof S.tip === 'object' ? S.tip.fixed : hd * S.tip) : 0;
  const offers = S.offers.map(id => ({ id, name: OFFERS[id].name, off: Math.min(sub, r(OFFERS[id].of(sub))) })), off = Math.min(sub, r(offers.reduce((n, o) => n + o.off, 0)));
  const gst = r((sub - off) * 0.05), pst = r((sub - off) * 0.07);
  return { sub, hd, ship, tip, offers, off, gst, pst, total: r(sub - off + ship + tip + gst + pst) };
};

const stepper = l => `<div class="stepper" role="group" aria-label="Quantity"><button type="button" data-step="-1" aria-label="Decrease quantity"${l.qty <= 1 ? ' disabled' : ''}>${icon('minus-bag', 12.8)}</button><output>${l.qty}</output><button type="button" data-step="1" aria-label="Increase quantity"${l.qty >= l.max ? ' disabled' : ''}>${icon('plus-bag', 12.8)}</button></div>`;
const maxNote = (l, c = '') => l.qty >= l.max ? `<span class="max ${c}">Max Quantity</span>` : '';

function lineCard(l) {
  const open = openTiles === l.id;
  return `<article class="line" data-line="${l.id}">
    <div class="body"><div class="pic"><img src="${l.img}" alt=""></div><div class="txt">
      <h3>${esc(l.name)}</h3>
      <button type="button" class="trash" data-remove aria-label="Remove ${esc(l.name)}, ${esc(l.detail)}"><span class="d">${icon('trash-32', 32)}</span><span class="m">${icon('trash-24')}</span></button>
      <span class="price"><b${l.was ? ' class="sale"' : ''}>${money(l.price * l.qty)}</b>${l.was ? ` <s><span class="sr-only">was </span>${money(l.was * l.qty)}</s>` : ''}</span>
      <p class="detail">${esc(l.detail)}</p><div class="sku"><span>${esc(l.sku)}</span><span>${money(l.price)} each</span></div>
      <div class="step-row">${stepper(l)}${maxNote(l, 'm')}</div></div></div>
    <div class="actions"><div class="qty">${stepper(l)}${maxNote(l)}</div><div class="acts">${heart({ key: l.id, name: `${l.name}, ${l.detail}`, sku: l.sku })}
      <button type="button" class="btn btn-secondary" id="save-${l.id}" data-save aria-haspopup="dialog">${icon('bookmark-17', 17.067)}Save to List</button>
      <button type="button" class="btn btn-secondary opts" id="opts-${l.id}" data-opts aria-expanded="${open}">Delivery Options${icon('chevron-down-17', 17.067)}</button></div></div>
    ${open ? `<div class="tiles" role="group" aria-label="Delivery options">${Object.entries(METHODS).map(([m, o]) => `<button type="button" data-method="${m}" aria-pressed="${l.method === m}">${icon(o.icon + '-24')}${o.tile}</button>`).join('')}</div>` : ''}
  </article>`;
}
function group(m) {
  const lines = S.bag.filter(l => l.method === m), o = METHODS[m];
  if (!lines.length) return '';
  const row = (k, v) => `<div><b>${k}</b><span>${v}</span><a href="#">Change${icon('chevron-right-12', 12)}</a></div>`;
  const from = 'CosmoProf #4212 - 193 Pennsylvania Ave E, St Paul', to = '1451 University Ave, St Paul';
  return `<section class="group" aria-labelledby="g-${m}"><div class="group-head">
    <div class="top">${icon(o.icon + (m === '2hd' ? '-34' : '-24'), 34)}<h2 id="g-${m}">${o.name}</h2>${m === '2hd' ? '<s><span class="sr-only">was </span>$5.00</s><span class="free">FREE</span>' : ''}<span class="n">${plural(lines.reduce((n, l) => n + l.qty, 0), 'Item')}</span></div>
    <div class="where">${m === '2hd' ? row('Deliver from:', from) + row('Deliver to:', to) : m === 'pickup' ? row('Pick up from:', from) : row('Ship to:', to)}</div>
    ${m === '2hd' ? '<p class="note">Orders placed by 3pm can be delivered today.</p>' : ''}</div>
    ${lines.map(lineCard).join('')}</section>`;
}
function summary() {
  const t = totals(), n = bagCount(), fixed = typeof S.tip === 'object';
  const row = (k, v, c = '') => `<div class="r ${c}"><dt>${k}</dt><dd>${v}</dd></div>`;
  return `${t.hd ? `<section class="tip"><h2>Same Day Delivery Tip</h2><p>100% of the tip goes to your delivery driver.<br>Tip amount is based on your Same Day Delivery items.</p>
    <div class="amounts">${[0.15, 0.2, 0.25].map(p => `<button type="button" data-tip="${p}" aria-pressed="${!customTip && S.tip === p}"><b>${Math.round(p * 100)}%</b>${money(t.hd * p)}</button>`).join('')}<button type="button" data-tip="custom" aria-pressed="${customTip || fixed}"><b>Custom<br>Tip</b></button></div>
    ${customTip || fixed ? `<label>Tip amount $<input type="number" id="tip" min="0" step="0.5" inputmode="decimal" value="${fixed ? S.tip.fixed : ''}"></label>` : ''}
    <p>Note: Tipping cannot be edited or changed after the order is placed.</p></section>` : ''}
  <section class="sum"><h2>Order Summary</h2><dl>
    <div>${row('Subtotal', money(t.sub), 'big')}</div>
    <div>${row('Estimated Shipping', t.ship ? money(t.ship) : 'FREE')}</div>
    ${t.hd ? `<div>${row('Same Day Delivery Tip', money(t.tip))}</div>` : ''}
    <div>${row('Estimated Tax', money(t.gst + t.pst))}<div class="s"><dt>GST</dt><dd>${money(t.gst)}</dd></div><div class="s"><dt>PST</dt><dd>${money(t.pst)}</dd></div></div>
    ${t.offers.length ? `<div>${row('Discount', money(-t.off), 'off')}${t.offers.map(o => `<div class="s off"><dt>${icon('coupon', 16)}<span>${o.name} (<button type="button" data-offer="${o.id}" aria-label="Remove ${o.name}">remove</button>)</span></dt><dd>${money(-o.off)}</dd></div>`).join('')}</div>` : ''}
    <div class="total">${row('Order Total', money(t.total))}</div></dl>
    <button type="button" class="btn btn-primary">Checkout (${n})</button>
    <p class="legal">By submitting your order, you agree to our<br><a href="#">Privacy Policy</a> and <a href="#">Terms &amp; Conditions</a>.</p></section>`;
}
function draw() {
  const n = bagCount();
  $('#app').innerHTML = `<div class="bag"><a class="back" href="plp.html">${icon('back')}Continue Shopping</a>
    <h1 id="bag-title" tabindex="-1">Shopping Bag (${n})</h1>
    ${n ? `<div class="bag-grid"><div>${Object.keys(METHODS).map(group).join('')}<div class="empty-row"><button type="button" class="empty-link" data-empty>${icon('trash-24')}Empty Bag</button></div></div><aside>${summary()}</aside></div>`
      : `<div class="empty-box"><h2>Your bag is empty</h2><p>Products you add to your bag will show here.</p><a class="btn btn-primary" href="plp.html">Continue Shopping</a></div>`}</div>`;
  syncHearts();
}
/* Redraws after the bag changed and keeps focus on `focus`, or on the title when that is gone */
function changed(focus) {
  const y = scrollY;
  persist(); drawHeader(); draw(); scrollTo(0, y); placeToast();
  const el = typeof focus === 'string' ? $(focus) : null;
  (el && !el.disabled ? el : $('#bag-title')).focus({ preventScroll: true });
}

/* Save to List: out of the bag, with an Undo that puts everything back as it was */
function saveLine(l) {
  openLists({ sku: l.sku, move: l.qty, back: 'save-' + l.id, onSave: ({ added, removed, kept, checked }) => {
    const at = S.bag.findIndex(x => x.id === l.id), line = S.bag[at];
    if (at < 0) return;
    S.bag.splice(at, 1);
    changed();
    const undo = async () => {
      try { await request(); } catch (e) { return toast('error', COPY.errBag, { label: 'Try Again', run: undo }, 'bag-title'); }
      const same = S.bag.find(x => x.sku === line.sku); // added again in the meantime
      if (same) same.qty = Math.min(same.max, same.qty + line.qty); else S.bag.splice(Math.min(at, S.bag.length), 0, line);
      added.forEach(id => setIn(id, line.sku, false)); removed.forEach(id => setIn(id, line.sku, true, kept[id]));
      confirmed[line.sku] = inList('favorites', line.sku);
      changed('#save-' + (same || line).id);
    };
    toast('success', `Moved to ${listNames(checked)}`, { label: 'Undo', run: undo }, 'bag-title');
  } });
}

$('#app').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const el = b.closest('[data-line]'), l = el && S.bag.find(x => x.id === el.dataset.line), d = b.dataset;
  if (d.step) {
    const where = `[data-line="${l.id}"] ${b.closest('.qty') ? '.qty' : '.txt'} `;
    l.qty = Math.min(l.max, Math.max(1, l.qty + +d.step));
    const off = d.step > 0 ? l.qty >= l.max : l.qty <= 1;
    changed(where + `[data-step="${off ? -d.step : d.step}"]`);
  } else if ('remove' in d) { S.bag = S.bag.filter(x => x !== l); changed(); }
  else if ('save' in d) saveLine(l);
  else if ('opts' in d) { openTiles = openTiles === l.id ? null : l.id; changed('#opts-' + l.id); }
  else if (d.method) { l.method = d.method; openTiles = null; changed('#opts-' + l.id); }
  else if ('empty' in d) { S.bag = []; changed(); }
  else if (d.tip) { customTip = d.tip === 'custom'; if (!customTip) S.tip = +d.tip; changed(customTip ? '#tip' : `[data-tip="${d.tip}"]`); }
  else if (d.offer) { S.offers = S.offers.filter(o => o !== d.offer); changed('.sum [data-offer]'); }
});
$('#app').addEventListener('change', e => { if (e.target.id === 'tip') { S.tip = { fixed: Math.max(0, +e.target.value || 0) }; customTip = false; changed('#tip'); } });

/* Guests have no bag */
drawPage = () => { if (!S.user) return location.replace('plp.html?login'); drawHeader(); draw(); drawProto(); };
drawPage();
