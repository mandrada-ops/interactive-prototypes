/* State: persisted in localStorage so it carries across pages and survives refresh.
   Falls back to memory when storage is blocked (some browsers on file://). */
const STORE_KEY = 'mylists-proto-v5'; // bumped when seed data changes so browsers drop stale state
const FLASH_KEY = 'mylists-proto-flash';
const APPLY_KEY = 'mylists-proto-apply-filters';
let memoryState = null;

function seedState() {
  return {
    bag: DATA.bagCount,
    lists: DATA.lists.map((l, n) => ({
      id: l.id, name: l.name, isDefault: !!l.isDefault, kind: l.isDefault ? 'default' : (l.kind || 'list'), created: DATA.lists.length - n, updated: l.updated || 'Today',
      items: l.items.map(([sku, qty, sel], i) => ({ sku, qty, sel: !!sel, added: l.items.length - i }))
    })),
    // Buy Again selections and quantities. Orders view keys are "orderId|sku".
    // Nothing is selected until the user picks items.
    ba: {
      orderSel: {},
      orderQty: {},
      prodSel: {},
      prodQty: {},
      hidden: {}
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  if (memoryState) return memoryState;
  const s = seedState();
  saveState(s);
  return s;
}

function saveState(s) {
  memoryState = s;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
}

function resetState() {
  try { localStorage.removeItem(STORE_KEY); sessionStorage.clear(); } catch (e) {}
  memoryState = null;
}

let S = loadState();
if (!S.ba.hidden) S.ba.hidden = {}; // products hidden from Buy Again with its trash
const commit = () => saveState(S);

/* Nothing starts selected: a fresh visit or reload clears every checkbox (list items, Buy Again
   orders and products). Selections only survive coming back from a full-screen sheet
   (Filter, Bulk Add, Upload), so picking items and then filtering still works. */
const KEEP_SEL_KEY = 'mylists-proto-keep-sel';
function keepSelectionOnNextLoad() { try { sessionStorage.setItem(KEEP_SEL_KEY, '1'); } catch (e) {} }
(function clearSelectionsOnArrival() {
  let keep = false;
  try { keep = sessionStorage.getItem(KEEP_SEL_KEY) === '1'; sessionStorage.removeItem(KEEP_SEL_KEY); } catch (e) {}
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const onSheetPage = ['filter', 'bulk-add', 'upload'].includes(document.body && document.body.dataset.page);
  if (onSheetPage) { if (keep) keepSelectionOnNextLoad(); return; } // sheets never clear what the page underneath picked
  if (keep || (nav && nav.type === 'back_forward')) return;
  S.lists.forEach(l => l.items.forEach(i => { i.sel = false; }));
  S.ba.orderSel = {}; S.ba.prodSel = {};
  commit();
})();

/* One-time cross-page toast */
function setFlash(flash) { try { sessionStorage.setItem(FLASH_KEY, JSON.stringify(flash)); } catch (e) { window.__flash = flash; } }
function takeFlash() {
  let f = null;
  try { f = JSON.parse(sessionStorage.getItem(FLASH_KEY) || 'null'); sessionStorage.removeItem(FLASH_KEY); } catch (e) { f = window.__flash || null; window.__flash = null; }
  return f;
}

/* ---------- Selectors ---------- */
const product = sku => DATA.catalog[sku];
const getList = id => S.lists.find(l => l.id === id);
const favList = () => getList('favorites');
const isFav = sku => !!favList() && favList().items.some(i => i.sku === sku);
const money = n => '$' + n.toFixed(2);
const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const clampQty = n => Math.max(1, Math.min(99, parseInt(n, 10) || 1));
const fmtDay = iso => new Date(iso + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const fmtLongDay = iso => new Date(iso + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

/* Search matches every typed word against brand, name and SKU */
function matches(p, q) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = `${p.brand} ${p.name} ${p.sku} ${p.meta}`.toLowerCase();
  return words.every(w => hay.includes(w));
}

/* Filter facets. Values come from the items in the current list, never the catalog. */
function facetValue(p, key) {
  if (key === 'rating') return p.rating ? `${p.rating} stars` : '';
  return p[key] || '';
}
function passesFilters(p, filters) {
  return Object.entries(filters).every(([key, vals]) => !vals.length || vals.includes(slug(facetValue(p, key))));
}
function facetOptions(skus, key) {
  const map = new Map();
  skus.forEach(sku => {
    const v = facetValue(product(sku), key);
    if (!v) return;
    const k = slug(v);
    if (!map.has(k)) map.set(k, { value: k, label: v, count: 0 });
    map.get(k).count++;
  });
  return [...map.values()].sort((a, b) => key === 'rating' ? b.label.localeCompare(a.label) : a.label.localeCompare(b.label));
}
function filterLabel(key, value) {
  const p = Object.values(DATA.catalog).find(x => slug(facetValue(x, key)) === value);
  return p ? facetValue(p, key) : value;
}

/* Filters live in the query string: ?brand=wella,matrix&type=shampoo */
function readFilters(params) {
  const f = {};
  COPY.filterGroups.forEach(([key]) => { f[key] = (params.get(key) || '').split(',').filter(Boolean); });
  return f;
}
const filterCount = f => Object.values(f).reduce((a, v) => a + v.length, 0);

/* Bag */
function addToBag(rows) {
  const units = rows.reduce((a, r) => a + r.qty, 0);
  S.bag += units;
  commit();
  return rows.length;
}

/* Lists */
function mergeIntoList(list, rows) {
  let n = list.items.reduce((m, i) => Math.max(m, i.added), 0);
  rows.forEach(r => {
    const ex = list.items.find(i => i.sku === r.sku);
    if (ex) ex.qty = clampQty(ex.qty + r.qty);
    else list.items.push({ sku: r.sku, qty: clampQty(r.qty), sel: false, added: ++n });
  });
  list.updated = 'Today';
}

function toggleFavorite(sku) {
  const fav = favList();
  const idx = fav.items.findIndex(i => i.sku === sku);
  const before = JSON.parse(JSON.stringify(fav.items));
  if (idx >= 0) fav.items.splice(idx, 1);
  else mergeIntoList(fav, [{ sku, qty: 1 }]);
  commit();
  return { added: idx < 0, before };
}

/* Buy Again: products derived from orders, one row per SKU */
function buyAgainProducts() {
  const map = new Map();
  DATA.orders.forEach(o => o.items.forEach(([sku, qty]) => {
    const r = map.get(sku);
    if (!r) map.set(sku, { sku, last: o.date, times: 1, lastQty: qty });
    else { r.times++; if (o.date > r.last) { r.last = o.date; r.lastQty = qty; } }
  }));
  return [...map.values()];
}
const orderTotal = o => o.items.reduce((a, [sku, q]) => a + product(sku).price * q, 0);
const orderQty = (oid, sku, fallback) => S.ba.orderQty[`${oid}|${sku}`] || fallback;

/* Stock on hand and what can go to the bag */
const overStock = (p, qty) => p.stock != null && qty > p.stock ? COPY.overStock.replace('{n}', p.stock) : '';
const canBuy = (p, qty) => !(p.oos || p.pab) && !overStock(p, qty);

/* My Lists hub (V2-1, V2-1t, M-1): Quick Order, Favorites and Buy Again are always on top,
   then everything else in the chosen sort. Customers can't pin lists in the MVP (wave two, W5). */
const updKey = s => s === 'Today' ? 9e15 : Date.parse(`${s} 2026`) || 0;
function hubEntries() {
  const ba = buyAgainProducts().filter(r => !S.ba.hidden[r.sku]).sort((a, b) => b.last.localeCompare(a.last));
  const lastOrder = DATA.orders.map(o => o.date).sort().pop();
  const fromList = l => ({ id: l.id, name: l.name, kind: l.kind || (l.isDefault ? 'default' : 'list'), list: l,
    pinned: l.isDefault, count: l.items.length, created: l.created || 0,
    meta: `Updated ${l.updated}`, updated: l.updated, upd: updKey(l.updated),
    skus: [...l.items].sort((a, b) => b.added - a.added).map(i => i.sku),
    rows: () => l.items.filter(i => canBuy(product(i.sku), i.qty)).map(i => ({ sku: i.sku, qty: i.qty })) });
  const defaults = S.lists.filter(l => l.isDefault).map(fromList);
  const baEntry = { id: 'buy-again', name: COPY.buyAgainTitle, kind: 'default', pinned: true, count: ba.length, created: 0,
    meta: `Last order ${fmtDay(lastOrder)}`, updated: fmtDay(lastOrder), upd: Date.parse(lastOrder),
    skus: ba.map(r => r.sku), rows: () => ba.map(r => ({ sku: r.sku, qty: S.ba.prodQty[r.sku] || r.lastQty })).filter(r => canBuy(product(r.sku), r.qty)) };
  return [...defaults, baEntry, ...S.lists.filter(l => !l.isDefault).map(fromList)];
}
function hubOrder({ q = '', sort = 'recent' } = {}) {
  const t = q.trim().toLowerCase();
  const all = hubEntries().filter(e => !t || e.name.toLowerCase().includes(t));
  const by = {
    recent: (a, b) => b.created - a.created,
    updated: (a, b) => b.upd - a.upd,
    name: (a, b) => a.name.localeCompare(b.name),
    items: (a, b) => b.count - a.count
  }[sort] || ((a, b) => b.created - a.created);
  return [...all.filter(e => e.kind === 'default'), ...all.filter(e => e.kind !== 'default').sort(by)];
}

/* Empty states: "0 items · Created Dec 15" until the first product is added */
const todayLabel = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const newList = name => ({ id: `${slug(name)}-${Date.now().toString(36).slice(-4)}`, name, isDefault: false, kind: 'list', created: Date.now(), createdOn: todayLabel(), updated: 'Today', items: [] });
const listMeta = l => `${plural(l.items.length, 'item')} · ${!l.items.length && l.createdOn ? `Created ${l.createdOn}` : `Updated ${l.updated}`}`;
/* Preview My Lists as a new customer (V2-E1, M-E1). ?state=new removes the sample lists, ?state=sample brings them back. */
const hasOwnLists = () => S.lists.some(l => !l.isDefault);
function setSampleLists(on) {
  S.lists = S.lists.filter(l => l.isDefault).concat(on ? seedState().lists.filter(l => !l.isDefault) : []);
  commit();
}
(function previewState() { const v = new URLSearchParams(location.search).get('state'); if (v === 'new' || v === 'sample') setSampleLists(v === 'sample'); })();
