/* My Lists desktop prototype · page logic.
   Built from the Figma "Wireframes V4" desktop frames (V2-1 hub, V2-2 / V2-Q / V2-F lists, V2-5 to V2-7 Buy Again,
   V2-B Bulk Add, V2-U Upload and V3-F Filter side panels, ••• menus).
   Shares data.js, state.js and components.js with the mobile build, so lists, selections and quantities
   are the same on both. Side panels, menus and dialogs open on top of the page instead of as separate pages. */
const D = {};
const appEl = () => $('#app');
const DPAGE = { list: 10, table: 10, orders: 4, orderItems: 4, products: 10, review: 5 };
const dListUrl = id => `desktop-list.html?id=${encodeURIComponent(id)}`;

/* ---------- Shell ---------- */
const CATS = ['Hair Color', 'Hair Care', 'Tools & Appliances', 'Salon Essentials', 'Skin & Body', 'Nails', 'Barber', 'Last Chance', 'Brands'];
function shell(main, { bar = '', overlay = '', mobileHref = 'hub.html' } = {}) {
  const pin = svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', 22, 'stroke-width="1.6"');
  const truck = svg('<path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>', 22, 'stroke-width="1.6"');
  return `<header class="d-header"><div class="wrap">
      <a class="d-wordmark" href="desktop.html">${esc(COPY.wordmark)}</a>
      <span class="d-gap" aria-hidden="true"></span>
      <span class="d-loc">${pin}<span><small>Your Store:</small><button type="button" data-act="oos">1125 Catalina Dr</button></span></span>
      <span class="d-div" aria-hidden="true"></span>
      <span class="d-loc">${truck}<span><small>Ship To:</small><button type="button" data-act="oos">450 Market St</button></span></span>
      <nav aria-label="Account">
        <span class="acct-anchor"><button type="button" data-act="account" aria-haspopup="menu" aria-expanded="false">${ICON.user(28)}<span>Hi, <b>${esc(COPY.userName)}!</b></span></button>${accountMenu('desktop.html', 'desktop-buy-again.html')}</span>
        <a href="${dListUrl('quick-order')}">${ICON.quickOrder(28)}<span>Quick Order</span></a>
        <button type="button" data-act="bag">${ICON.bag(S.bag, 28)}<span>Cart</span></button>
      </nav>
    </div></header>
    <div class="d-cats"><div class="wrap">${CATS.map(c => `<button type="button" data-act="oos">${esc(c)}</button>`).join('')}</div></div>
    <main class="d-main"><div class="wrap">${main}</div></main>
    ${bar ? `<div class="d-bar"><div class="wrap">${bar}</div></div>` : ''}
    <footer class="d-footer"><div class="wrap">
      <span>Clickable wireframe · sample products and prices</span>
      <span class="view-switch" role="group" aria-label="Prototype view"><a href="${esc(mobileHref)}">Mobile</a><span class="on" aria-current="page">Desktop</span></span>
      <span class="seg-label">Customer:</span><span class="view-switch" role="group" aria-label="Customer type">${[['cosmoprof', 'Pro'], ['portal', 'Portal']].map(([v, t]) =>
        `<button type="button" data-act="segment" data-seg="${v}" class="${S.segment === v ? 'on' : ''}" aria-pressed="${S.segment === v}">${t}</button>`).join('')}</span>
      <button type="button" data-act="reset">Reset prototype</button>
    </div></footer>
    ${overlay}`;
}

/* Clicks every page understands */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const a = t.dataset.act;
  if (a === 'bag') toast(COPY.bagOutOfScope);
  if (a === 'oos') toast('Not part of this prototype');
  if (a === 'notify') toast("We'll email you when it's back in stock");
  if (a === 'reset') { resetState(); location.reload(); }
  if (a === 'segment' && S.segment !== t.dataset.seg) {
    S.segment = t.dataset.seg; commit(); window.rerender();
    toast(S.segment === 'portal' ? 'Portal customer: Add Products opens on Enter by Row' : 'Pro customer: Add Products opens on Bulk Add');
  }
});

/* ---------- Overlay state: one menu or one panel at a time ---------- */
const ui = { menu: null, sub: null, panel: null, panelShown: false, pick: null };
function openPanel(name, extra = {}) {
  ui.menu = null; ui.sub = null; ui.panel = name; ui.panelShown = false; ui.pick = null; Object.assign(ui, extra);
  history.replaceState(null, '', withParams(location.pathname.split('/').pop() + location.search, { panel: name }));
  document.body.classList.add('locked');
  window.rerender();
  setTimeout(() => { const f = $('.panel [data-autofocus], .modal [data-autofocus]'); if (f) f.focus(); else { const p = $('.panel, .modal'); if (p) p.focus(); } }, 30);
}
function closePanel(flash) {
  ui.panel = null;
  history.replaceState(null, '', withParams(location.pathname.split('/').pop() + location.search, { panel: null }));
  document.body.classList.remove('locked');
  window.rerender();
  if (flash) toast(flash.msg, flash.action);
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (ui.menu) { ui.menu = null; ui.sub = null; window.rerender(); }
  else if (ui.panel) closePanel();
});
/* Close an open menu on any click outside it */
document.addEventListener('click', e => {
  if (ui.menu && !e.target.closest('.menu-anchor')) { ui.menu = null; ui.sub = null; window.rerender(); }
}, true);

const panelHead = (title, subtitle) => `<div class="panel-head"><div><h2 id="panel-title">${esc(title)}</h2>${subtitle ? `<div class="subtitle">${esc(subtitle)}</div>` : ''}</div>
  <button type="button" class="close" data-act="close-panel" aria-label="Close">${ICON.close(24)}</button></div>`;
function panel(cls, inner) {
  const enter = !ui.panelShown; ui.panelShown = true;
  return `<div class="scrim" data-act="close-panel"></div><aside class="panel ${cls}${enter ? ' enter' : ''}" role="dialog" aria-modal="true" aria-labelledby="panel-title" tabindex="-1">${inner}</aside>`;
}
const modal = inner => `<div class="scrim" data-act="close-panel"></div><div class="modal" role="dialog" aria-modal="true" aria-labelledby="panel-title" tabindex="-1">${inner}</div>`;

/* ••• menu. items: [{ label, act, danger, disabled, sub: [{label, act, data}] }] */
function menu(id, label, items, { right = false, disabled = false } = {}) {
  const open = ui.menu === id;
  return `<span class="menu-anchor">
    <button type="button" class="dots" data-act="menu" data-menu="${id}" aria-haspopup="menu" aria-expanded="${open}" aria-label="${esc(label)}" ${disabled ? 'disabled' : ''}>${ICON.more()}</button>
    ${open ? `<div class="menu${right ? ' right' : ''}" role="menu">${items.map(it => it === '-' ? '<div class="sep" role="separator"></div>' : `
      <div style="position:relative">
        <button type="button" role="menuitem" class="mi${it.danger ? ' danger' : ''}" data-act="${it.sub ? 'submenu' : it.act}" data-sub="${it.subId || ''}" ${it.key ? `data-key="${esc(it.key)}"` : ''} ${it.sub ? `aria-haspopup="menu" aria-expanded="${ui.sub === it.subId}"` : ''} ${it.disabled ? 'disabled' : ''}>
          <span class="grow">${esc(it.label)}</span>${it.sub ? ICON.right(16) : ''}</button>
        ${it.sub && ui.sub === it.subId ? `<div class="menu sub-menu" role="menu"><div class="mhead">${esc(it.subTitle || 'Choose a list')}</div>${it.sub.map(s => `<button type="button" role="menuitem" class="mi" data-act="${s.act}" data-to="${esc(s.to)}"><span class="grow">${esc(s.label)}</span></button>`).join('') || '<div class="mhead">No other lists yet</div>'}</div>` : ''}
      </div>`).join('')}</div>` : ''}
  </span>`;
}
function menuClick(t) {
  const a = t.dataset.act;
  if (a === 'menu') { const id = t.dataset.menu; ui.menu = ui.menu === id ? null : id; ui.sub = null; window.rerender(); return true; }
  if (a === 'submenu') { ui.sub = ui.sub === t.dataset.sub ? null : t.dataset.sub; window.rerender(); return true; }
  return false;
}

/* ---------- Shared pieces ---------- */
const viewToggle = view => `<span class="vtoggle" role="group" aria-label="View">
  <button type="button" data-act="view" data-view="list" aria-pressed="${view === 'list'}" aria-label="Grid view">${ICON.grid(18)}</button>
  <button type="button" data-act="view" data-view="table" aria-pressed="${view === 'table'}" aria-label="Table view">${ICON.table(18)}</button>
</span>`;
const filterBtn = count => `<button type="button" class="filter-btn" data-act="open-filter">${ICON.sliders(22)}Filter${count ? `<span class="badge" aria-label="${count} filters applied">${count}</span>` : ''}</button>`;
const filterParamsD = f => Object.fromEntries(COPY.filterGroups.map(([k]) => [k, (f[k] || []).join(',') || null]));
function chipsD(filters) {
  if (!filterCount(filters)) return '';
  return `<div class="chips-row">${Object.entries(filters).flatMap(([k, vals]) => vals.map(v =>
    `<span class="chip pill">${esc(filterLabel(k, v))}<button type="button" class="x" data-act="chip" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(filterLabel(k, v))}">${pillX()}</button></span>`)).join('')}
    <button type="button" class="clear-all" data-act="clear-filters">Clear All</button></div>`;
}
const swatchTone = { Blonde: '#E6E0D2', Brown: '#4A3B30', Black: '#111', Red: '#9C3B2E' };
const variant = p => p.color && /·/.test(p.meta) ? `<span class="swatch"><i style="background:${swatchTone[p.color] || '#CCC'}"></i>Shade ${esc(p.meta.split('·')[0].trim())}</span>`
  : p.color && p.type.includes('Color') ? `<span class="swatch"><i style="background:${swatchTone[p.color] || '#CCC'}"></i>${esc(p.meta)}</span>` : esc(p.meta);
const trashBtn = (key, name) => `<button type="button" class="trash" data-act="trash" data-key="${esc(key)}" aria-label="Remove ${esc(name)}">${ICON.trash()}</button>`;

/* HF / Item Card, desktop (V2-2): two per row. Checkbox, photo, details and heart on top;
   total and trash under the details, quantity stepper on the right. */
function itemRow(p, { key, qty, sel, extra, trash = false, selectBlocked = false }) {
  const b = blocked(p), canSel = !b || selectBlocked;
  return `<article class="row tile${b ? ' is-oos' : ''}">
    ${checkbox(sel && canSel, `data-act="sel" data-key="${esc(key)}" ${canSel ? '' : 'disabled'}`, `Select ${p.name}`)}
    ${thumb(p, 72)}
    <div class="info">
      <span class="brand">${esc(p.brand)}</span>
      <span class="pname">${esc(p.name)}</span>
      <span class="detail">SKU ${p.sku} · ${esc(p.meta)}</span>
      ${priceHtml(p)}
      ${extra ? `<span class="detail">${esc(extra)}</span>` : ''}
      ${stockNote(p, qty)}
    </div>
    ${heart(p)}
    <div class="tile-foot"><span class="line-total">${money(b ? 0 : p.price * qty)}</span>${trash ? trashBtn(key, p.name) : ''}<span class="grow"></span>${stepper(b ? 0 : qty, key, { disabled: b })}</div>
  </article>`;
}

/* Table view (V2-7) */
function itemTable(rows, { last = false, trash = false, selectBlocked = false } = {}) {
  return `<div class="table-wrap"><table class="items-table">
    <thead><tr><th class="c-cb"><span class="sr-only">Select</span></th><th>Product</th><th></th><th>Brand</th><th>SKU</th><th>Variant</th>${last ? '<th>Last bought</th>' : ''}<th>Price</th><th>Qty</th><th>Total</th>${trash ? '<th></th>' : ''}</tr></thead>
    <tbody>${rows.map(r => { const p = product(r.sku), b = blocked(p), canSel = !b || selectBlocked; return `<tr class="${b ? 'is-oos' : ''}">
      <td class="c-cb">${checkbox(r.sel && canSel, `data-act="sel" data-key="${esc(r.key)}" ${canSel ? '' : 'disabled'}`, `Select ${p.name}`)}</td>
      <td class="c-name">${esc(p.name)}${p.oos ? `<span class="oos-line">${esc(COPY.outOfStock)}</span>` : p.pab ? `<span class="pab-line">${ICON.warn(14)}${esc(COPY.brandNotAvailable)}</span>` : overStock(p, r.qty) ? `<span class="oos-line">${esc(overStock(p, r.qty))}</span>` : ''}</td>
      <td>${heart(p)}</td>
      <td>${esc(p.brand.replace(' Professional', ''))}</td>
      <td>${p.sku}</td>
      <td>${variant(p)}</td>
      ${last ? `<td>${fmtDay(r.last)}</td>` : ''}
      <td>${p.was ? `<span class="t-sale">${money(p.price)}</span> <s class="t-was">${money(p.was)}</s>` : money(p.price)}</td>
      <td>${stepper(b ? 0 : r.qty, r.key, { disabled: b, compact: true })}</td>
      <td class="c-total">${money(b ? 0 : p.price * r.qty)}</td>
      ${trash ? `<td>${trashBtn(r.key, p.name)}</td>` : ''}
    </tr>`; }).join('')}</tbody></table></div>`;
}

/* Select / stepper / trash / heart. m = { qty(k), setQty(k, n), toggle(k), remove(k) } */
function rowClick(t, m) {
  const a = t.dataset.act, k = t.dataset.key;
  if (a === 'sel') { if (!t.disabled) m.toggle(k); return true; }
  if (a === 'dec' || a === 'inc') { m.setQty(k, clampQty(m.qty(k) + (a === 'inc' ? 1 : -1))); return true; }
  if (a === 'trash') { m.remove(k); return true; }
  if (a === 'fav') {
    const p = product(t.dataset.sku);
    const { added, before } = toggleFavorite(p.sku);
    window.rerender();
    toast(added ? `${p.brand} ${p.name} added to Favorites` : `${p.brand} ${p.name} removed from Favorites`,
      added ? null : { label: 'Undo', type: 'undoList', listId: 'favorites', items: before });
    return true;
  }
  return false;
}
function qtyInput(e, m) {
  const t = e.target;
  if (t.dataset && t.dataset.act === 'qty') { m.setQty(t.dataset.key, clampQty(t.value)); return true; }
  return false;
}

/* =========================================================
   Filter panel (V3-F1). Draft filters apply on "Show N items".
   ========================================================= */
function filterPanel(pool, q) {
  const f = ui.draft;
  const groups = COPY.filterGroups.map(([key, label]) => ({ key, label, options: facetOptions(pool, key) })).filter(g => g.options.length);
  const n = pool.filter(s => matches(product(s), q) && passesFilters(product(s), f)).length;
  const chips = Object.entries(f).flatMap(([k, vals]) => vals.map(v => `<span class="chip pill">${esc(filterLabel(k, v))}<button type="button" class="x" data-act="fchip" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(filterLabel(k, v))}">${pillX()}</button></span>`)).join('');
  return panel('narrow filter', `${panelHead('Filter')}
    <div class="panel-body">
      <section class="sel-filters" aria-label="Selected Filters">
        <div class="head"><span>Selected Filters</span>${filterCount(f) ? `<button type="button" class="clear-all" data-act="fclear">Clear All</button>` : ''}</div>
        ${chips ? `<div class="chips-row">${chips}</div>` : '<span class="detail">No filters selected yet.</span>'}
      </section>
      ${groups.map(g => {
        const open = ui.openGroups.has(g.key);
        const opts = g.key === 'brand' && ui.brandQ ? g.options.filter(o => o.label.toLowerCase().includes(ui.brandQ.toLowerCase())) : g.options;
        return `<div class="acc">
          <button type="button" class="acc-head" data-act="acc" data-k="${g.key}" aria-expanded="${open}"><span class="grow">${esc(g.label)}${f[g.key].length ? ` <span class="sum">· ${f[g.key].length} selected</span>` : ''}</span>${open ? ICON.minus() : ICON.plus()}</button>
          ${open ? `<div class="acc-body">
            ${g.key === 'brand' ? field({ id: 'brand-q', label: 'Brand', placeholder: 'Search a brand', value: ui.brandQ, icon: true, clear: true }) : ''}
            <div class="opt-list">${opts.map(o => `<button type="button" class="opt" role="checkbox" aria-checked="${f[g.key].includes(o.value)}" data-act="opt" data-k="${g.key}" data-v="${esc(o.value)}"><span class="cb"></span><span class="grow">${esc(o.label)}</span><span class="cnt">${o.count}</span></button>`).join('') || '<span class="detail">No brands match.</span>'}</div>
          </div>` : ''}
        </div>`;
      }).join('')}
    </div>
    <div class="panel-foot"><button type="button" class="btn btn-secondary" data-act="fclear">Clear All</button><button type="button" class="btn btn-primary" data-act="fshow">Show ${n} Items</button></div>`);
}
/* Returns true when it handled the click. apply(filters) is called on "Show N items". */
function filterClick(t, apply) {
  const a = t.dataset.act, k = t.dataset.k, v = t.dataset.v, f = ui.draft;
  if (a === 'acc') { ui.openGroups.has(k) ? ui.openGroups.delete(k) : ui.openGroups.add(k); window.rerender(); return true; }
  if (a === 'opt') { f[k] = f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v]; window.rerender(); return true; }
  if (a === 'fchip') { f[k] = f[k].filter(x => x !== v); window.rerender(); return true; }
  if (a === 'fclear') { Object.keys(f).forEach(key => { f[key] = []; }); window.rerender(); return true; }
  if (a === 'clear' && t.dataset.for === 'brand-q') { ui.brandQ = ''; window.rerender(); $('#brand-q').focus(); return true; }
  if (a === 'fshow') { apply(JSON.parse(JSON.stringify(f))); closePanel(); return true; }
  return false;
}
const startFilter = current => openPanel('filter', { draft: JSON.parse(JSON.stringify(current)), openGroups: new Set(['brand']), brandQ: '' });

/* =========================================================
   Add Products (V2-B1, V2-B2, V2-B3, V2-P2, V2-P3) and CSV File (V2-U1b, V2-U2b) side panels.
   Entry-only: no product cards, just SKU + Qty rows with their errors.
   Portal customers open on Enter by Row; CosmoProf customers open on Bulk Add (TO-DO 12).
   ========================================================= */
const EBR_ROWS = 15, REVIEW_PAGE = 10;
const AP = { mode: 'bulk', text: '', rows: [], ebr: blankRows(EBR_ROWS) };
const apRows = () => AP.mode === 'rows' ? AP.ebr : AP.rows;
const apOrder = () => S.segment === 'portal' ? ['rows', 'bulk'] : ['bulk', 'rows'];
const AP_LABEL = { bulk: 'Bulk Add', rows: 'Enter by Row' };
const syncAddBtn = () => { const b = $('[data-act="to-list"]'); if (b) b.disabled = !rowsToAdd(ui.panel === 'upload' ? up.rows : apRows()).length; };
const apEd = rowsEditor({ rows: apRows, rerender: () => window.rerender(), minRows: () => AP.mode === 'rows' ? EBR_ROWS : 0, onType: syncAddBtn });
const apModes = () => `<div class="segmented ap-mode" role="group" aria-label="How to add products">${apOrder().map(m =>
  `<button type="button" data-act="ap-mode" data-mode="${m}" aria-pressed="${AP.mode === m}">${AP_LABEL[m]}</button>`).join('')}</div>`;
const rowsSum = (rows, noun) => { const c = rowsSummary(rows); return `<p class="sr-sum">${plural(c.n, noun)}${c.bad ? ` · ${c.bad} need attention` : ''}</p>`; };
const addFootD = (list, rows) => `<div class="panel-foot start"><button type="button" class="btn btn-primary" data-act="to-list" ${rowsToAdd(rows).length ? '' : 'disabled'}>Add to ${esc(list.name)}</button></div>`;
function addRowsD(list, rows) {
  const ok = rowsToAdd(rows), bad = rowsSummary(rows).bad;
  if (!ok.length) return;
  mergeIntoList(list, ok); commit();
  closePanel({ msg: `${plural(ok.length, 'item')} added to ${list.name}${bad ? `. ${plural(bad, 'row')} with errors skipped.` : ''}` });
}

function bulkPanel(list) {
  const head = panelHead(COPY.addProducts, `Adding to ${list.name}`);
  if (AP.mode === 'rows') return panel('', `${head}
    <div class="panel-top">${apModes()}</div>
    <div class="panel-body grey sr-body">
      <div class="ebr-head"><span>${esc(COPY.enterByRowHint)}</span><button type="button" class="clear-all" data-act="ebr-clear">Clear All</button></div>
      ${skuRows(AP.ebr)}
      <button type="button" class="link-btn ebr-more" data-act="ebr-more">+ Add 10 More Rows</button>
    </div>
    ${addFootD(list, AP.ebr)}`);
  return panel('', `${head}
    <div class="panel-top">${apModes()}
      <div class="ap-entry">${field({ id: 'bulk', label: 'SKUs or UPCs', placeholder: 'SKUs or UPCs', value: AP.text, clear: true, attrs: 'data-autofocus autocapitalize="characters"' })}
        <button type="button" class="btn btn-primary" data-act="add-entries">Add ${ICON.right(18)}</button></div>
      <span class="detail">${esc(COPY.bulkHint)}</span></div>
    <div class="panel-body grey sr-body">${AP.rows.length ? `${rowsSum(AP.rows, 'result')}${skuRows(AP.rows)}` : `<div class="empty"><span class="circle"></span><b>${esc(COPY.bulkEmptyTitle)}</b>${esc(COPY.bulkEmptyBody)}</div>`}</div>
    ${addFootD(list, AP.rows)}`);
}
function addEntries() {
  const toks = AP.text.split(/[\s,;]+/).filter(Boolean);
  if (!toks.length) return;
  AP.rows.push(...toks.map(t => ({ sku: t.toUpperCase().replace(/^USA-/, ''), qty: '1' }))); AP.text = '';
  window.rerender(); $('#bulk').focus();
}

/* CSV File: choose a (simulated) file, then fix its rows */
const up = { step: 'choose', chosen: false, rows: [], more: false };
const upEd = rowsEditor({ rows: () => up.rows, rerender: () => window.rerender(), onType: syncAddBtn });
function uploadPanel(list) {
  const U = DATA.upload;
  if (up.step === 'choose') return panel('', `${panelHead(COPY.uploadCsv, `Adding to ${list.name}`)}
    <div class="panel-body">
      <div class="req"><b>Before You Upload</b><ul>${COPY.uploadRules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <button type="button" class="btn btn-secondary btn-sm" data-act="template">${esc(COPY.templateLink)}</button></div>
      <button type="button" class="drop" data-act="pick" data-autofocus>${up.chosen ? `<b>${esc(U.fileName)}</b><span>${esc(U.fileSize)} · ${U.rows.length} rows</span><span class="link-btn" data-act="unpick">Choose a Different File</span>` : '<b>Drag and drop a CSV file here</b><span>or click to choose a file</span>'}</button>
    </div>
    <div class="panel-foot"><button type="button" class="btn btn-secondary" data-act="close-panel">Cancel</button><button type="button" class="btn btn-primary" data-act="upload" ${up.chosen ? '' : 'disabled'}>${ICON.upload(20)}Upload</button></div>`);
  const limit = up.more ? 0 : REVIEW_PAGE;
  return panel('', `${panelHead(COPY.uploadCsv, `Adding to ${list.name} · from ${U.fileName}`)}
    <div class="panel-top"><div class="file-row"><b style="font-weight:500">${esc(U.fileName)} · ${plural(U.rows.length, 'row')}</b><button type="button" class="link-btn" data-act="replace">Replace File</button></div>
      <span class="detail">${esc(COPY.uploadReviewHint)}</span></div>
    <div class="panel-body grey sr-body">${up.rows.length ? `${rowsSum(up.rows, 'row')}${skuRows(up.rows, { limit })}
      ${limit && up.rows.length > limit ? `<button type="button" class="link-btn ebr-more" data-act="review-more">Show ${up.rows.length - limit} More Rows</button>` : ''}`
      : '<div class="empty"><b>No rows left</b>Replace the file to start again.</div>'}</div>
    ${addFootD(list, up.rows)}`);
}
function startBulk() {
  Object.assign(AP, { mode: apOrder()[0], text: '', rows: [], ebr: blankRows(EBR_ROWS) });
  openPanel('bulk');
  if (AP.mode === 'rows') setTimeout(() => { const f = $('#sr-s-0'); if (f) f.focus(); }, 40);
}
function startUpload() { up.step = 'choose'; up.chosen = false; up.more = false; openPanel('upload'); }

/* Panel event routing for Add Products and CSV File. Returns true when handled. */
function addPanelsClick(t, list) {
  const a = t.dataset.act;
  if (ui.panel === 'bulk') {
    if (a === 'ap-mode') { AP.mode = t.dataset.mode; window.rerender(); const f = $(AP.mode === 'rows' ? '#sr-s-0' : '#bulk'); if (f) f.focus(); return true; }
    if (apEd.click(t)) return true;
    if (a === 'add-entries') { addEntries(); return true; }
    if (a === 'clear' && t.dataset.for === 'bulk') { AP.text = ''; window.rerender(); $('#bulk').focus(); return true; }
    if (a === 'ebr-more') { AP.ebr.push(...blankRows(10)); window.rerender(); $(`#sr-s-${AP.ebr.length - 10}`).focus(); return true; }
    if (a === 'ebr-clear') { AP.ebr = blankRows(EBR_ROWS); window.rerender(); $('#sr-s-0').focus(); return true; }
    if (a === 'to-list') { addRowsD(list, apRows()); return true; }
  }
  if (ui.panel === 'upload') {
    if (a === 'template') { toast(COPY.templateToast); return true; }
    if (a === 'unpick') { up.chosen = false; window.rerender(); return true; }
    if (a === 'pick') { up.chosen = true; window.rerender(); return true; }
    if (a === 'upload' && up.chosen) {
      up.rows = DATA.upload.rows.map(([raw, q]) => ({ sku: raw.replace(/^USA-/, ''), qty: String(q) }));
      up.rows.sort((x, y) => { const ex = rowCheck(x), ey = rowCheck(y); return (ey.skuErr || ey.qtyErr ? 1 : 0) - (ex.skuErr || ex.qtyErr ? 1 : 0); });
      up.step = 'review'; up.more = false; window.rerender(); return true;
    }
    if (a === 'replace') { up.step = 'choose'; up.chosen = false; window.rerender(); return true; }
    if (a === 'review-more') { up.more = true; window.rerender(); return true; }
    if (up.step === 'review') {
      if (upEd.click(t)) return true;
      if (a === 'to-list') { addRowsD(list, up.rows); return true; }
    }
  }
  return false;
}
function addPanelsInput(e) {
  if (e.target.id === 'bulk') { const had = !!AP.text; AP.text = e.target.value; if (had !== !!AP.text) window.rerender(); return true; }
  if (ui.panel === 'bulk') return apEd.input(e);
  if (ui.panel === 'upload') return upEd.input(e);
  return false;
}
function addPanelsChange(e) {
  if (ui.panel === 'bulk') return apEd.change(e);
  if (ui.panel === 'upload') return upEd.change(e);
  return false;
}
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'bulk') { e.preventDefault(); AP.text = e.target.value; addEntries(); return; }
  if (ui.panel === 'bulk') apEd.key(e); else if (ui.panel === 'upload') upEd.key(e);
});

/* =========================================================
   List management overlays (Figma V4-D1 to V4-D5): create, rename, delete, move, copy
   ========================================================= */
const nameDlg = { value: '', error: '' };
const NAME_HELP = COPY.nameHelp;
/* V4-D2b: a name another list already uses shows the error right away and disables Save */
const nameTaken = (v, selfId) => { const t = v.trim().toLowerCase(), hit = t && S.lists.find(x => x.id !== selfId && x.name.toLowerCase() === t); return hit ? COPY.nameTaken.replace('{name}', hit.name) : ''; };
const modalFoot = (ok, label, { danger = false, disabled = false } = {}) => `<div class="panel-foot">
  <button type="button" class="btn btn-secondary" data-act="close-panel">Cancel</button>
  <button type="button" class="btn btn-primary" data-act="${ok}" ${disabled ? 'disabled' : ''}>${esc(label)}</button></div>`;
function nameModal(title, okLabel) {
  return modal(`${panelHead(title)}
    <div class="panel-body">${field({ id: 'name', label: 'List name', placeholder: 'e.g. Color Bar', value: nameDlg.value, error: nameDlg.error, clear: true, attrs: 'maxlength="40" data-autofocus' })}
      <span class="detail">${esc(NAME_HELP)}</span></div>
    ${modalFoot('name-ok', okLabel, { disabled: !nameDlg.value.trim() || !!nameDlg.error })}`);
}
const deleteModal = l => modal(`${panelHead(`Delete ${l.name}?`)}
  <div class="panel-body"><p>This removes the list and its ${plural(l.items.length, 'item')}. The products stay in your other lists and your past orders. This can't be undone.</p></div>
  ${modalFoot('delete-ok', 'Delete list', { danger: true })}`);
/* Radio list picker for Move selected, Copy selected and Buy Again's Add to a list */
function pickModal({ title, subtitle, lists, okLabel }) {
  return modal(`${panelHead(title, subtitle)}
    <div class="radio-list" role="radiogroup" aria-labelledby="panel-title">${lists.map(o => `
      <button type="button" class="radio-row" role="radio" aria-checked="${ui.pick === o.id}" data-act="pick-list" data-id="${esc(o.id)}" ${ui.pick === o.id ? 'data-autofocus' : ''}>
        <span class="radio${ui.pick === o.id ? ' on' : ''}" aria-hidden="true"></span>
        <span class="grow"><span class="nm">${esc(o.name)}${o.isDefault ? `<span class="tag">${esc(COPY.defaultTag)}</span>` : ''}</span><span class="ct">${plural(o.items.length, 'item')}</span></span>
      </button>`).join('') || '<p class="detail" style="padding:16px 24px">No other lists yet.</p>'}</div>
    ${modalFoot('pick-ok', okLabel, { disabled: !ui.pick })}`);
}
function nameSave(selfId, onSave) {
  const v = nameDlg.value.trim();
  nameDlg.error = !v ? 'Give your list a name.' : nameTaken(v, selfId);
  if (nameDlg.error) { window.rerender(); $('#name').focus(); return; }
  onSave(v);
}
/* Typing only toggles the button so the field keeps focus; the clear ✕ appears or goes with a re-render */
document.addEventListener('input', e => {
  if (e.target.id !== 'name') return;
  const had = !!nameDlg.value; nameDlg.value = e.target.value;
  const err = nameTaken(nameDlg.value, nameDlg.selfId || null), errChanged = err !== nameDlg.error;
  nameDlg.error = err;
  const ok = $('.modal [data-act="name-ok"]'); if (ok) ok.disabled = !nameDlg.value.trim() || !!err;
  if (errChanged || had !== !!nameDlg.value) window.rerender();
});
document.addEventListener('click', e => {
  const c = e.target.closest('.modal [data-act="clear"][data-for="name"]');
  if (c) { e.stopPropagation(); nameDlg.value = ''; nameDlg.error = ''; window.rerender(); $('#name').focus(); }
}, true);


/* =========================================================
   V2-1 · My Lists hub (two-column grid) and V2-1t (table view)
   ========================================================= */
D.hub = () => {
  const HUB_PAGE = 12;
  const st = { q: params.get('q') || '', sort: params.get('sort') || 'recent', view: params.get('view') === 'table' ? 'table' : 'list', pages: Math.max(1, parseInt(params.get('pages'), 10) || 1) };
  const sync = () => history.replaceState(null, '', withParams('desktop.html', { q: st.q, sort: st.sort === 'recent' ? null : st.sort, view: st.view === 'table' ? 'table' : null, pages: st.pages > 1 ? st.pages : null, panel: ui.panel }));
  const href = e => e.id === 'buy-again' ? 'desktop-buy-again.html' : dListUrl(e.id);
  const pinCtl = e => e.kind === 'default'
    ? `<span class="pin-btn is-fixed" title="Always pinned">${ICON.pinOn(20)}<span class="sr-only">Pinned</span></span>`
    : `<button type="button" class="pin-btn" data-act="pin" data-id="${esc(e.id)}" aria-pressed="${e.pinned}" aria-label="${e.pinned ? 'Unpin' : 'Pin'} ${esc(e.name)}">${e.pinned ? ICON.pinOn(20) : ICON.pin(20)}</button>`;
  const addAll = e => `<button type="button" class="btn btn-secondary btn-sm add-all" data-act="add-all" data-id="${esc(e.id)}" ${e.rows().length ? '' : 'disabled'}>Add All to Bag</button>`;
  const card = e => `<div class="list-card${e.pinned ? ' is-pinned' : ''}" data-href="${esc(href(e))}">
      <div class="lc-top"><div class="name-row">${listIcon(e.id, 22)}<a href="${esc(href(e))}">${esc(e.name)}</a></div>
        <span class="lc-count">${plural(e.count, 'item')}</span>${pinCtl(e)}<span class="lc-chev">${ICON.right(20)}</span></div>
      <div class="updated">${esc(e.meta)}</div>
      <div class="lc-bottom"><div class="thumbs">${e.skus.slice(0, 5).map(s => thumb(product(s), 56)).join('') || '<span class="detail">No items yet</span>'}${e.skus.length > 5 ? `<span class="thumb thumb-56 thumb-more">+${e.skus.length - 5}</span>` : ''}</div>
        ${addAll(e)}</div>
    </div>`;
  const sortTh = (key, label) => `<button type="button" class="th-sort" data-act="th-sort" data-sort="${key}" aria-pressed="${st.sort === key}">${label}${ICON.down(14)}</button>`;
  const table = es => `<div class="table-wrap"><table class="items-table lists-table">
      <thead><tr><th>List</th><th><span class="sr-only">Pinned</span></th><th>Type</th><th class="c-num">${sortTh('items', 'Items')}</th><th>${sortTh('updated', 'Last Updated')}</th><th></th><th></th></tr></thead>
      <tbody>${es.map(e => `<tr data-href="${esc(href(e))}">
        <td class="c-name"><span class="name-row">${listIcon(e.id, 22)}<a href="${esc(href(e))}">${esc(e.name)}</a></span></td>
        <td class="c-pin">${pinCtl(e)}</td>
        <td>${esc(e.pinned ? COPY.listKinds.default : COPY.listKinds[e.kind])}</td>
        <td class="c-num">${e.count}</td>
        <td>${esc(e.updated)}</td>
        <td class="c-act">${addAll(e)}</td>
        <td class="c-chev"><a href="${esc(href(e))}" aria-label="Open ${esc(e.name)}">${ICON.right(20)}</a></td>
      </tr>`).join('')}</tbody></table></div>`;
  window.rerender = () => {
    const all = hubOrder(st), shown = all.slice(0, st.pages * HUB_PAGE);
    const main = `<nav class="crumb" aria-label="Breadcrumb"><a href="desktop.html">Home</a> / My Lists</nav>
      <div class="head-row"><div class="titles"><h1>${esc(COPY.hubTitle)}</h1><p class="sub">${esc(COPY.hubSubtitle)}</p></div>
        <button type="button" class="btn btn-primary" data-act="create">${ICON.plus(20)}Create New List</button></div>
      <hr class="rule">
      <div class="tools"><div class="search">${field({ id: 'search', label: COPY.hubSearchLabel, placeholder: COPY.hubSearchLabel, value: st.q, clear: true })}</div><span class="grow"></span>
        <div class="sort">${sortSelect('sort', COPY.hubSorts, st.sort)}</div>${viewToggle(st.view)}</div>
      ${!all.length ? `<div class="empty"><b>No lists match "${esc(st.q.trim())}"</b>Try a different name.</div>`
        : st.view === 'table' ? table(shown) : `<div class="lists grid2">${shown.map(card).join('')}</div>`}
      ${loadMore(shown.length, all.length, 'Lists', 'load-more', HUB_PAGE)}`;
    const overlay = ui.panel === 'create' ? nameModal('Create a list', 'Create list') : '';
    mount(shell(main, { overlay, mobileHref: 'hub.html' }));
    sync();
  };
  rerender();
  appEl().onclick = e => {
    const t = e.target.closest('[data-act]');
    const card = e.target.closest('.list-card, .lists-table tr[data-href]');
    if (!t) { if (card && !ui.panel && !e.target.closest('a')) location.href = card.dataset.href; return; }
    const a = t.dataset.act;
    if (a === 'close-panel') closePanel();
    if (a === 'add-all') {
      const c = hubEntries().find(x => x.id === t.dataset.id);
      const n = addToBag(c.rows()); rerender();
      toast(`${plural(n, 'item')} from ${c.name} added to your bag`, viewBag);
    }
    if (a === 'pin') { const on = togglePin(t.dataset.id), l = getList(t.dataset.id); rerender(); toast(on ? `${l.name} pinned to the top` : `${l.name} unpinned`); }
    if (a === 'view') { st.view = t.dataset.view; rerender(); }
    if (a === 'th-sort') { st.sort = t.dataset.sort; st.pages = 1; rerender(); }
    if (a === 'load-more') { st.pages++; rerender(); }
    if (a === 'clear' && t.dataset.for === 'search') { st.q = ''; st.pages = 1; rerender(); $('#search').focus(); }
    if (a === 'create') { nameDlg.value = ''; nameDlg.error = ''; nameDlg.selfId = null; openPanel('create'); }
    if (a === 'name-ok') nameSave(null, v => {
      const id = `${slug(v)}-${Date.now().toString(36).slice(-4)}`;
      S.lists.push({ id, name: v, isDefault: false, kind: 'list', created: Date.now(), updated: 'Today', items: [] }); commit();
      setFlash({ msg: `${v} created` }); location.href = dListUrl(id); // creates the list and opens it
    });
  };
  appEl().oninput = e => { if (e.target.id === 'search') { st.q = e.target.value; st.pages = 1; rerender(); } };
  appEl().onchange = e => { if (e.target.id === 'sort') { st.sort = e.target.value; st.pages = 1; rerender(); } };
  appEl().onkeydown = e => { if (e.target.id === 'name' && e.key === 'Enter') $('[data-act="name-ok"]').click(); };
};

/* V5-D7 · no match that looks like a product number offers to add it */
function noMatchD(l, q) {
  const t = q.trim().toUpperCase().replace(/^USA-/, '');
  const sku = /^\d{5,6}$/.test(t) && DATA.catalog['USA-' + t] && !l.items.some(i => i.sku === 'USA-' + t) ? 'USA-' + t : null;
  if (!q.trim() || !sku) return `<div class="empty"><b>No matches</b>Try a different search or clear the filters.</div>`;
  return `<div class="no-match"><h2>No products in ${esc(l.name)} match "${esc(q.trim())}"</h2>
    <p>That looks like a product number. You can add it to this list straight away.</p>
    <button type="button" class="btn btn-secondary" data-act="add-sku" data-sku="${esc(sku)}">Add ${esc(t)} to ${esc(l.name)}</button></div>`;
}

/* =========================================================
   V2-2 / V2-Q / V2-F · List detail, V3-F2 filtered
   ========================================================= */
D.list = () => {
  const id = params.get('id');
  const l = getList(id);
  if (!l) { location.replace('desktop.html'); return; }
  document.title = `${l.name} · My Lists · Desktop`;
  const st = { q: params.get('q') || '', sort: params.get('sort') || 'recent', more: params.get('more') === '1', view: params.get('view') === 'table' ? 'table' : 'list', filters: readFilters(params) };
  const url = () => withParams(dListUrl(id), { q: st.q, sort: st.sort === 'recent' ? null : st.sort, more: st.more ? '1' : null, view: st.view === 'table' ? 'table' : null, ...filterParamsD(st.filters), panel: ui.panel });
  const sync = () => history.replaceState(null, '', url());
  const sorters = {
    recent: (a, b) => b.added - a.added,
    name: (a, b) => product(a.sku).name.localeCompare(product(b.sku).name),
    brand: (a, b) => product(a.sku).brand.localeCompare(product(b.sku).brand) || product(a.sku).name.localeCompare(product(b.sku).name),
    'price-asc': (a, b) => product(a.sku).price - product(b.sku).price,
    'price-desc': (a, b) => product(b.sku).price - product(a.sku).price
  };
  const visible = () => l.items.filter(i => { const p = product(i.sku); return matches(p, st.q) && passesFilters(p, st.filters); }).sort(sorters[st.sort] || sorters.recent);
  /* Selected rows can be deleted; only rows that can be bought go to the bag */
  const selected = () => visible().filter(i => i.sel);
  const bagRows = () => selected().filter(i => canBuy(product(i.sku), i.qty));
  const find = k => l.items.find(i => i.sku === k);

  window.rerender = () => {
    const rows = visible();
    const selectable = rows;
    const sel = selected(), toBag = bagRows();
    const total = toBag.reduce((a, i) => a + product(i.sku).price * i.qty, 0);
    const limit = st.view === 'table' ? DPAGE.table : DPAGE.list;
    const shown = st.more ? rows : rows.slice(0, limit);
    const others = S.lists.filter(x => x.id !== l.id);
    const listMenu = l.isDefault ? '' : menu('list', 'List actions', [{ label: 'Rename List', act: 'rename' }, '-', { label: 'Delete List', act: 'delete', danger: true }]);
    const body = !l.items.length
      ? `<div class="empty"><span class="circle"></span><b>No items yet</b>Use Add Products or CSV File to add items.</div>`
      : !rows.length ? noMatchD(l, st.q)
      : `${st.view === 'table'
          ? itemTable(shown.map(i => ({ key: i.sku, sku: i.sku, qty: i.qty, sel: i.sel })), { trash: true, selectBlocked: true })
          : `<div class="rows grid2">${shown.map(i => itemRow(product(i.sku), { key: i.sku, qty: i.qty, sel: i.sel, trash: true, selectBlocked: true })).join('')}</div>`}
         ${loadMore(shown.length, rows.length, 'Items', 'more')}`;
    const main = `<a class="back" href="desktop.html">&lt; ${esc(COPY.backToLists)}</a>
      <div class="head-row"><div class="titles"><div class="title-line">${listIcon(l.id, 32)}<h1>${esc(l.name)}</h1>${listMenu}</div>
        <p class="meta">${plural(l.items.length, 'item')} · Updated ${esc(l.updated)}</p></div>
        <div class="head-actions"><button type="button" class="btn btn-secondary" data-act="upload">${ICON.upload(20)}${esc(COPY.uploadCsv)}</button><button type="button" class="btn btn-secondary" data-act="bulk">${ICON.plus(20)}${esc(COPY.addProducts)}</button></div></div>
      ${l.items.length ? `<div class="tools"><div class="search">${field({ id: 'search', label: COPY.listSearchLabel, placeholder: COPY.listSearchLabel, value: st.q, clear: true })}</div><span class="grow"></span>
        <div class="sort">${sortSelect('sort', COPY.listSorts, st.sort)}</div>${viewToggle(st.view)}</div>` : ''}
      ${l.items.length && rows.length ? `<div class="toolbar">${checkbox(triState(selectable.filter(i => i.sel).length, selectable.length), `data-act="all" ${selectable.length ? '' : 'disabled'}`, 'Select all')}
        <span>Select All (${rows.length})</span><span class="n">${sel.length} selected</span><button type="button" class="trash" data-act="remove-sel" aria-label="Remove selected items" ${sel.length ? '' : 'disabled'}>${ICON.trash()}</button></div>` : ''}
      ${body}`;
    const bar = `<span class="note">Items stay in this list after you add them to the bag.</span><button type="button" class="btn btn-primary" data-act="to-bag" ${toBag.length ? '' : 'disabled'}>${esc(COPY.addSelectedToBag)} · ${money(total)}</button>`;
    const overlay = ui.panel === 'filter' ? filterPanel(l.items.map(i => i.sku), st.q)
      : ui.panel === 'bulk' ? bulkPanel(l)
      : ui.panel === 'upload' ? uploadPanel(l)
      : ui.panel === 'rename' ? nameModal('Rename List', 'Save')
      : ui.panel === 'delete' ? deleteModal(l)
      : ui.panel === 'move' || ui.panel === 'copy' ? (() => {
          const n = ui.itemSku ? 1 : sel.length, verb = ui.panel === 'move' ? 'Move' : 'Copy';
          return pickModal({ title: ui.itemSku ? `${verb} ${product(ui.itemSku).name} to` : `${verb} ${plural(n, 'item')} to`, subtitle: `From ${l.name}`, lists: others, okLabel: `${verb} ${plural(n, 'item')}` });
        })()
      : '';
    mount(shell(main, { bar, overlay, mobileHref: `list.html?id=${encodeURIComponent(id)}` }));
    sync();
  };
  rerender();

  const model = {
    qty: k => find(k).qty,
    setQty: (k, n) => { find(k).qty = n; commit(); rerender(); },
    toggle: k => { const i = find(k); i.sel = !i.sel; commit(); rerender(); },
    remove: k => { const undo = undoList(l); const p = product(k); l.items = l.items.filter(i => i.sku !== k); commit(); ui.menu = null; rerender(); toast(`${p.name} removed`, undo); }
  };
  appEl().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const a = t.dataset.act;
    if (a === 'close-panel') { closePanel(); return; }
    if (menuClick(t)) return;
    if (ui.panel === 'filter' && filterClick(t, f => { st.filters = f; st.more = false; })) return;
    if (addPanelsClick(t, l)) return;
    if (!ui.panel && rowClick(t, model)) return;
    if (a === 'all') { const s = visible(); const on = !s.every(i => i.sel); s.forEach(i => { i.sel = on; }); commit(); rerender(); }
    if (a === 'more') { st.more = true; rerender(); }
    if (a === 'view') { st.view = t.dataset.view; rerender(); }
    if (a === 'clear' && t.dataset.for === 'search') { st.q = ''; rerender(); $('#search').focus(); }
    if (a === 'chip') { st.filters[t.dataset.k] = st.filters[t.dataset.k].filter(v => v !== t.dataset.v); rerender(); }
    if (a === 'clear-filters') { st.filters = readFilters(new URLSearchParams()); rerender(); }
    if (a === 'open-filter') startFilter(st.filters);
    if (a === 'bulk') startBulk();
    if (a === 'upload') startUpload();
    if (a === 'to-bag') { const n = addToBag(bagRows().map(i => ({ sku: i.sku, qty: i.qty }))); rerender(); toast(`${plural(n, 'item')} added to your bag`, viewBag); }
    if (a === 'move-open' || a === 'copy-open') openPanel(a.replace('-open', ''), { itemSku: null });
    if (a === 'item-move' || a === 'item-copy') openPanel(a.replace('item-', ''), { itemSku: t.dataset.key });
    if (a === 'add-sku') { const sku = t.dataset.sku; mergeIntoList(l, [{ sku, qty: 1 }]); commit(); st.q = ''; rerender(); toast(`${product(sku).name} added to ${l.name}`); }
    if (a === 'pick-list') { ui.pick = t.dataset.id; rerender(); $('.modal [data-act="pick-list"][aria-checked="true"]').focus(); }
    if (a === 'pick-ok' && ui.pick) {
      const mode = ui.panel;
      const dest = getList(ui.pick);
      const sel = ui.itemSku ? [find(ui.itemSku)].filter(Boolean) : selected();
      const skus = sel.map(i => i.sku);
      mergeIntoList(dest, sel.map(i => ({ sku: i.sku, qty: i.qty })));
      if (mode === 'move') l.items = l.items.filter(i => !skus.includes(i.sku)); else l.items.forEach(i => { if (skus.includes(i.sku)) i.sel = false; });
      l.updated = 'Today'; commit();
      closePanel({ msg: `${plural(sel.length, 'item')} ${mode === 'move' ? 'moved' : 'copied'} to ${dest.name}` });
    }
    if (a === 'remove-sel') {
      const undo = undoList(l); const skus = selected().map(i => i.sku);
      if (!skus.length) return;
      l.items = l.items.filter(i => !skus.includes(i.sku)); commit(); ui.menu = null; rerender();
      toast(skus.length === 1 ? 'Item removed' : `${skus.length} items removed`, undo);
    }
    if (a === 'rename') { nameDlg.value = l.name; nameDlg.error = ''; nameDlg.selfId = l.id; openPanel('rename'); }
    if (a === 'name-ok') nameSave(l.id, v => { l.name = v; l.updated = 'Today'; commit(); document.title = `${v} · My Lists · Desktop`; closePanel({ msg: 'List renamed' }); });
    if (a === 'delete') openPanel('delete');
    if (a === 'delete-ok') { S.lists = S.lists.filter(x => x.id !== l.id); commit(); setFlash({ msg: `${l.name} deleted` }); location.replace('desktop.html'); }
  };
  appEl().oninput = e => {
    if (e.target.id === 'search') { st.q = e.target.value; st.more = false; rerender(); return; }
    if (e.target.id === 'brand-q') { ui.brandQ = e.target.value; rerender(); return; }
    addPanelsInput(e);
  };
  appEl().onkeydown = e => { if (e.target.id === 'name' && e.key === 'Enter') $('[data-act="name-ok"]').click(); };
  appEl().onchange = e => {
    if (ui.panel && addPanelsChange(e)) return;
    if (!ui.panel && qtyInput(e, model)) return;
    if (e.target.id === 'sort') { st.sort = e.target.value; rerender(); }
  };
  const p = params.get('panel');
  if (p === 'bulk') startBulk(); else if (p === 'upload') startUpload();
  else if ((p === 'move' || p === 'copy') && selected().length) openPanel(p);
  else if (p === 'rename' && !l.isDefault) { nameDlg.value = l.name; nameDlg.error = ''; nameDlg.selfId = l.id; openPanel('rename'); }
  else if (p === 'delete' && !l.isDefault) openPanel('delete');
};

/* =========================================================
   V2-5 · Buy Again Past orders, V2-6 / V2-7 Products list and table
   ========================================================= */
D['buy-again'] = () => {
  const view = params.get('view') === 'products' ? 'products' : 'orders';
  const defSort = view === 'orders' ? 'newest' : 'recent';
  const st = { q: params.get('q') || '', sort: params.get('sort') || defSort, filters: readFilters(params), layout: params.get('layout') === 'table' ? 'table' : 'list',
    open: (params.get('open') || '').split(',').filter(Boolean), omore: (params.get('omore') || '').split(',').filter(Boolean), pages: Math.max(1, parseInt(params.get('pages'), 10) || 1) };
  const url = () => withParams(`desktop-buy-again.html?view=${view}`, { q: st.q, sort: st.sort === defSort ? null : st.sort, pages: st.pages > 1 ? st.pages : null,
    open: view === 'orders' ? st.open.join(',') || null : null, omore: st.omore.join(',') || null, layout: view === 'products' && st.layout === 'table' ? 'table' : null, ...filterParamsD(st.filters), panel: ui.panel });
  const sync = () => history.replaceState(null, '', url());
  document.title = `Buy Again · ${view === 'orders' ? 'Past orders' : 'Products'} · Desktop`;
  const prodRows = buyAgainProducts().filter(r => !S.ba.hidden[r.sku]);
  const pQty = r => S.ba.prodQty[r.sku] || r.lastQty;

  function visibleOrders() {
    const q = st.q.trim().toLowerCase().replace(/^#/, '');
    const list = DATA.orders.map(o => {
      const idHit = q && o.id.includes(q);
      const items = o.items.filter(([sku]) => passesFilters(product(sku), st.filters) && (!q || idHit || matches(product(sku), st.q)));
      return { o, items };
    }).filter(x => x.items.length);
    const s = {
      newest: (a, b) => b.o.date.localeCompare(a.o.date) || b.o.id.localeCompare(a.o.id),
      oldest: (a, b) => a.o.date.localeCompare(b.o.date) || a.o.id.localeCompare(b.o.id),
      'total-desc': (a, b) => orderTotal(b.o) - orderTotal(a.o),
      'total-asc': (a, b) => orderTotal(a.o) - orderTotal(b.o)
    }[st.sort] || ((a, b) => b.o.date.localeCompare(a.o.date));
    return list.sort(s);
  }
  const selectedOrderRows = () => { const rows = []; DATA.orders.forEach(o => o.items.forEach(([sku, q]) => { if (S.ba.orderSel[`${o.id}|${sku}`] && !blocked(product(sku))) rows.push({ sku, qty: orderQty(o.id, sku, q) }); })); return rows; };
  function visibleProducts() {
    const s = {
      recent: (a, b) => b.last.localeCompare(a.last),
      often: (a, b) => b.times - a.times || b.last.localeCompare(a.last),
      name: (a, b) => product(a.sku).name.localeCompare(product(b.sku).name),
      'price-asc': (a, b) => product(a.sku).price - product(b.sku).price
    }[st.sort] || ((a, b) => b.last.localeCompare(a.last));
    return prodRows.filter(r => { const p = product(r.sku); return matches(p, st.q) && passesFilters(p, st.filters); }).sort(s);
  }
  const selectedProductRows = () => prodRows.filter(r => S.ba.prodSel[r.sku] && !blocked(product(r.sku))).map(r => ({ sku: r.sku, qty: pQty(r) }));

  function ordersHtml() {
    const all = visibleOrders();
    if (!all.length) return `<div class="empty"><b>No matching orders</b>Try an order number or a product name.</div>`;
    const shown = all.slice(0, st.pages * DPAGE.orders);
    let lastDate = '';
    const out = shown.map(({ o, items }) => {
      const head = o.date !== lastDate ? `<div class="date-head">${fmtLongDay(o.date)}</div>` : '';
      lastDate = o.date;
      const open = st.open.includes(o.id);
      const inStock = items.filter(([sku]) => !blocked(product(sku)));
      const nSel = inStock.filter(([sku]) => S.ba.orderSel[`${o.id}|${sku}`]).length;
      const its = st.omore.includes(o.id) ? items : items.slice(0, DPAGE.orderItems);
      return `${head}<div class="order-head${open ? ' open' : ''}">
          ${checkbox(triState(nSel, inStock.length), `data-act="order-sel" data-oid="${o.id}" ${inStock.length ? '' : 'disabled'}`, `Select all items in order ${o.id}`)}
          <button type="button" class="oid" data-act="order-toggle" data-oid="${o.id}" aria-expanded="${open}">Order #${o.id}</button>
          <span class="om">${plural(o.items.length, 'item')} · ${money(orderTotal(o))}</span>
          <button type="button" class="chev" data-act="order-toggle" data-oid="${o.id}" aria-expanded="${open}" aria-label="${open ? 'Collapse' : 'Expand'} order ${o.id}">${open ? ICON.up(20) : ICON.down(20)}</button>
        </div>
        ${open ? its.map(([sku, q]) => { const p = product(sku), key = `${o.id}|${sku}`, qty = orderQty(o.id, sku, q); return `<div class="order-item${blocked(p) ? ' is-oos' : ''}">
          ${checkbox(!!S.ba.orderSel[key] && !blocked(p), `data-act="sel" data-key="${esc(key)}" ${blocked(p) ? 'disabled' : ''}`, `Select ${p.name}`)}
          ${thumb(p, 52)}
          <div class="info"><span class="brand">${esc(p.brand)}</span><span class="pname">${esc(p.name)}${heart(p)}</span><span class="detail">SKU ${p.sku}</span>${stockNote(p)}</div>
          <span class="ea">${money(p.price)} ea</span>
          <span class="qty-col">${stepper(blocked(p) ? 0 : qty, key, { disabled: blocked(p) })}<span class="last">Last ordered: ${q}</span></span>
          <span class="line-total">${money(blocked(p) ? 0 : p.price * qty)}</span>
        </div>`; }).join('') + (items.length > its.length ? `<div class="order-more"><button type="button" class="more-link" data-act="order-more" data-oid="${o.id}">Show ${items.length - its.length} More Items</button></div>` : '') : ''}`;
    }).join('');
    return `<div class="orders">${out}</div>${loadMore(shown.length, all.length, 'Orders', 'load-more', DPAGE.orders)}`;
  }
  function productsHtml() {
    const rows = visibleProducts();
    const shown = rows.slice(0, st.pages * DPAGE.products);
    const selectable = rows.filter(r => !blocked(product(r.sku)));
    const nSel = selectable.filter(r => S.ba.prodSel[r.sku]).length;
    const sel = selectedProductRows();
    const list = !rows.length ? `<div class="empty"><b>No matches</b>Try a different search or clear the filters.</div>`
      : st.layout === 'table'
        ? itemTable(shown.map(r => ({ key: r.sku, sku: r.sku, qty: pQty(r), sel: !!S.ba.prodSel[r.sku], last: r.last })), { last: true })
        : `<div class="rows grid2">${shown.map(r => itemRow(product(r.sku), { key: r.sku, qty: pQty(r), sel: !!S.ba.prodSel[r.sku], extra: `Last bought ${fmtDay(r.last)} · Bought ${plural(r.times, 'time')}` })).join('')}</div>`;
    return `<div class="toolbar">${checkbox(triState(nSel, selectable.length), `data-act="all" ${selectable.length ? '' : 'disabled'}`, 'Select all')}
        <span>Select All (${rows.length})</span><span class="n">${sel.length} selected</span></div>
      ${list}${loadMore(shown.length, rows.length, 'Products', 'load-more', DPAGE.products)}`;
  }

  window.rerender = () => {
    const sel = view === 'orders' ? selectedOrderRows() : selectedProductRows();
    const total = sel.reduce((a, r) => a + product(r.sku).price * r.qty, 0);
    const main = `<a class="back" href="desktop.html">&lt; ${esc(COPY.backToLists)}</a>
      <div class="head-row"><div class="titles"><div class="title-line">${listIcon('buy-again', 32)}<h1>${esc(COPY.buyAgainTitle)}</h1></div><p class="sub">${esc(view === 'orders' ? COPY.ordersSubtitle : COPY.productsSubtitle)}</p></div>
        <div class="segmented" role="group" aria-label="Buy Again view"><button type="button" data-act="ba-view" data-view="orders" aria-pressed="${view === 'orders'}">${esc(COPY.orderHistory)}</button><button type="button" data-act="ba-view" data-view="products" aria-pressed="${view === 'products'}">Products</button></div></div>
      <div class="tools"><div class="search">${field({ id: 'search', label: view === 'orders' ? COPY.ordersSearchLabel : COPY.productsSearchLabel, placeholder: view === 'orders' ? COPY.ordersSearchPlaceholder : COPY.productsSearchPlaceholder, value: st.q, clear: true })}</div><span class="grow"></span>
        <div class="sort">${sortSelect('sort', view === 'orders' ? COPY.orderSorts : COPY.productSorts, st.sort)}</div>${view === 'products' ? viewToggle(st.layout) : ''}</div>
      ${view === 'orders' ? ordersHtml() : productsHtml()}`;
    const bar = `<span class="note">${view === 'orders' ? 'Selecting an order selects all its items. Quantities start at what you ordered last time.' : 'Quantities start at what you bought last time.'}</span>
      <button type="button" class="btn btn-primary" data-act="to-bag" ${sel.length ? '' : 'disabled'}>${esc(COPY.addSelectedToBag)} · ${money(total)}</button>`;
    const nSave = ui.panel === 'save' ? selectedProductRows().length : 0;
    const overlay = ui.panel === 'filter' ? filterPanel(prodRows.map(r => r.sku), view === 'products' ? st.q : '')
      : ui.panel === 'save' ? pickModal({ title: `Add ${plural(nSave, 'item')} to`, subtitle: 'From Buy Again', lists: S.lists, okLabel: `Add ${plural(nSave, 'item')}` })
      : '';
    mount(shell(main, { bar, overlay, mobileHref: `buy-again.html?view=${view}` }));
    sync();
  };
  rerender();

  const orderItem = k => { const [oid, sku] = k.split('|'); const o = DATA.orders.find(x => x.id === oid); return { oid, sku, last: o.items.find(i => i[0] === sku)[1] }; };
  const model = view === 'orders' ? {
    qty: k => { const r = orderItem(k); return orderQty(r.oid, r.sku, r.last); },
    setQty: (k, n) => { S.ba.orderQty[k] = n; commit(); rerender(); },
    toggle: k => { S.ba.orderSel[k] = !S.ba.orderSel[k]; commit(); rerender(); },
    remove: () => {}
  } : {
    qty: k => S.ba.prodQty[k] || prodRows.find(r => r.sku === k).lastQty,
    setQty: (k, n) => { S.ba.prodQty[k] = n; commit(); rerender(); },
    toggle: k => { S.ba.prodSel[k] = !S.ba.prodSel[k]; commit(); rerender(); },
    remove: () => {} // copy-to-list and delete are out of the Buy Again MVP
  };
  appEl().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const a = t.dataset.act, oid = t.dataset.oid;
    if (a === 'close-panel') { closePanel(); return; }
    if (menuClick(t)) return;
    if (ui.panel === 'filter' && filterClick(t, f => { st.filters = f; st.pages = 1; })) return;
    if (!ui.panel && rowClick(t, model)) return;
    if (a === 'ba-view' && t.dataset.view !== view) location.replace(`desktop-buy-again.html?view=${t.dataset.view}`);
    if (a === 'view') { st.layout = t.dataset.view; rerender(); }
    if (a === 'order-toggle') { st.open = st.open.includes(oid) ? st.open.filter(x => x !== oid) : [...st.open, oid]; rerender(); }
    if (a === 'order-more') { st.omore.push(oid); rerender(); }
    if (a === 'order-sel') {
      const o = DATA.orders.find(x => x.id === oid);
      const items = o.items.filter(([sku]) => !blocked(product(sku)) && passesFilters(product(sku), st.filters));
      const on = !items.every(([sku]) => S.ba.orderSel[`${oid}|${sku}`]);
      items.forEach(([sku]) => { S.ba.orderSel[`${oid}|${sku}`] = on; }); commit(); rerender();
    }
    if (a === 'all') { const rows = visibleProducts().filter(r => !blocked(product(r.sku))); const on = !rows.every(r => S.ba.prodSel[r.sku]); rows.forEach(r => { S.ba.prodSel[r.sku] = on; }); commit(); rerender(); }
    if (a === 'load-more') { st.pages++; rerender(); }
    if (a === 'clear' && t.dataset.for === 'search') { st.q = ''; rerender(); $('#search').focus(); }
    if (a === 'chip') { st.filters[t.dataset.k] = st.filters[t.dataset.k].filter(v => v !== t.dataset.v); rerender(); }
    if (a === 'clear-filters') { st.filters = readFilters(new URLSearchParams()); rerender(); }
    if (a === 'open-filter') startFilter(st.filters);
    if (a === 'save-open') openPanel('save');
    if (a === 'pick-list') { ui.pick = t.dataset.id; rerender(); $('.modal [data-act="pick-list"][aria-checked="true"]').focus(); }
    if (a === 'pick-ok' && ui.pick) {
      const dest = getList(ui.pick); const rows = selectedProductRows();
      mergeIntoList(dest, rows); commit();
      closePanel({ msg: `${plural(rows.length, 'item')} added to ${dest.name}` });
    }
    if (a === 'to-bag') { const n = addToBag(view === 'orders' ? selectedOrderRows() : selectedProductRows()); rerender(); toast(`${plural(n, 'item')} added to your bag`, viewBag); }
  };
  appEl().oninput = e => {
    if (e.target.id === 'search') { st.q = e.target.value; st.pages = 1; rerender(); }
    if (e.target.id === 'brand-q') { ui.brandQ = e.target.value; rerender(); }
  };
  appEl().onchange = e => {
    if (!ui.panel && qtyInput(e, model)) return;
    if (e.target.id === 'sort') { st.sort = e.target.value; st.pages = 1; rerender(); }
  };
};

/* ---------- Boot ---------- */
(function boot() {
  (D[document.body.dataset.page] || D.hub)();
  showFlash();
})();
