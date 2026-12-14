/* Per-page boot. Each HTML file declares <body data-page="..."> and this file wires that page. */
const PAGES = {};
const app = () => $('#app');

/* Global actions that work on every page */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  if (t.dataset.act === 'bag') toast(COPY.bagOutOfScope);
  if (t.dataset.act === 'close') closeSheet();
  if (t.dataset.act === 'notify') toast("We'll email you when it's back in stock");
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (typeof BS !== 'undefined' && BS.kind) bsClose(); else if ($('.sheet')) closeSheet();
});

/* Shared item interactions: select, stepper, trash, heart.
   m = { qty(key), setQty(key, n), toggle(key), remove(key) } */
function itemClick(t, m) {
  const a = t.dataset.act, k = t.dataset.key;
  if (a === 'sel') { if (!t.disabled) m.toggle(k); return true; }
  if (a === 'dec' || a === 'inc') { m.setQty(k, clampQty(m.qty(k) + (a === 'inc' ? 1 : -1))); return true; }
  if (a === 'trash') { m.remove(k); return true; }
  if (a === 'fav') {
    const { added, before } = toggleFavorite(t.dataset.sku);
    toast(added ? 'Added to Favorites' : 'Removed from Favorites', added ? null : { label: 'Undo', type: 'undoList', listId: 'favorites', items: before });
    window.rerender();
    return true;
  }
  return false;
}
function qtyChange(e, m) {
  const t = e.target;
  if (t.dataset && t.dataset.act === 'qty') { m.setQty(t.dataset.key, clampQty(t.value)); return true; }
  return false;
}
/* The Filter sheet hands chosen filters back through sessionStorage, then goes back */
function takeAppliedFilters(target) {
  try {
    const a = JSON.parse(sessionStorage.getItem(APPLY_KEY) || 'null');
    if (a && a.target === target) { sessionStorage.removeItem(APPLY_KEY); return a.filters; }
  } catch (e) {}
  return null;
}
const filterParams = f => Object.fromEntries(COPY.filterGroups.map(([k]) => [k, (f[k] || []).join(',') || null]));
const pageFile = () => location.pathname.split('/').pop();

/* =========================================================
   M-1 · My Lists hub
   ========================================================= */
PAGES.hub = () => {
  const HUB_PAGE = 12;
  const st = { q: params.get('q') || '', sort: params.get('sort') || 'recent', pages: Math.max(1, parseInt(params.get('pages'), 10) || 1) };
  const sync = () => history.replaceState(null, '', withParams('hub.html', { q: st.q, sort: st.sort === 'recent' ? null : st.sort, pages: st.pages > 1 ? st.pages : null }));
  const href = e => e.id === 'buy-again' ? 'buy-again.html' : `list.html?id=${encodeURIComponent(e.id)}`;
  /* HF / List Card/Mobile: icon and name, pin and chevron on the right, count and date, 4 thumbnails */
  const card = e => {
    const shown = e.skus.slice(0, 4).map(s => thumb(product(s), 36)).join('');
    const more = e.skus.length > 4 ? `<span class="thumb thumb-36 thumb-more">+${e.skus.length - 4}</span>` : '';
    const pin = e.kind === 'default'
      ? `<span class="pin-btn is-fixed" title="Always pinned">${ICON.pinOn(20)}<span class="sr-only">Pinned</span></span>`
      : `<button type="button" class="pin-btn" data-act="pin" data-id="${esc(e.id)}" aria-pressed="${e.pinned}" aria-label="${e.pinned ? 'Unpin' : 'Pin'} ${esc(e.name)}">${e.pinned ? ICON.pinOn(20) : ICON.pin(20)}</button>`;
    return `<div class="list-card${e.pinned ? ' is-pinned' : ''}" data-href="${esc(href(e))}">
      <div class="body">
        <div class="head">${listIcon(e.id)}<a href="${esc(href(e))}"><b>${esc(e.name)}</b></a></div>
        <div class="lmeta">${plural(e.count, 'item')} · ${esc(e.meta)}</div>
        <div class="thumbs">${shown || '<span class="detail">No items yet</span>'}${more}</div>
      </div>
      <div class="lc-right">${pin}${ICON.right(20)}</div>
    </div>`;
  };
  window.rerender = () => {
    const all = hubOrder(st), shown = all.slice(0, st.pages * HUB_PAGE);
    mount(`${siteHeader()}
      <main class="content hub">
        <nav class="crumb" aria-label="Breadcrumb"><a href="hub.html">Home</a> / My Lists</nav>
        <div class="title-row"><h1 class="grow">${esc(COPY.hubTitle)}</h1><button type="button" class="icon-btn" data-act="create" aria-label="Create a new list">${ICON.plus(24)}</button></div>
        <p class="sub">${esc(COPY.hubSubtitle)}</p>
        ${field({ id: 'search', label: COPY.hubSearchLabel, placeholder: COPY.hubSearchLabel, value: st.q, clear: true, attrs: 'enterkeyhint="search"' })}
        <div class="tools-row">${sortSelect('sort', COPY.hubSorts, st.sort)}</div>
        ${all.length ? `<div class="items">${shown.map(card).join('')}</div>${loadMore(shown.length, all.length, 'Lists', 'load-more', HUB_PAGE)}`
          : `<div class="empty"><b>No lists match "${esc(st.q.trim())}"</b>Try a different name.</div>`}
      </main>`);
  };
  rerender();
  app().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t) { const c = e.target.closest('.list-card'); if (c && !e.target.closest('a')) location.href = c.dataset.href; return; }
    const a = t.dataset.act;
    if (a === 'create') bsOpen('create', { value: '' });
    if (a === 'pin') {
      const on = togglePin(t.dataset.id), l = getList(t.dataset.id); rerender();
      toast(on ? `${l.name} pinned to the top` : `${l.name} unpinned`);
    }
    if (a === 'load-more') { st.pages++; sync(); rerender(); }
    if (a === 'clear') { st.q = ''; st.pages = 1; sync(); rerender(); $('#search').focus(); }
  };
  app().oninput = e => { if (e.target.id === 'search') { st.q = e.target.value; st.pages = 1; sync(); rerender(); } };
  app().onchange = e => { if (e.target.id === 'sort') { st.sort = e.target.value; st.pages = 1; sync(); rerender(); } };
  if (params.get('sheet') === 'create') { history.replaceState(null, '', 'hub.html'); bsOpen('create', { value: '' }); }
};

/* =========================================================
   M-2, M-3, M-5 list screens and M-13 filtered state
   ========================================================= */
/* M-20 · a search with no match that looks like a product number offers to add it */
function noMatch(l, q) {
  const t = q.trim().toUpperCase().replace(/^USA-/, '');
  const sku = /^\d{5,6}$/.test(t) && DATA.catalog['USA-' + t] && !l.items.some(i => i.sku === 'USA-' + t) ? 'USA-' + t : null;
  if (!q.trim() || !sku) return `<div class="empty"><b>No matches</b>Try a different search or clear the filters.</div>`;
  return `<div class="no-match"><p class="nm-title">No products in ${esc(l.name)} match "${esc(q.trim())}"</p>
    <p class="nm-text">That looks like a product number. You can add it to this list straight away.</p>
    <button type="button" class="btn btn-secondary" data-act="add-sku" data-sku="${esc(sku)}">Add ${esc(t)} to ${esc(l.name)}</button></div>`;
}

PAGES.list = () => {
  const id = params.get('id');
  const l = getList(id);
  if (!l) { location.replace('hub.html'); return; }
  document.title = `${l.name} · My Lists`;
  const st = { q: params.get('q') || '', sort: params.get('sort') || 'recent', more: params.get('more') === '1', filters: readFilters(params) };
  const applied = takeAppliedFilters('list:' + id);
  if (applied) st.filters = applied;
  const url = () => withParams(`list.html?id=${encodeURIComponent(id)}`, { q: st.q, sort: st.sort === 'recent' ? null : st.sort, more: st.more ? '1' : null, ...filterParams(st.filters) });
  const sync = () => history.replaceState(null, '', url());
  sync();

  const sorters = {
    recent: (a, b) => b.added - a.added,
    name: (a, b) => product(a.sku).name.localeCompare(product(b.sku).name),
    brand: (a, b) => product(a.sku).brand.localeCompare(product(b.sku).brand) || product(a.sku).name.localeCompare(product(b.sku).name),
    'price-asc': (a, b) => product(a.sku).price - product(b.sku).price,
    'price-desc': (a, b) => product(b.sku).price - product(a.sku).price
  };
  const visible = () => l.items.filter(i => { const p = product(i.sku); return matches(p, st.q) && passesFilters(p, st.filters); }).sort(sorters[st.sort] || sorters.recent);
  /* Selected rows can be deleted; only rows that can be bought go to the bag */
  const selectedRows = () => visible().filter(i => i.sel);
  const bagRows = () => selectedRows().filter(i => canBuy(product(i.sku), i.qty));
  const find = k => l.items.find(i => i.sku === k);

  window.rerender = () => {
    const rows = visible();
    const selectable = rows;
    const sel = selectedRows(), toBag = bagRows();
    const total = toBag.reduce((a, i) => a + product(i.sku).price * i.qty, 0);
    const limit = DATA.pageSize.list;
    const shown = st.more ? rows : rows.slice(0, limit);
    const body = !l.items.length
      ? `<div class="empty"><span class="circle"></span><b>No items yet</b>Use ••• to add products or a CSV file.</div>`
      : !rows.length
        ? noMatch(l, st.q)
        : `<div class="items">${shown.map(i => itemCard(product(i.sku), { key: i.sku, qty: i.qty, sel: i.sel, trash: true, selectBlocked: true })).join('')}</div>
           ${loadMore(shown.length, rows.length, 'Items', 'more')}`;
    mount(`${siteHeader()}
      <main class="content">
        ${backLink()}
        <div class="title-row">${listIcon(l.id, 32)}<h1>${esc(l.name)}</h1><span class="grow"></span>
          <button type="button" class="dots" data-act="list-actions" aria-label="List actions" aria-haspopup="dialog">${ICON.more()}</button></div>
        <p class="meta-line">${plural(l.items.length, 'item')} · Updated ${esc(l.updated)}</p>
        ${l.items.length ? `${field({ id: 'search', label: COPY.listSearchLabel, placeholder: COPY.listSearchLabel, value: st.q, clear: true, attrs: 'enterkeyhint="search"' })}
        <div class="tools-row">${sortSelect('sort', COPY.listSorts, st.sort)}</div>` : ''}
        ${l.items.length && rows.length ? `<div class="toolbar">
          ${checkbox(triState(selectable.filter(i => i.sel).length, selectable.length), `data-act="all" ${selectable.length ? '' : 'disabled'}`, 'Select all')}
          <span>Select All (${rows.length})</span><span class="grow"></span><span class="n">${sel.length} selected</span>
          <button type="button" class="trash" data-act="remove-sel" aria-label="Remove selected items" ${sel.length ? '' : 'disabled'}>${ICON.trash()}</button>
        </div>` : ''}
        ${body}
      </main>
      <div class="sticky-bar"><button type="button" class="btn btn-primary btn-block" data-act="to-bag" ${toBag.length ? '' : 'disabled'}>${esc(COPY.addSelectedToBag)} · ${money(total)}</button></div>`);
  };
  rerender();

  const model = {
    qty: k => find(k).qty,
    setQty: (k, n) => { find(k).qty = n; commit(); rerender(); },
    toggle: k => { const i = find(k); i.sel = !i.sel; commit(); rerender(); },
    remove: k => { const undo = undoList(l); l.items = l.items.filter(i => i.sku !== k); commit(); rerender(); toast('Item removed', undo); }
  };
  app().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t || itemClick(t, model)) return;
    const a = t.dataset.act;
    if (a === 'all') {
      const selectable = visible();
      const on = !selectable.every(i => i.sel);
      selectable.forEach(i => { i.sel = on; });
      commit(); rerender();
    }
    if (a === 'more') { st.more = true; sync(); rerender(); }
    if (a === 'list-actions') bsOpen('list-actions', { list: l });
    if (a === 'add-sku') {
      const sku = t.dataset.sku; mergeIntoList(l, [{ sku, qty: 1 }]); commit();
      st.q = ''; sync(); rerender(); toast(`${product(sku).name} added to ${l.name}`);
    }
    if (a === 'remove-sel') {
      const undo = undoList(l), skus = selectedRows().map(i => i.sku);
      if (!skus.length) return;
      l.items = l.items.filter(i => !skus.includes(i.sku)); commit(); rerender();
      toast(skus.length === 1 ? 'Item removed' : `${skus.length} items removed`, undo);
    }
    if (a === 'clear') { st.q = ''; sync(); rerender(); $('#search').focus(); }
    if (a === 'chip') { st.filters[t.dataset.k] = st.filters[t.dataset.k].filter(v => v !== t.dataset.v); sync(); rerender(); }
    if (a === 'clear-filters') { st.filters = readFilters(new URLSearchParams()); sync(); rerender(); }
    if (a === 'to-bag') {
      const rows = bagRows();
      const n = addToBag(rows.map(i => ({ sku: i.sku, qty: i.qty })));
      rerender();
      toast(`${plural(n, 'item')} added to your bag`, viewBag);
    }
  };
  app().oninput = e => { if (e.target.id === 'search') { st.q = e.target.value; sync(); rerender(); } };
  app().onchange = e => {
    if (qtyChange(e, model)) return;
    if (e.target.id === 'sort') { st.sort = e.target.value; sync(); rerender(); }
  };
  /* Deep link: list.html?id=...&sheet=list-actions|rename|delete */
  const sk = params.get('sheet');
  if (sk) {
    if (sk === 'list-actions') bsOpen('list-actions', { list: l });
    else if (!l.isDefault && (sk === 'rename' || sk === 'delete')) bsOpen(sk, { list: l, value: l.name });
  }
};

/* =========================================================
   Buy Again · M-4b Past orders and M-4 Products
   ========================================================= */
PAGES['buy-again'] = () => {
  const view = params.get('view') === 'products' ? 'products' : 'orders';
  const st = {
    q: params.get('q') || '',
    sort: params.get('sort') || (view === 'orders' ? 'newest' : 'recent'),
    filters: readFilters(params),
    open: (params.get('open') || '').split(',').filter(Boolean), // all orders start collapsed
    omore: (params.get('omore') || '').split(',').filter(Boolean),
    pages: Math.max(1, parseInt(params.get('pages'), 10) || 1)
  };
  const applied = takeAppliedFilters('buy-again');
  if (applied) st.filters = applied;
  const defSort = view === 'orders' ? 'newest' : 'recent';
  const url = () => withParams(`buy-again.html?view=${view}`, {
    q: st.q, sort: st.sort === defSort ? null : st.sort, pages: st.pages > 1 ? st.pages : null,
    open: view === 'orders' ? st.open.join(',') || null : null, omore: st.omore.join(',') || null, ...filterParams(st.filters)
  });
  const sync = () => history.replaceState(null, '', url());
  sync();
  document.title = view === 'orders' ? 'Buy Again · Past orders · My Lists' : 'Buy Again · Products · My Lists';

  const prodRows = buyAgainProducts().filter(r => !S.ba.hidden[r.sku]);
  const pQty = r => S.ba.prodQty[r.sku] || r.lastQty;

  /* Orders: an order shows when its number or any of its items match the search */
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
  function selectedOrderRows() {
    const rows = [];
    DATA.orders.forEach(o => o.items.forEach(([sku, q]) => {
      if (S.ba.orderSel[`${o.id}|${sku}`] && !blocked(product(sku))) rows.push({ sku, qty: orderQty(o.id, sku, q) });
    }));
    return rows;
  }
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
    const shown = all.slice(0, st.pages * DATA.pageSize.orders);
    if (!all.length) return `<div class="empty"><b>No matching orders</b>Try an order number or a product name.</div>`;
    let lastDate = '';
    const out = shown.map(({ o, items }) => {
      const head = o.date !== lastDate ? `<div class="date-head">${fmtLongDay(o.date)}</div>` : '';
      lastDate = o.date;
      const open = st.open.includes(o.id);
      const inStock = items.filter(([sku]) => !blocked(product(sku)));
      const nSel = inStock.filter(([sku]) => S.ba.orderSel[`${o.id}|${sku}`]).length;
      const lim = DATA.pageSize.orderItems;
      const showAll = st.omore.includes(o.id);
      const its = showAll ? items : items.slice(0, lim);
      return `${head}<section class="order">
        <div class="order-head">
          ${checkbox(triState(nSel, inStock.length), `data-act="order-sel" data-oid="${o.id}" ${inStock.length ? '' : 'disabled'}`, `Select all items in order ${o.id}`)}
          <button type="button" class="toggle" data-act="order-toggle" data-oid="${o.id}" aria-expanded="${open}" aria-controls="ob-${o.id}">
            <span class="t"><u>Order #${o.id}</u><span class="m">${plural(o.items.length, 'item')} · ${money(orderTotal(o))}</span></span>
            ${open ? ICON.up(20) : ICON.down(20)}
          </button>
        </div>
        ${open ? `<div class="order-body" id="ob-${o.id}">
          ${its.map(([sku, q]) => compactCard(product(sku), { key: `${o.id}|${sku}`, qty: orderQty(o.id, sku, q), sel: !!S.ba.orderSel[`${o.id}|${sku}`], extra: `Last ordered ${q}` })).join('')}
          ${items.length > its.length ? `<button type="button" class="more-link" data-act="order-more" data-oid="${o.id}">Show ${items.length - its.length} More Items</button>` : ''}
        </div>` : ''}
      </section>`;
    }).join('');
    return `<div class="items">${out}</div>${loadMore(shown.length, all.length, 'Orders', 'load-more', DATA.pageSize.orders)}`;
  }

  function productsHtml() {
    const rows = visibleProducts();
    const shown = rows.slice(0, st.pages * DATA.pageSize.products);
    const selectable = rows.filter(r => !blocked(product(r.sku)));
    const nSel = selectable.filter(r => S.ba.prodSel[r.sku]).length;
    return `<div class="toolbar">
        ${checkbox(triState(nSel, selectable.length), `data-act="all" ${selectable.length ? '' : 'disabled'}`, 'Select all')}
        <span>Select All (${rows.length})</span><span class="grow"></span><span class="n">${selectedProductRows().length} selected</span>
      </div>
      ${rows.length ? `<div class="items">${shown.map(r => itemCard(product(r.sku), { key: r.sku, qty: pQty(r), sel: !!S.ba.prodSel[r.sku], trash: false, extra: `Last bought ${fmtDay(r.last)} · ${r.times}×` })).join('')}</div>
      ${loadMore(shown.length, rows.length, 'Products', 'load-more', DATA.pageSize.products)}`
      : `<div class="empty"><b>No matches</b>Try a different search or clear the filters.</div>`}`;
  }

  window.rerender = () => {
    const sel = view === 'orders' ? selectedOrderRows() : selectedProductRows();
    const total = sel.reduce((a, r) => a + product(r.sku).price * r.qty, 0);
    mount(`${siteHeader()}
      <main class="content">
        ${backLink()}
        <div class="title-row">${listIcon('buy-again', 32)}<h1 class="grow">${esc(COPY.buyAgainTitle)}</h1></div>
        <p class="sub">${esc(view === 'orders' ? COPY.ordersSubtitle : COPY.productsSubtitle)}</p>
        <div class="segmented" role="group" aria-label="Buy Again view">
          <button type="button" data-act="view" data-view="orders" aria-pressed="${view === 'orders'}">${esc(COPY.orderHistory)}</button>
          <button type="button" data-act="view" data-view="products" aria-pressed="${view === 'products'}">Products</button>
        </div>
        ${field({ id: 'search', label: view === 'orders' ? COPY.ordersSearchLabel : COPY.productsSearchLabel, placeholder: view === 'orders' ? COPY.ordersSearchPlaceholder : COPY.productsSearchPlaceholder, value: st.q, clear: true, attrs: 'enterkeyhint="search"' })}
        <div class="tools-row">${sortSelect('sort', view === 'orders' ? COPY.orderSorts : COPY.productSorts, st.sort)}</div>
        ${view === 'orders' ? ordersHtml() : productsHtml()}
      </main>
      <div class="sticky-bar"><button type="button" class="btn btn-primary btn-block" data-act="to-bag" ${sel.length ? '' : 'disabled'}>${esc(COPY.addSelectedToBag)} · ${money(total)}</button></div>`);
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

  app().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t || itemClick(t, model)) return;
    const a = t.dataset.act, oid = t.dataset.oid;
    if (a === 'view' && t.dataset.view !== view) location.replace(`buy-again.html?view=${t.dataset.view}`);
    if (a === 'order-toggle') { st.open = st.open.includes(oid) ? st.open.filter(x => x !== oid) : [...st.open, oid]; sync(); rerender(); }
    if (a === 'order-more') { st.omore.push(oid); sync(); rerender(); }
    if (a === 'order-sel') {
      const o = DATA.orders.find(x => x.id === oid);
      const items = o.items.filter(([sku]) => !blocked(product(sku)) && passesFilters(product(sku), st.filters));
      const on = !items.every(([sku]) => S.ba.orderSel[`${oid}|${sku}`]);
      items.forEach(([sku]) => { S.ba.orderSel[`${oid}|${sku}`] = on; });
      commit(); rerender();
    }
    if (a === 'all') {
      const rows = visibleProducts().filter(r => !blocked(product(r.sku)));
      const on = !rows.every(r => S.ba.prodSel[r.sku]);
      rows.forEach(r => { S.ba.prodSel[r.sku] = on; });
      commit(); rerender();
    }
    if (a === 'load-more') { st.pages++; sync(); rerender(); }
    if (a === 'clear') { st.q = ''; sync(); rerender(); $('#search').focus(); }
    if (a === 'chip') { st.filters[t.dataset.k] = st.filters[t.dataset.k].filter(v => v !== t.dataset.v); sync(); rerender(); }
    if (a === 'clear-filters') { st.filters = readFilters(new URLSearchParams()); sync(); rerender(); }
    if (a === 'to-bag') {
      const rows = view === 'orders' ? selectedOrderRows() : selectedProductRows();
      const n = addToBag(rows);
      rerender();
      toast(`${plural(n, 'item')} added to your bag`, viewBag);
    }
  };
  app().oninput = e => { if (e.target.id === 'search') { st.q = e.target.value; sync(); rerender(); } };
  app().onchange = e => {
    if (qtyChange(e, model)) return;
    if (e.target.id === 'sort') { st.sort = e.target.value; st.pages = 1; sync(); rerender(); }
  };
};

/* =========================================================
   Sheets
   ========================================================= */
/* Only the first render of a sheet page slides up; re-renders stay put */
let sheetShown = false;
const sheet = (header, body, footer = '', footerClass = '') => {
  const enter = !sheetShown; sheetShown = true;
  return `<div class="sheet${enter ? ' enter' : ''}" role="dialog" aria-modal="true">${header}<div class="sheet-body">${body}</div>${footer ? `<div class="sheet-footer ${footerClass}">${footer}</div>` : ''}</div>`;
};
const listOr404 = id => { const l = getList(id); if (!l) location.replace('hub.html'); return l; };

/* =========================================================
   Bottom sheets over the current page (Figma M-6, M-6b, M-7, M-14 to M-18)
   List actions, selected items, move, copy, create, rename and delete
   open on top of the hub or list instead of replacing it.
   ========================================================= */
const BS = { kind: null, list: null, skus: [], value: '', error: '', pick: null };
const NAME_HELP = COPY.nameHelp;
/* V4-D2b / M-15b: a name another list already uses shows the error right away and disables Save */
const nameTaken = (v, selfId) => { const t = v.trim().toLowerCase(), hit = t && S.lists.find(x => x.id !== selfId && x.name.toLowerCase() === t); return hit ? COPY.nameTaken.replace('{name}', hit.name) : ''; };
const bsRoot = () => {
  let r = $('#bs-root');
  if (!r) { r = document.createElement('div'); r.id = 'bs-root'; ($('.phone') || document.body).appendChild(r); r.onclick = bsClick; r.oninput = bsInput; r.onkeydown = bsKey; }
  return r;
};
const bsHead = (title, subtitle) => `<div class="grab" aria-hidden="true"></div><div class="bs-head">
  <div class="titles"><h2 id="bs-title">${esc(title)}</h2>${subtitle ? `<div class="subtitle">${esc(subtitle)}</div>` : ''}</div>
  <button class="close" type="button" data-bs="close" aria-label="Close">${ICON.close(24)}</button></div>`;
const bsOpt = (bs, label, { danger = false, chev = false, disabled = false, icon = '' } = {}) =>
  `<button type="button" class="option${danger ? ' danger' : ''}" data-bs="${bs}" ${disabled ? 'disabled' : ''}>${icon}<span class="grow">${esc(label)}</span>${chev ? ICON.right() : ''}</button>`;
const bsFoot = (ok, label, { danger = false, disabled = false } = {}) => `<div class="bs-foot">
  <button type="button" class="btn btn-secondary" data-bs="close">Cancel</button>
  <button type="button" class="btn btn-primary" data-bs="${ok}" ${disabled ? 'disabled' : ''}>${esc(label)}</button></div>`;
const nameField = () => `${field({ id: 'bs-name', label: 'List name', placeholder: 'e.g. Color Bar', value: BS.value, error: BS.error, clear: true, attrs: 'maxlength="40" enterkeyhint="done"' })}
  <p class="detail">${esc(NAME_HELP)}</p>`;

function bsHtml() {
  const l = BS.list, n = BS.skus.length;
  switch (BS.kind) {
    case 'list-actions': return `${bsHead(l.name, l.isDefault ? 'List actions · default list' : 'List actions')}
      <div class="bs-body flush"><div class="options">${bsOpt('bulk', COPY.addProducts, { icon: ICON.plus(22) })}${bsOpt('upload', COPY.uploadCsv, { icon: ICON.upload(22) })}
        ${l.isDefault ? '' : `${bsOpt('rename', 'Rename List', { icon: ICON.pencil(22) })}<div class="sep" role="separator"></div>${bsOpt('delete', 'Delete List', { danger: true, icon: ICON.trash(22) })}`}</div></div>`;
    case 'item': {
      const p = product(BS.skus[0]);
      return `${bsHead(p.name, `${p.brand} · in ${l.name}`)}
      <div class="bs-body flush"><div class="options">${bsOpt('move', 'Move to another list', { chev: true })}${bsOpt('copy', 'Copy to another list', { chev: true })}</div></div>`;
    }
    case 'selected': return `${bsHead(`${plural(n, 'item')} selected`)}
      <div class="bs-body flush"><div class="options">${bsOpt('move', 'Move selected', { chev: true })}${bsOpt('copy', 'Copy selected', { chev: true })}
        <div class="sep" role="separator"></div>${bsOpt('remove', 'Remove selected', { danger: true })}</div></div>`;
    case 'move': case 'copy': {
      const others = S.lists.filter(x => x.id !== l.id);
      const verb = BS.kind === 'move' ? 'Move' : 'Copy';
      return `${bsHead(`${verb} ${plural(n, 'item')} to`, `From ${l.name}`)}
      <div class="bs-body flush"><div class="radio-list" role="radiogroup" aria-labelledby="bs-title">${others.map(o => `
        <button type="button" class="radio-row" role="radio" aria-checked="${BS.pick === o.id}" data-bs="pick" data-id="${esc(o.id)}">
          <span class="radio${BS.pick === o.id ? ' on' : ''}" aria-hidden="true"></span>
          <span class="grow"><span class="nm">${esc(o.name)}${o.isDefault ? `<span class="tag">${esc(COPY.defaultTag)}</span>` : ''}</span><span class="ct">${plural(o.items.length, 'item')}</span></span>
        </button>`).join('') || '<p class="detail" style="padding:16px">No other lists yet.</p>'}</div></div>
      ${bsFoot('transfer', `${verb} ${plural(n, 'item')}`, { disabled: !BS.pick })}`;
    }
    case 'create': return `${bsHead('Create a list')}<div class="bs-body">${nameField()}</div>${bsFoot('create-ok', 'Create list', { disabled: !BS.value.trim() || !!BS.error })}`;
    case 'rename': return `${bsHead('Rename List')}<div class="bs-body">${nameField()}</div>${bsFoot('rename-ok', 'Save', { disabled: !BS.value.trim() || !!BS.error })}`;
    case 'delete': return `${bsHead(`Delete ${l.name}?`)}
      <div class="bs-body"><p class="sheet-text">This removes the list and its ${plural(l.items.length, 'item')}. The products stay in your other lists and your past orders. This can't be undone.</p></div>
      ${bsFoot('delete-ok', 'Delete list', { danger: true })}`;
  }
  return '';
}

function bsRender(enter) {
  const root = bsRoot();
  const phone = $('.phone');
  const top = phone && matchMedia('(min-width: 520px)').matches ? phone.scrollTop : 0; // inside the desktop frame the sheet sits over the visible part
  root.innerHTML = `<div class="bs-layer${enter ? ' enter' : ''}" style="--bs-top:${top}px" data-bs="scrim">
    <div class="bs" role="dialog" aria-modal="true" aria-labelledby="bs-title">${bsHtml()}</div></div>`;
}

function bsOpen(kind, opts = {}) {
  const was = !!BS.kind;
  Object.assign(BS, { kind, error: '', pick: null }, opts);
  document.documentElement.classList.add('bs-open');
  bsRender(!was);
  setTimeout(() => { const f = $('#bs-name'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } else { const c = $('.bs .close'); if (c) c.focus({ preventScroll: true }); } }, 60);
}
function bsClose(flash) {
  const layer = $('.bs-layer');
  const done = () => { bsRoot().innerHTML = ''; BS.kind = null; document.documentElement.classList.remove('bs-open'); if (flash) toast(flash.msg, flash.action); };
  if (layer && !matchMedia('(prefers-reduced-motion: reduce)').matches) { layer.classList.add('closing'); setTimeout(done, 180); } else done();
}
const isOpenSheet = () => !!BS.kind;

function bsName(selfId) {
  const v = BS.value.trim();
  BS.error = !v ? 'Give your list a name.' : nameTaken(v, selfId);
  if (BS.error) { bsRender(false); $('#bs-name').focus(); return null; }
  return v;
}

function bsClick(e) {
  const t = e.target.closest('[data-bs]');
  if (!t) return;
  const a = t.dataset.bs, l = BS.list;
  if (a === 'scrim' && e.target !== t) return; // only taps on the dimmed area close it
  if (a === 'close' || a === 'scrim') return bsClose();
  if (a === 'bulk') return void (location.href = sheetUrl(`bulk-add.html?list=${encodeURIComponent(l.id)}`));
  if (a === 'upload') return void (location.href = sheetUrl(`upload.html?list=${encodeURIComponent(l.id)}&step=choose`));
  if (a === 'rename') return bsOpen('rename', { value: l.name });
  if (a === 'delete') return bsOpen('delete');
  if (a === 'move' || a === 'copy') return bsOpen(a);
  if (a === 'pick') { BS.pick = t.dataset.id; return bsRender(false); }
  if (a === 'remove') {
    const undo = undoList(l), n = BS.skus.length;
    l.items = l.items.filter(i => !BS.skus.includes(i.sku)); commit(); window.rerender();
    return bsClose({ msg: n === 1 ? 'Item removed' : `${n} items removed`, action: undo });
  }
  if (a === 'transfer') {
    const dest = getList(BS.pick); if (!dest) return;
    const rows = l.items.filter(i => BS.skus.includes(i.sku)).map(i => ({ sku: i.sku, qty: i.qty }));
    mergeIntoList(dest, rows);
    if (BS.kind === 'move') l.items = l.items.filter(i => !BS.skus.includes(i.sku));
    else l.items.forEach(i => { if (BS.skus.includes(i.sku)) i.sel = false; });
    l.updated = 'Today'; commit(); window.rerender();
    return bsClose({ msg: `${plural(rows.length, 'item')} ${BS.kind === 'move' ? 'moved' : 'copied'} to ${dest.name}` });
  }
  if (a === 'create-ok') return bsCreate();
  if (a === 'rename-ok') return bsRename();
  if (a === 'delete-ok') {
    S.lists = S.lists.filter(x => x.id !== l.id); commit();
    setFlash({ msg: `${l.name} deleted` }); location.replace('hub.html');
  }
}
function bsCreate() {
  const v = bsName(null); if (!v) return;
  const id = `${slug(v)}-${Date.now().toString(36).slice(-4)}`;
  S.lists.push({ id, name: v, isDefault: false, kind: 'list', created: Date.now(), updated: 'Today', items: [] }); commit();
  setFlash({ msg: `${v} created` }); location.href = `list.html?id=${encodeURIComponent(id)}`;
}
function bsRename() {
  const l = BS.list, v = bsName(l.id); if (!v) return;
  l.name = v; l.updated = 'Today'; commit(); document.title = `${v} · My Lists`; window.rerender();
  bsClose({ msg: 'List renamed' });
}
function bsInput(e) {
  if (e.target.id !== 'bs-name') return;
  BS.value = e.target.value;
  const err = nameTaken(BS.value, BS.kind === 'rename' ? BS.list.id : null), errChanged = err !== BS.error;
  BS.error = err;
  const ok = $('.bs-foot .btn-primary'); if (ok) ok.disabled = !BS.value.trim() || !!err;
  const ctl = e.target.closest('.control');
  if (ctl && (errChanged || !!BS.value !== !!ctl.querySelector('.clear'))) { const pos = e.target.selectionStart; bsRender(false); const f = $('#bs-name'); f.focus(); f.setSelectionRange(pos, pos); }
}
function bsKey(e) {
  if (e.target.id === 'bs-name' && e.key === 'Enter') { e.preventDefault(); BS.kind === 'create' ? bsCreate() : bsRename(); }
}
/* The field helper marks its clear button data-act="clear"; inside a sheet route it to the sheet */
document.addEventListener('click', e => {
  const c = e.target.closest('#bs-root [data-act="clear"]');
  if (c) { e.stopPropagation(); BS.value = ''; BS.error = ''; bsRender(false); $('#bs-name').focus(); }
}, true);

/* Older links to the standalone sheet pages land on the page underneath with the sheet open */
function legacySheet(kind) {
  const id = params.get('id');
  const map = { 'list-actions': 'list-actions', 'selected-actions': 'selected', 'rename-list': 'rename', 'delete-list': 'delete', 'create-list': 'create', 'move-copy': params.get('mode') === 'copy' ? 'copy' : 'move' };
  const base = kind === 'create-list' || !id ? 'hub.html' : `list.html?id=${encodeURIComponent(id)}`;
  location.replace(withParams(base, { sheet: map[kind], skus: params.get('skus') }));
}
['list-actions', 'selected-actions', 'move-copy', 'rename-list', 'create-list', 'delete-list'].forEach(k => { PAGES[k] = () => legacySheet(k); });

/* ---------- Add Products and CSV File review (M-9, M-11): entry-only SKU + Qty rows ---------- */
function addRowsToList(list, rows) {
  const ok = rowsToAdd(rows), bad = rowsSummary(rows).bad;
  if (!ok.length) return;
  mergeIntoList(list, ok); commit();
  closeSheet({ msg: `${plural(ok.length, 'item')} added to ${list.name}${bad ? `. ${plural(bad, 'row')} with errors skipped.` : ''}` });
}
const rowsHead = (rows, noun) => { const c = rowsSummary(rows); return `<p class="sr-sum">${plural(c.n, noun)}${c.bad ? ` · ${c.bad} need attention` : ''}</p>`; };
const addFoot = (list, rows) => `<button type="button" class="btn btn-primary btn-block" data-act="to-list" ${rowsToAdd(rows).length ? '' : 'disabled'}>Add to ${esc(list.name)}</button>`;

/* M-8 / M-9 · Add Products (Bulk Add). Entries typed in the box become SKU + Qty rows. Mobile has no Enter by Row. */
PAGES['bulk-add'] = () => {
  const list = getList(params.get('list')) || getList('quick-order');
  let text = '';
  const rows = [];
  const ed = rowsEditor({ rows: () => rows, rerender: () => rerender(), onType: () => { const b = $('[data-act="to-list"]'); if (b) b.disabled = !rowsToAdd(rows).length; } });
  const addEntries = () => {
    const toks = text.split(/[\s,;]+/).filter(Boolean);
    if (!toks.length) return;
    rows.push(...toks.map(t => ({ sku: t.toUpperCase().replace(/^USA-/, ''), qty: '1' }))); text = '';
    rerender(); $('#bulk').focus();
  };
  window.rerender = () => {
    mount(sheet(sheetHeader(COPY.addProducts, `Adding to ${list.name}`),
      `<div class="ap-entry">${field({ id: 'bulk', label: 'SKUs or UPCs', placeholder: 'SKUs or UPCs', value: text, clear: true, attrs: 'enterkeyhint="go" autocapitalize="characters"' })}
         <button type="button" class="btn btn-primary" data-act="add-entries">Add ${ICON.right(18)}</button></div>
       <p class="detail ap-hint">${esc(COPY.bulkHint)}</p>
       <div class="sr-area">${rows.length ? `${rowsHead(rows, 'result')}${skuRows(rows)}` : `<div class="empty"><span class="circle"></span><b>${esc(COPY.bulkEmptyTitle)}</b>${esc(COPY.bulkEmptyBody)}</div>`}</div>`,
      addFoot(list, rows), 'stacked'));
  };
  rerender();
  setTimeout(() => $('#bulk').focus(), 210);
  app().oninput = e => { if (e.target.id === 'bulk') { const had = !!text; text = e.target.value; if (had !== !!text) rerender(); return; } ed.input(e); };
  app().onkeydown = e => { if (e.target.id === 'bulk' && e.key === 'Enter') { e.preventDefault(); addEntries(); return; } ed.key(e); };
  app().onchange = e => { ed.change(e); };
  app().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t || ed.click(t)) return;
    const a = t.dataset.act;
    if (a === 'clear' && t.dataset.for === 'bulk') { text = ''; rerender(); $('#bulk').focus(); }
    if (a === 'add-entries') addEntries();
    if (a === 'to-list') addRowsToList(list, rows);
  };
};

/* M-10 / M-11 · CSV File */
PAGES.upload = () => {
  const list = getList(params.get('list')) || getList('quick-order');
  const id = encodeURIComponent(list.id);
  const U = DATA.upload;

  if (params.get('step') !== 'review') {
    let chosen = params.get('file') === '1';
    const draw = () => mount(sheet(sheetHeader(COPY.uploadCsv, `Adding to ${list.name}`),
      `<div class="req"><b>Before You Upload</b><ul>${COPY.uploadRules.map(r => `<li>${esc(r)}</li>`).join('')}</ul><button type="button" class="btn btn-secondary btn-block" data-act="template">${esc(COPY.templateLink)}</button></div>
       <button type="button" class="drop" data-act="pick">
         ${chosen ? `<b>${esc(U.fileName)}</b><span>${esc(U.fileSize)} · ${U.rows.length} rows</span><span class="link-btn" data-act="unpick">Choose a Different File</span>` : `<b>Tap to choose a CSV file</b><span>or drag and drop it here</span>`}
       </button>`,
      `<button type="button" class="btn btn-secondary" data-act="close">Cancel</button><button type="button" class="btn btn-primary" data-act="upload" ${chosen ? '' : 'disabled'}>${ICON.upload(20)}Upload</button>`, 'split'));
    draw();
    app().onclick = e => {
      const t = e.target.closest('[data-act]');
      if (!t) return;
      const a = t.dataset.act;
      if (a === 'template') toast(COPY.templateToast);
      if (a === 'pick') { chosen = true; history.replaceState(null, '', withParams(pageFile() + location.search, { file: '1' })); draw(); }
      if (a === 'unpick') { chosen = false; history.replaceState(null, '', withParams(pageFile() + location.search, { file: null })); draw(); }
      if (a === 'upload' && chosen) swapSheet(`upload.html?list=${id}&step=review`);
    };
    return;
  }

  /* Review step: the file's rows, the ones that need attention first */
  const REVIEW_PAGE = 10;
  const rows = U.rows.map(([raw, q]) => ({ sku: raw.replace(/^USA-/, ''), qty: String(q) }));
  rows.sort((x, y) => { const ex = rowCheck(x), ey = rowCheck(y); return (ey.skuErr || ey.qtyErr ? 1 : 0) - (ex.skuErr || ex.qtyErr ? 1 : 0); });
  let more = false;
  const ed = rowsEditor({ rows: () => rows, rerender: () => rerender(), onType: () => { const b = $('[data-act="to-list"]'); if (b) b.disabled = !rowsToAdd(rows).length; } });
  window.rerender = () => {
    const limit = more ? 0 : REVIEW_PAGE;
    mount(sheet(sheetHeader(COPY.uploadCsv, `Adding to ${list.name} · from ${U.fileName}`),
      `<div class="title-row"><span class="file-chip">${esc(U.fileName)} · ${plural(U.rows.length, 'row')}</span><span class="grow"></span><button type="button" class="link-btn" data-act="replace">Replace File</button></div>
       <div class="sr-area">${rows.length ? `${rowsHead(rows, 'row')}${skuRows(rows, { limit })}
         ${limit && rows.length > limit ? `<button type="button" class="more-link" data-act="review-more">Show ${rows.length - limit} More Rows</button>` : ''}`
         : `<div class="empty"><b>No rows left</b>Replace the file to start again.</div>`}</div>`,
      addFoot(list, rows), 'stacked'));
  };
  rerender();
  app().oninput = e => { ed.input(e); };
  app().onkeydown = e => { ed.key(e); };
  app().onchange = e => { ed.change(e); };
  app().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t || ed.click(t)) return;
    const a = t.dataset.act;
    if (a === 'replace') swapSheet(`upload.html?list=${id}&step=choose`);
    if (a === 'review-more') { more = true; rerender(); }
    if (a === 'to-list') addRowsToList(list, rows);
  };
};

/* M-12 · Filter. Options and counts come from the current list, not the catalog. */
PAGES.filter = () => {
  const target = params.get('list') || 'quick-order';
  const isBA = target === 'buy-again';
  const l = isBA ? null : getList(target);
  if (!isBA && !l) { location.replace('hub.html'); return; }
  const pool = isBA ? buyAgainProducts().map(r => r.sku) : l.items.map(i => i.sku);
  const q = params.get('q') || '';
  const filters = readFilters(params);
  const open = new Set(['brand']);
  let brandQ = '';
  const groups = COPY.filterGroups.map(([key, label]) => ({ key, label, options: facetOptions(pool, key) })).filter(g => g.options.length);
  const count = () => pool.filter(s => matches(product(s), q) && passesFilters(product(s), filters)).length;

  window.rerender = () => {
    const chips = Object.entries(filters).flatMap(([k, vals]) => vals.map(v => `<span class="chip pill">${esc(filterLabel(k, v))}<button type="button" class="x" data-act="chip" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(filterLabel(k, v))}">${pillX()}</button></span>`)).join('');
    mount(sheet(sheetHeader('Filter', isBA ? COPY.buyAgainTitle : l.name),
      `<section class="sel-filters" aria-label="Selected Filters">
         <div class="head"><span>Selected Filters</span>${filterCount(filters) ? `<button type="button" class="clear-all" data-act="clear-all">Clear All</button>` : ''}</div>
         ${chips ? `<div class="chips-row">${chips}</div>` : `<span class="detail">No filters selected yet.</span>`}
       </section>
       <div>${groups.map(g => {
         const isOpen = open.has(g.key);
         const opts = g.key === 'brand' && brandQ ? g.options.filter(o => o.label.toLowerCase().includes(brandQ.toLowerCase())) : g.options;
         const n = filters[g.key].length;
         return `<div class="acc">
           <button type="button" class="acc-head" data-act="acc" data-k="${g.key}" aria-expanded="${isOpen}" aria-controls="acc-${g.key}">
             <span class="grow">${esc(g.label)}${n ? ` <span class="sum">· ${n} selected</span>` : ''}</span>${isOpen ? ICON.minus() : ICON.plus()}
           </button>
           ${isOpen ? `<div class="acc-body" id="acc-${g.key}">
             ${g.key === 'brand' ? field({ id: 'brand-q', label: 'Brand', placeholder: 'Search a brand', value: brandQ, icon: true, clear: true }) : ''}
             <div class="opt-list">${opts.map(o => `<button type="button" class="opt" role="checkbox" aria-checked="${filters[g.key].includes(o.value)}" data-act="opt" data-k="${g.key}" data-v="${esc(o.value)}"><span class="cb"></span><span class="grow">${esc(o.label)}</span><span class="cnt">${o.count}</span></button>`).join('') || '<span class="detail">No brands match.</span>'}</div>
           </div>` : ''}
         </div>`;
       }).join('')}</div>`,
      `<button type="button" class="btn btn-secondary" data-act="clear-all">Clear All</button><button type="button" class="btn btn-primary" data-act="show">Show ${count()} Items</button>`, 'split'));
  };
  rerender();
  app().oninput = e => { if (e.target.id === 'brand-q') { brandQ = e.target.value; rerender(); } };
  app().onclick = e => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const a = t.dataset.act, k = t.dataset.k, v = t.dataset.v;
    if (a === 'acc') { open.has(k) ? open.delete(k) : open.add(k); rerender(); }
    if (a === 'opt') { filters[k] = filters[k].includes(v) ? filters[k].filter(x => x !== v) : [...filters[k], v]; rerender(); }
    if (a === 'chip') { filters[k] = filters[k].filter(x => x !== v); rerender(); }
    if (a === 'clear-all') { Object.keys(filters).forEach(key => { filters[key] = []; }); rerender(); }
    if (a === 'clear' && t.dataset.for === 'brand-q') { brandQ = ''; rerender(); $('#brand-q').focus(); }
    if (a === 'show') {
      const tgt = isBA ? 'buy-again' : 'list:' + target;
      try { sessionStorage.setItem(APPLY_KEY, JSON.stringify({ target: tgt, filters })); } catch (err) {}
      if (history.length > 1) closeSheet();
      else closeSheet(null, withParams(params.get('return') || (isBA ? 'buy-again.html' : `list.html?id=${encodeURIComponent(target)}`), filterParams(filters)));
    }
  };
};

/* ---------- Boot ---------- */
(function boot() {
  const page = document.body.dataset.page;
  (PAGES[page] || PAGES.hub)();
  showFlash();
})();
