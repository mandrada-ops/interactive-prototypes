/* Listing page. Products in several shades or sizes have no heart: shoppers pick one on the product page and save it there. */
let shown = PAGE, sort = 'popular';
const SORTS = { popular: ['Most Popular', () => 0], low: ['Price Low', (a, b) => a.price[0] - b.price[0]], high: ['Price High', (a, b) => b.price[0] - a.price[0]], rated: ['Top Rated', (a, b) => b.rating - a.rating] };
const PILLS = ['All', 'Cyber Monday Color Deals', 'Chemical Services', 'Developers', 'Permanent', 'Demi-Permanent', 'Foil', 'Bleach & Lighteners', 'Color Correcting & Removers'];

function card(p) {
  const many = p.shades || p.sizes, url = `pdp.html?p=${encodeURIComponent(p.sku)}`;
  const options = p.shades ? `<div class="options">${[1, 9, 5].map(n => `<i style="background-image:url('${SITE_IMG('shade-' + n)}')"></i>`).join('')}<span>${p.shades.length} Colors</span></div>`
    : p.sizes ? `<div class="options"><span>${p.sizes.length} Sizes Available</span></div>` : '';
  return `<li class="card">
    ${p.badge ? `<span class="badge">${p.badge}${icon('badge-fold', 4)}</span>` : ''}${many ? '' : heart({ key: p.sku, name: p.name, sku: p.sku })}
    <a class="pic" href="${url}" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" loading="lazy">${p.strip ? `<span class="strip">${p.strip}</span>` : ''}</a>
    <div class="info"><span class="brand">${esc(p.brand)}</span><h2><a href="${url}">${esc(p.name)}</a></h2>
      <div class="stars"><span class="sr-only">${p.rating} out of 5 stars, ${p.reviews} reviews</span><span aria-hidden="true" class="stars">${icon('star-12', 12).repeat(Math.round(p.rating))}${p.rating.toFixed(1)} (${p.reviews})</span></div>
      ${options}${p.offers ? `<div class="deal">${icon('tag-red', 16)}Offers Available<b>${p.offers}</b></div>` : ''}
      <p class="buy only-guest"><a href="#" data-login>Log in</a> or <a href="#" data-login>Register</a> to buy</p>
      <span class="price only-user">${p.price.map(money).join(' - ')}</span>
      ${many ? `<a class="btn btn-secondary add only-user" href="${url}" aria-label="Add ${esc(p.name)} to bag: choose ${p.shades ? 'a shade' : 'a size'}">Add to Bag</a>` : `<button type="button" class="btn btn-secondary add only-user" data-add="${esc(p.sku)}" aria-label="Add ${esc(p.name)} to bag">Add to Bag</button>`}</div></li>`;
}
const sorted = () => sort === 'popular' ? LISTING : LISTING.slice().sort(SORTS[sort][1]);

function draw() {
  $('#app').innerHTML = `<div class="plp"><img class="banner" src="${SITE_IMG('kenra-banner')}" alt="25% off Kenra. Select hair care, color and more. Quality care clients trust.">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="plp.html" aria-current="page">Hair Care</a></nav>
    <div class="title"><h1>Hair Care</h1><span>${RESULTS} Results</span></div>
    <div class="filters"><label class="sort"><span>Sort By</span><select id="sort">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select>${icon('chevron-down-16', 16)}</label>
      ${['pickup', '2hd', 'ship'].map(m => `<button type="button" class="btn btn-secondary" data-toggle aria-pressed="false">${icon(METHODS[m].icon + '-24')}${METHODS[m].tile}</button>`).join('')}
      <button type="button" class="btn btn-secondary icon-only">${icon('filter', 21.913)}<span>Filter</span></button></div>
    <div class="pills"><button type="button" class="go" data-go="-1" aria-label="Previous categories">${icon('pill-arrow')}</button><div class="run">${PILLS.map(t => `<a href="#">${esc(t)}</a>`).join('')}</div><button type="button" class="go next" data-go="1" aria-label="Next categories">${icon('pill-arrow')}</button></div>
    <div class="selected"><span>Selected Filters</span><span class="chip pill">Hair Care<button type="button" class="x" data-clear aria-label="Remove Hair Care filter">${icon('close-16', 16)}</button></span><button type="button" class="clear" data-clear>Clear All</button></div>
    <ul class="grid"></ul><div class="more" id="more"></div></div>`;
  grid();
}
function grid(from = 0) {
  const html = sorted().slice(from, shown).map(card).join('');
  from ? $('.grid').insertAdjacentHTML('beforeend', html) : $('.grid').innerHTML = html;
  const left = RESULTS - shown;
  $('#more').innerHTML = `<p role="status">Showing ${shown} of ${RESULTS} Products</p><progress value="${shown}" max="${RESULTS}" aria-hidden="true"></progress>${left > 0 ? `<button type="button" class="btn btn-secondary" data-more>LOAD ${Math.min(PAGE, left)} MORE</button>` : ''}`;
  syncHearts();
}
$('#app').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if ('more' in b.dataset) { const from = shown; shown = Math.min(RESULTS, shown + PAGE); grid(from); $$('.card h2 a')[from].focus({ preventScroll: true }); }
  if (b.dataset.add) { const p = productBy(b.dataset.add); addToBag({ sku: p.sku, name: p.name, detail: p.brand, img: p.img, price: p.price[0] }); flashAdded(b); }
  if ('toggle' in b.dataset) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  if (b.dataset.go) $('.pills .run').scrollBy({ left: 300 * b.dataset.go, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if ('clear' in b.dataset) { $('.selected').remove(); $('#sort').focus({ preventScroll: true }); }
});
$('#app').addEventListener('change', e => { if (e.target.id === 'sort') { sort = e.target.value; grid(); } });

drawPage = () => { drawHeader(); syncHearts(); drawProto(); };
draw(); drawPage();
/* The bag sends guests here to log in */
if (query.has('login')) { history.replaceState(null, '', 'plp.html'); if (!S.user) openBag(); }
