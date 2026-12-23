/* Product page. ?p= opens another product from the listing. The heart and Save to List act on the selected shade or size. */
const P = productBy(query.get('p')) || productBy('colorlast');
const variants = P.shades || P.sizes || [P];
let sel = variants.find(v => v.sku === query.get('v')) || variants[P.sku === 'colorlast' ? 1 : 0];
let view = 'grid', find = '', photo = 0;
const qty = { [sel.sku]: 1 };
/* The design shows six thumbnails from three pictures */
const photos = P.gallery ? [0, 1, 2, 1, 0, 2].map(i => P.gallery[i]) : [P.img];
const price = () => sel.price && !P.shades ? (Array.isArray(sel.price) ? sel.price[0] : sel.price) : P.price[0];

/* Guests cannot set a quantity: the one beside the shade shows 0, switched off */
const stepper = () => !S.user ? `<div class="stepper" aria-disabled="true"><button type="button" disabled aria-label="Decrease quantity">${icon('minus-16', 16)}</button><output>0</output><button type="button" disabled aria-label="Increase quantity">${icon('plus-16', 16)}</button></div>` : `<div class="stepper"><button type="button" data-step="-1" aria-label="Decrease quantity"${qty[sel.sku] <= 1 ? ' disabled' : ''}>${icon('minus-16', 16)}</button>
  <output aria-live="polite">${qty[sel.sku]}</output><button type="button" data-step="1" aria-label="Increase quantity">${icon('plus-16', 16)}</button></div>`;
const drawHeart = () => heart({ key: 'pdp', name: P.name, sku: sel.sku });

function shadeList() {
  const f = find.trim().toLowerCase(), hit = P.shades.filter(s => !f || `${s.code} ${s.name} ${s.item || s.sku}`.toLowerCase().includes(f));
  if (!hit.length) return '<p class="none">No shades match your search.</p>';
  if (view === 'list') return hit.map(s => `<button type="button" class="shade-row" data-shade="${s.sku}" aria-pressed="${s === sel}"><span class="dot" style="background-image:url('${s.img}')"></span><span class="t">${esc(s.code + ' ' + s.name)}<small>${s.item || s.sku}</small></span></button>`).join('');
  const levels = [...new Set(hit.map(s => parseInt(s.code)))].sort((a, b) => a - b);
  return levels.map(l => `<div class="level"><span>${String(l).padStart(2, '0')}</span><div>${hit.filter(s => parseInt(s.code) === l).map(s =>
    `<label class="sw"><input type="radio" name="shade" data-shade="${s.sku}"${s === sel ? ' checked' : ''} aria-label="${esc(s.code + ' ' + s.name)}"><b>${s.code}</b><i style="background-image:url('${s.img}')">${S.user && qty[s.sku] || ''}</i></label>`).join('')}</div></div>`).join('');
}
const now = () => `<span class="dot" style="background-image:url('${sel.img}')"></span><span class="t">${esc(sel.code + ' ' + sel.name)}<small>${sel.item || sel.sku}</small></span>${stepper()}`;

function stars(n) {
  const full = Math.floor(n);
  return `<span class="stars" role="img" aria-label="${n} out of 5 stars">${icon('star-16', 16).repeat(full)}${n > full ? `<span class="half">${icon('star-half-16', 14, 14.667)}</span>` : ''}</span>`;
}

function draw() {
  $('#app').innerHTML = `<div class="pdp"><nav class="crumbs" aria-label="Breadcrumb"><a href="plp.html">Haircare</a>${icon('chevron-right-12', 12)}<a href="plp.html">Shampoo</a></nav>
  <div class="pdp-grid">
    <div class="head">
      <p class="brand">${P.line ? `<a href="#">${P.line}</a> by ` : ''}<a href="#">${esc(P.brand)}</a></p>
      <h1>${esc(P.name)}</h1><span id="pdp-heart">${drawHeart()}</span>
      <div class="meta"><div class="codes"><span>SKU#:${P.code || (variants.length > 1 ? sel.sku : P.sku)}</span>${P.upc ? `<span>UPC#:${P.upc}</span>` : ''}</div>
        <div class="rating">${stars(P.rating)}<span>${P.rating.toFixed(1)} (<a href="#">${P.reviews}</a>) <a href="#">Write a Review</a></span></div></div>
    </div>
    <div class="gallery"><div class="main-img"><img src="${photos[0]}" alt="${esc(P.name)}"></div>
      ${photos.length > 1 ? `<div class="thumbs"><button type="button" class="round prev" data-photo="-1" aria-label="Previous picture">${icon('arrow-left')}</button><ul>${photos.map((s, i) => `<li><button type="button" data-thumb="${i}" aria-label="Picture ${i + 1}"><img src="${s}" alt=""></button></li>`).join('')}</ul><button type="button" class="round next" data-photo="1" aria-label="Next picture">${icon('arrow-right')}</button></div>
      <div class="dots">${photos.map((s, i) => `<button type="button" data-thumb="${i}" aria-label="Picture ${i + 1}"></button>`).join('')}</div>` : ''}</div>
    <div class="details">
      ${P.offers ? `<span class="offer">${icon('tag-blue', 16)}Offers Available <b>${P.offers}</b></span>` : ''}
      <div class="pricing only-user"></div>
      ${P.shades ? `<section class="shades" aria-label="Shades"><div class="shade-find"><label>${icon('search')}<span class="sr-only">Search shades</span><input type="search" id="shade-find" placeholder="Search by SKU or Name" autocomplete="off"></label>
        <button type="button" class="view" data-view="list"><span class="g">${icon('list-bullet', 18.335, 2.5).repeat(3)}</span>List</button><button type="button" class="view" data-view="grid"><span class="grid-ic">${icon('grid-light')}</span>Grid</button></div>
        <div class="now"></div><div class="levels"></div></section>` : ''}
      ${P.sizes ? `<fieldset class="size-box"><legend class="sr-only">Size</legend>${P.sizes.map(s => `<label><input type="radio" name="size" data-shade="${s.sku}"${s === sel ? ' checked' : ''}><span>${s.name}</span></label>`).join('')}</fieldset>` : ''}
      <div class="cta">${P.shades ? '' : '<span id="step" class="only-user"></span>'}<button type="button" class="btn btn-primary add only-user">Add to Bag</button><button type="button" class="btn btn-primary login-shop only-guest" data-login>Log in or Register to Shop</button>
        <button type="button" class="btn btn-secondary save" id="save-pdp" aria-haspopup="dialog">${icon('bookmark-24')}<span>Save to List</span></button></div>
      <div class="tiles" role="radiogroup" aria-label="Fulfillment">${['ship', 'pickup', '2hd'].map((m, i) => `<button type="button" class="tile-opt" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}">${icon(METHODS[m].icon + '-24')}<span class="tick">${icon('check-filled')}</span><span>${METHODS[m].tile}</span><em>Available</em></button>`).join('')}</div>
      <div class="ship-to only-user"><b>Ship to:</b><span>3001 Colorado Boulevard</span><a href="#">Change Address</a></div>
    </div>
  </div></div>`;
  drawPhoto(); drawShades(); drawSel();
}
function drawPhoto() {
  $('.main-img img').src = photos[photo];
  $$('[data-thumb]').forEach(b => +b.dataset.thumb === photo ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}
function drawShades() {
  if (!P.shades) return;
  $('.levels').innerHTML = shadeList();
  $$('.view').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
}
/* Everything that depends on the selected shade or size, including which product the heart stands for */
function drawSel() {
  $('.pricing').innerHTML = P.bulk ? `<b>Buy 6 and Save</b><div>Buy 1 <b>${money(P.price[0])} ea</b></div><div>Buy 6+ <b class="sale">${money(P.bulk)} ea</b></div>` : `<b>${money(price())}</b>`;
  /* Shades set their quantity in the color selector. Sizes have none of their own, so it sits beside Add to Bag. */
  if (P.shades) $('.now').innerHTML = now(); else $('#step').innerHTML = stepper();
  $('#pdp-heart').innerHTML = drawHeart();
  if (!P.code) $('.codes span').textContent = 'SKU#:' + sel.sku;
  syncHearts();
}
function select(sku) {
  sel = variants.find(v => v.sku === sku);
  qty[sku] = qty[sku] || 1;
  $$('.sw input').forEach(i => { const s = i.dataset.shade; $('i', i.parentNode).textContent = S.user && s === sku ? qty[s] : ''; });
  $$('.shade-row').forEach(b => b.setAttribute('aria-pressed', b.dataset.shade === sku));
  drawSel();
}

$('#app').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.thumb) { photo = +b.dataset.thumb; drawPhoto(); }
  if (b.dataset.photo) { photo = (photo + +b.dataset.photo + photos.length) % photos.length; drawPhoto(); const t = $(`.thumbs [data-thumb="${photo}"]`), ul = $('.thumbs ul'); ul.scrollLeft = t.offsetLeft - ul.clientWidth / 2; }
  if (b.dataset.view) { view = b.dataset.view; drawShades(); }
  if (b.classList.contains('shade-row')) select(b.dataset.shade);
  if (b.dataset.step) {
    const inRow = !!b.closest('.now');
    qty[sel.sku] = Math.max(1, qty[sel.sku] + +b.dataset.step);
    select(sel.sku);
    const again = $(`${inRow ? '.now' : '#step'} [data-step="${b.dataset.step}"]`);
    (again.disabled ? $(`${inRow ? '.now' : '#step'} [data-step="1"]`) : again).focus();
  }
  if (b.classList.contains('add')) { addToBag({ sku: sel.sku, name: P.name, detail: P.shades ? `Color: ${sel.code} ${sel.name}` : P.sizes ? `Size: ${sel.name}` : P.brand, img: P.img, price: price() }, qty[sel.sku]); flashAdded(b); }
  if (b.id === 'save-pdp') { const sku = sel.sku; openLists({ sku, back: 'save-pdp', onSave: r => savedToast(sku, r, 'save-pdp') }); }
  if (b.classList.contains('tile-opt')) pickTile(b);
});
function pickTile(b) { $$('.tile-opt').forEach(t => { t.setAttribute('aria-checked', t === b); t.tabIndex = t === b ? 0 : -1; }); b.focus(); }
$('#app').addEventListener('keydown', e => {
  const t = e.target.closest('.tile-opt'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (t && d) { e.preventDefault(); const all = $$('.tile-opt'); pickTile(all[(all.indexOf(t) + d + 3) % 3]); }
});
$('#app').addEventListener('change', e => { if (e.target.dataset.shade) select(e.target.dataset.shade); });
$('#app').addEventListener('input', e => { if (e.target.id === 'shade-find') { find = e.target.value; drawShades(); } });

/* Guests: no price, quantity or Add to Bag, and delivery options are only listed. */
drawPage = () => {
  drawHeader(); drawProto(); select(sel.sku);
  const tiles = $$('.tile-opt'), on = tiles.find(t => t.getAttribute('aria-checked') === 'true') || tiles[0];
  tiles.forEach(t => { t.disabled = !S.user; t.setAttribute('aria-checked', S.user && t === on); });
};
document.title = P.name + ' · Favorites and Save to List prototype';
draw(); drawPage();
