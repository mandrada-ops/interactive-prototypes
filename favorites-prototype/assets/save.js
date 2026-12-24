/* Heart, Save to List drawer, login and toasts, shared by the PDP, PLP and Bag.
   One source of truth: S (saved in this browser). Hearts are drawn from it and re-synced after every change. */

/* ---------- State ---------- */
const KEY = 'favorites-proto-v2';
const fresh = () => ({ user: true, fail: false, many: false, slow: false, ...structuredClone(SAMPLE), moreLists: undefined });
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!S || !S.lists) S = fresh();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* Links can open a given state: ?reset, ?loggedin, ?guest, ?fail, ?many, ?slow */
const query = new URLSearchParams(location.search);
if (query.has('reset')) S = fresh();
if (query.has('loggedin')) S.user = true;
if (query.has('guest')) S.user = false;
if (query.has('fail')) S.fail = true;
if (query.has('many')) setMany(true);
if (query.has('slow')) S.slow = true;
sortLists();
persist();

function setMany(on) {
  S.many = on;
  S.lists = S.lists.filter(l => !l.extra).concat(on ? structuredClone(SAMPLE.moreLists) : []);
  sortLists();
}
/* Favorites, then Quick Order, then the shopper's own lists A to Z, whatever the capitals */
function sortLists() {
  const rank = l => ['favorites', 'quick-order'].indexOf(l.id) + 1 || 3;
  S.lists.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const money = n => (n < 0 ? '-' : '') + '$' + Math.abs(n).toFixed(2);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const isMobile = () => matchMedia('(max-width: 767px)').matches;
const listBy = id => S.lists.find(l => l.id === id);
const inList = (id, sku) => listBy(id).skus.includes(sku);
const setIn = (id, sku, on, qty) => { const l = listBy(id); if (!l) return; l.skus = l.skus.filter(x => x !== sku); delete l.qty[sku]; if (on) l.skus.push(sku); if (on && qty) l.qty[sku] = qty; };
const bagCount = () => S.bag.reduce((n, l) => n + l.qty, 0);
const favorited = sku => S.user && inList('favorites', sku);

/* Stands in for the store's server: every save takes a moment, and fails while the prototype control says so. */
const request = () => new Promise((ok, no) => setTimeout(() => S.fail ? no() : ok(), 300));

/* ---------- Heart ---------- */
/* key names the heart so focus can come back to it after the page is redrawn. */
function heart({ key, name, sku }) {
  return `<button type="button" class="heart" id="heart-${esc(key)}" data-heart="${esc(sku)}" data-name="${esc(name)}">${icon('heart')}${icon('heart-filled')}</button>`;
}
function syncHearts() {
  $$('[data-heart]').forEach(b => {
    const on = favorited(b.dataset.heart);
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${b.dataset.name} ${on ? 'from' : 'to'} Favorites`);
  });
}

/* Changes Favorites right away, sends it, and puts it back if the request fails.
   Only the latest request for a product may put it back or show a toast. */
const latest = {}, confirmed = {};
async function setFavorite(sku, on, { restore, back } = {}) {
  const token = {};
  if (!(sku in confirmed)) confirmed[sku] = inList('favorites', sku);
  latest[sku] = token;
  setIn('favorites', sku, on);
  persist(); syncHearts();
  try { await request(); } catch (e) {
    if (latest[sku] !== token) return;
    setIn('favorites', sku, confirmed[sku]);
    persist(); syncHearts();
    return toast('error', restore ? COPY.errRestore : on ? COPY.errAdd : COPY.errRemove, { label: 'Try Again', run: () => setFavorite(sku, on, { restore, back }) }, back);
  }
  confirmed[sku] = on;
  if (latest[sku] !== token) return;
  if (restore) return closeToast();
  if (on) toast('success', COPY.added, { label: 'View', href: myLists('favorites') }, back);
  else toast('info', COPY.removed, { label: 'Undo', run: () => setFavorite(sku, true, { restore: true, back }) }, back);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-heart]');
  if (!b) return;
  const sku = b.dataset.heart, back = b.id;
  if (!S.user) return openLogin(back, () => setFavorite(sku, true, { back }));
  setFavorite(sku, !favorited(sku), { back });
});

/* ---------- Toasts ---------- */
const TOAST_MS = 4000; // same as My Lists
let toastTimer;
const myLists = id => '../my-lists-prototype/' + (isMobile() ? (id ? `list.html?id=${id}` : 'hub.html') : (id ? `desktop-list.html?id=${id}` : 'desktop.html'));

/* Both live regions are on the page before any toast is, so screen readers announce the change. */
document.body.insertAdjacentHTML('beforeend', '<div class="toasts"><div role="status" aria-live="polite"></div><div role="alert"></div></div>');
function closeToast(refocus = true) {
  clearTimeout(toastTimer);
  const t = $('.toast');
  if (!t) return;
  const back = t.dataset.back, had = t.contains(document.activeElement);
  t.dataset.closed = '1'; // removing it moves focus out, which must not start its timer again
  t.remove();
  if (had && refocus) focusOn(back);
}
function toast(type, message, action, back = '') {
  closeToast();
  const region = $(type === 'error' ? '.toasts [role=alert]' : '.toasts [role=status]');
  region.innerHTML = `<div class="toast ${type}" data-back="${esc(back)}">${icon('toast-' + type)}<span class="msg">${esc(message)}</span>
    ${action.href ? `<a class="act" href="${esc(action.href)}">${esc(action.label)}</a>` : `<button type="button" class="act">${esc(action.label)}</button>`}
    <button type="button" class="x" aria-label="Close message">${icon(`toast-${type}-close`, 16)}</button></div>`;
  const t = $('.toast');
  placeToast();
  $('.x', t).onclick = () => closeToast();
  /* Focus goes home before the action runs, so a redraw or the next toast cannot lose it. */
  if (action.run) $('.act', t).onclick = () => { closeToast(); action.run(); };
  if (type === 'error') return;
  const start = () => { if (t.dataset.closed) return; clearTimeout(toastTimer); toastTimer = setTimeout(closeToast, TOAST_MS); };
  const hold = () => clearTimeout(toastTimer);
  t.onmouseenter = hold; t.addEventListener('focusin', hold);
  t.onmouseleave = () => { if (!t.contains(document.activeElement)) start(); };
  t.addEventListener('focusout', start);
  start();
}
/* Desktop and tablet: 12px above the bottom of the header. Mobile: 16px under the black bar, or under the header of an open drawer. Stays in view when the header has scrolled away. */
function placeToast() {
  const box = $('.toasts'), drawer = $('.drawer header'), y = isMobile() && drawer ? drawer.offsetHeight + 8 : isMobile() ? $('.site-bar').getBoundingClientRect().bottom + 16 : $('#header').getBoundingClientRect().bottom - 12;
  box.style.top = Math.max(16, y) + 'px';
}
addEventListener('scroll', placeToast, { passive: true });
addEventListener('resize', placeToast);

/* Keyboard: Tab from the button that caused a toast goes to the toast, and on from there back to the button. */
document.addEventListener('keydown', e => {
  const t = $('.toast');
  if (e.key !== 'Tab' || dialog || !t) return;
  const at = document.activeElement, act = $('.act', t), x = $('.x', t);
  if (!e.shiftKey && at.id && at.id === t.dataset.back && !t.dataset.seen) { t.dataset.seen = '1'; e.preventDefault(); act.focus(); }
  else if (at === (e.shiftKey ? act : x)) { e.preventDefault(); focusOn(t.dataset.back); }
});

/* ---------- Dialogs ----------
   Modal: centered on desktop and tablet, bottom sheet on mobile. Drawer: from the left on desktop and tablet, full screen on mobile. */
let dialog = null;
const focusOn = id => { const el = document.getElementById(id); if (el) el.focus({ preventScroll: true }); };
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled])';

/* prev: this step has a back button */
const dialogHtml = ({ title, body, foot, prev }) => `<header>${prev ? `<button type="button" class="prev" data-prev aria-label="Back">${icon('chevron-left-24')}</button>` : ''}<div><h2 id="dlg-title" tabindex="-1">${esc(title)}</h2></div><button type="button" class="x" data-close aria-label="Close">${icon('close-24')}</button></header>
  ${body}${foot ? `<footer>${foot}</footer>` : ''}`;
function openDialog({ drawer, back, onClose, ...content }) {
  if (dialog) closeDialog(true);
  if (!$('.toast.error')) closeToast(false); // it would cover the drawer's title on mobile
  const bar = innerWidth - document.documentElement.clientWidth;
  document.body.insertAdjacentHTML('beforeend', `<div class="dim${drawer ? ' side' : ''}"><div class="dialog${drawer ? ' drawer' : ''}" role="dialog" aria-modal="true" aria-labelledby="dlg-title"${drawer ? ' aria-describedby="dlg-hint"' : ''}>${dialogHtml(content)}</div></div>`);
  document.body.classList.add('locked');
  document.body.style.paddingRight = bar ? bar + 'px' : '';
  const dim = $('.dim');
  dialog = { dim, back, onClose };
  let down = null;
  dim.onmousedown = e => { down = e.target; };
  dim.onclick = e => { if ((e.target === dim && down === dim) || e.target.closest('[data-close]')) closeDialog(); };
  $('#dlg-title').focus({ preventScroll: true });
  return $('.dialog', dim);
}
/* silent: another step follows, so focus and onClose are left to it */
function closeDialog(silent) {
  if (!dialog) return;
  const d = dialog;
  dialog = null;
  d.dim.remove();
  placeToast();
  document.body.classList.remove('locked');
  document.body.style.paddingRight = '';
  if (silent === true) return;
  if (d.onClose) d.onClose();
  focusOn(d.back);
}
document.addEventListener('keydown', e => {
  if (!dialog) return;
  if (e.key === 'Escape') { e.preventDefault(); return closeDialog(); }
  if (e.key !== 'Tab') return;
  /* An error toast can show over an open drawer: its buttons are part of the loop. */
  const stops = [...$$(FOCUSABLE, dialog.dim), ...$$(FOCUSABLE, $('.toasts'))].filter(el => el.offsetParent !== null || el.closest('.toasts'));
  const i = stops.indexOf(document.activeElement);
  e.preventDefault();
  const next = stops[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + stops.length) % stops.length];
  next.focus();
});

/* ---------- Log In to Save ----------
   Steps in the same container: log in, forgot password, reset link sent. Nothing typed here is read, checked or stored. */
const LOGIN_MS = () => S.slow ? 6000 : 1200; // accounts with 100+ addresses take 5 to 6 seconds
function openLogin(back, then, copy = COPY.login) {
  const email = '<input type="email" placeholder="Email" aria-label="Email" autocomplete="off">';
  const steps = {
    login: () => ({ title: copy.title, body: `<form class="login" novalidate>
      <p>${copy.body}</p>${email}
      <input type="password" placeholder="Password" aria-label="Password" autocomplete="off">
      <div class="row"><label class="check"><input type="checkbox"><span>Remember Me</span></label><button type="button" data-step="forgot">Forgot password?</button></div>
      <button type="submit" class="btn btn-primary">Log In</button><span class="sr-only" role="status"></span>
      <div class="or">OR</div>
      <a class="btn btn-secondary" href="signup.html">Sign Up For An Account</a></form>` }),
    forgot: () => ({ title: COPY.forgot.title, prev: true, body: `<form class="login" novalidate><p>${COPY.forgot.body}</p>${email}<button type="submit" class="btn btn-primary">Send Reset Link</button></form>` }),
    sent: () => ({ title: COPY.sent.title, prev: true, body: `<div class="login"><p>${COPY.sent.body} ${copy.again || COPY.sent.again}</p><button type="button" class="btn btn-primary" data-step="login">Back to Log In</button></div>` })
  };
  let step = 'login', timer;
  const box = openDialog({ ...steps.login(), back, onClose: () => clearTimeout(timer) });
  /* Leaving the first step while it is logging in stops that login */
  const show = to => { clearTimeout(timer); timer = null; step = to; box.innerHTML = dialogHtml(steps[to]()); $('#dlg-title').focus({ preventScroll: true }); };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-step], [data-prev]');
    if (b) show(b.dataset.step || (step === 'sent' ? 'forgot' : 'login'));
  });
  box.addEventListener('submit', e => {
    e.preventDefault();
    if (step === 'forgot') return show('sent');
    if (timer) return;
    const go = $('[type=submit]', box);
    go.innerHTML = '<i class="spinner" aria-hidden="true"></i>Logging in';
    go.setAttribute('aria-disabled', 'true');
    go.focus({ preventScroll: true });
    $$('.login > input', box).forEach(i => { i.disabled = true; });
    $('[role=status]', box).textContent = 'Logging in';
    timer = setTimeout(() => {
      S.user = true; persist();
      closeDialog();
      drawPage(); focusOn(back);
      if (then) then();
    }, LOGIN_MS());
  });
}

/* ---------- Save to List ---------- */
const listNames = ids => {
  const [first, ...rest] = S.lists.filter(l => ids.includes(l.id)).map(l => l.name);
  return first + (rest.length ? ` + ${plural(rest.length, 'list')}` : '');
};
/* move: the product comes out of the bag, and the lists keep that many of it (PDP: leave it out).
   onSave({ added, removed, checked, kept }) runs once the lists are saved and shows the toast. kept: how many each removed list had. */
function openLists({ sku, move, back, onSave }) {
  if (!S.user) return openLogin(back, () => openLists({ sku, move, back, onSave }));
  const had = S.lists.filter(l => l.skus.includes(sku)).map(l => l.id), T = COPY.drawer;
  let pending = false, failed = false;
  const box = openDialog({
    drawer: true, title: T.title, back,
    onClose: () => { if (failed) closeToast(false); },
    body: `<div class="create">
        <div class="row"><p id="dlg-hint">${T.hint}</p><button type="button" class="btn btn-secondary" id="dlg-create">${icon('plus-24')}${T.create}</button></div>
        <div class="row" hidden><div class="field"><label class="float" for="dlg-name">${T.name}</label><div class="control"><input id="dlg-name" type="text" maxlength="40" placeholder="${T.name}" autocomplete="off" enterkeyhint="done" aria-describedby="dlg-name-error"></div></div><button type="button" class="discard" aria-label="${T.discard}">${icon('trash-24')}</button></div>
        <p class="name-error" id="dlg-name-error" role="alert"></p></div>
      <div class="area scroll">${move ? `<p class="notice">${icon('toast-info')}<span>${T.fromBag}</span></p>` : ''}
      <ul class="lists">${S.lists.map(l => `<li><label class="check"><input type="checkbox" value="${l.id}"${had.includes(l.id) ? ' checked' : ''}><span>${esc(l.name)}</span></label><small>${plural(l.other + l.skus.length, 'item')}</small></li>`).join('')}</ul></div>`,
    foot: `<button type="button" class="btn btn-secondary cancel" data-close>Cancel</button><button type="button" class="btn btn-primary" id="dlg-save">Save</button>`
  });
  const save = $('#dlg-save'), create = $('#dlg-create'), field = $('.field', box), name = $('#dlg-name');
  const [closed, naming] = $$('.create .row', box);
  const wanted = () => ({ ids: $$('.lists input:checked', box).map(i => i.value), name: name.value.trim() });
  const same = ids => ids.length === had.length && ids.every(id => had.includes(id));
  /* From the bag there must be somewhere to move the product to. On the product page something has to change. */
  const ready = () => {
    const w = wanted(), taken = w.name && S.lists.find(l => l.name.toLowerCase() === w.name.toLowerCase());
    $('#dlg-name-error').textContent = taken ? T.taken.replace('{name}', taken.name) : '';
    field.classList.toggle('error', !!taken);
    name.setAttribute('aria-invalid', !!taken);
    save.disabled = !!taken || !w.name && (move ? !w.ids.length : same(w.ids));
  };
  const nameList = on => { closed.hidden = on; naming.hidden = !on; name.value = ''; ready(); (on ? name : create).focus(); };
  create.onclick = () => nameList(true);
  $('.discard', box).onclick = () => nameList(false);
  name.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && !save.disabled) { e.preventDefault(); save.click(); } };
  box.oninput = ready; ready();

  const send = async want => {
    if (pending) return;
    const added = want.ids.filter(id => !had.includes(id)), removed = had.filter(id => !want.ids.includes(id));
    if (!move && !want.name && !added.length && !removed.length) return closeDialog();
    pending = true;
    const open = () => dialog && dialog.dim.contains(box);
    closeToast(false);
    save.setAttribute('aria-busy', 'true');
    try { await request(); } catch (e) {
      pending = false; failed = true;
      save.removeAttribute('aria-busy');
      if (move && open()) closeDialog(true), focusOn(back);
      /* With the drawer still open, Try Again sends what is checked now */
      return toast('error', COPY.errLists, { label: 'Try Again', run: () => { if (!open()) send(want); else if (!save.disabled) send(wanted()); } }, open() ? 'dlg-save' : back);
    }
    failed = false;
    if (want.name) {
      const l = { id: 'list-' + Date.now(), name: want.name, other: 0, skus: [], qty: {} };
      S.lists.push(l); sortLists(); added.push(l.id);
    }
    const kept = Object.fromEntries(removed.map(id => [id, listBy(id).qty[sku]]));
    added.forEach(id => setIn(id, sku, true, move)); removed.forEach(id => setIn(id, sku, false));
    confirmed[sku] = inList('favorites', sku);
    persist(); syncHearts();
    if (open()) closeDialog();
    onSave({ added, removed, kept, checked: S.lists.filter(l => l.skus.includes(sku)).map(l => l.id) });
  };
  save.onclick = () => send(wanted());
}
/* PDP: the toast after saving */
function savedToast(sku, { added, removed, kept }, back) {
  if (added.length) return toast('success', `Saved to ${listNames(added)}`, { label: 'View Lists', href: myLists() }, back);
  const undo = async () => {
    try { await request(); } catch (e) { return toast('error', removed.join() === 'favorites' ? COPY.errRestore : COPY.errLists, { label: 'Try Again', run: undo }, back); }
    removed.forEach(id => setIn(id, sku, true, kept[id]));
    confirmed[sku] = inList('favorites', sku);
    persist(); syncHearts();
  };
  toast('info', `Removed from ${listNames(removed)}`, { label: 'Undo', run: undo }, back);
}

/* ---------- Page frame ---------- */
/* Each page sets drawPage() to redraw what depends on the shopper or the bag. */
let drawPage = () => {};
function drawHeader() {
  document.body.classList.toggle('guest', !S.user); // shows .only-guest, hides .only-user
  $('#header').innerHTML = siteHeader({ user: S.user ? 'Jenny' : null, bag: S.user ? bagCount() : 0, links: { home: '../index.html', account: S.user ? myLists() : '#', quickOrder: myLists('quick-order'), bag: 'bag.html', 'Hair Care': 'plp.html' } });
}
$('#footer').innerHTML = siteFooter();
/* Log In in the header, on a tile and on the product page. Afterwards focus goes to what took the link's place: the account link or Add to Bag. */
let loginLinks = 0;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-login]');
  if (!b) return;
  e.preventDefault();
  b.id = b.id || 'login-' + ++loginLinks;
  const from = b.closest('.card, .pdp');
  openLogin(b.id, () => $(from ? '.add' : '#header [aria-label$="Account"]', from || document).focus({ preventScroll: true }), from ? COPY.loginBag : COPY.loginHeader);
});

/* There is no bag for guests: Cart asks for a login first */
const openBag = () => openLogin('site-bag', () => { location.href = 'bag.html'; }, COPY.loginBag);
document.addEventListener('click', e => { if (!S.user && e.target.closest('#site-bag')) { e.preventDefault(); openBag(); } });

/* Adds a line to the bag, or more of the same product */
function addToBag({ sku, name, detail, img, price }, qty = 1) {
  const line = S.bag.find(l => l.sku === sku);
  if (line) line.qty = Math.min(line.max, line.qty + qty);
  else S.bag.push({ id: 'line-' + Date.now(), sku, name, detail, img, price, was: 0, qty: Math.min(5, qty), max: 5, method: '2hd' });
  persist(); drawHeader();
}
function flashAdded(btn) {
  btn.textContent = 'Added';
  setTimeout(() => { btn.textContent = 'Add to Bag'; }, 1500);
}

/* ---------- Prototype controls (not part of the design) ---------- */
document.body.insertAdjacentHTML('beforeend', `<details class="proto"><summary>Prototype</summary><div>
  ${[['user', 'Shopper', 'Logged in', 'Guest'], ['fail', 'Saving', 'Works', 'Fails'], ['many', 'Lists', '4', '18'], ['slow', 'Login', 'Quick', '6 sec']].map(([k, label, a, b]) => `<fieldset><legend>${label}</legend>
    ${[a, b].map((t, i) => `<label><input type="radio" name="proto-${k}" data-proto="${k}" value="${i}"><span>${t}</span></label>`).join('')}</fieldset>`).join('')}
  <button type="button" class="btn btn-secondary">Reset sample data</button></div></details>`);
function drawProto() { ['user', 'fail', 'many', 'slow'].forEach(k => { const on = k === 'user' ? !S.user : S[k]; $$(`[data-proto=${k}]`)[on ? 1 : 0].checked = true; }); }
$('.proto').addEventListener('change', e => {
  const k = e.target.dataset.proto, on = e.target.value === '1';
  if (k === 'user') { S.user = !on; closeToast(); } else if (k === 'many') setMany(on); else S[k] = on;
  persist(); drawPage();
});
$('.proto button').onclick = () => { localStorage.removeItem(KEY); location.href = location.pathname + (query.get('p') ? '?p=' + encodeURIComponent(query.get('p')) : ''); };
