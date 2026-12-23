/* CosmoProf site header and footer. Styles are in ../css/site.css.
   siteHeader({ user, bag, links }) and siteFooter() return HTML. user is the shopper's first name, or null for a guest.
   Links and buttons that lead nowhere yet use href="#" and are ignored by the click handler below. */
const SITE = '../shared/icons/site/';
const icon = (name, w = 24, h = w) => `<img src="${SITE}${name}.svg" width="${w}" height="${h}" alt="">`;
const siteSearch = () => `<label class="site-search">${icon('search')}<span class="sr-only">Search</span><input type="search" placeholder="Search"></label>`;

function siteHeader({ user, bag, links = {} }) {
  const to = k => links[k] || '#';
  const address = (tone, img, k, v) => `<a class="site-address" href="#"><span class="k">${icon(img + '-' + tone)}${k}</span><span class="v">${v}</span></a>`;
  const addresses = tone => user
    ? address(tone, 'store', 'Your Store:', '123 Orange Blossom St') + icon('divider-' + tone, 1, 42.5) + address(tone, 'truck', 'Ship To:', '456 W Peachtree St')
    : '';
  const find = `<a class="site-find" href="#">${icon('store-light')}Find A Store</a>`;
  return `<div class="site-bar">
    <div class="left"><button type="button" class="site-menu" aria-label="Menu">${icon('menu', 32)}</button>
    <a class="site-logo" href="${to('home')}" aria-label="CosmoProf home">${icon('logo', 160.74, 26.874)}</a></div>
    ${siteSearch()}
    ${user ? `<div class="site-addresses">${addresses('light')}</div>` : find}
    <div class="site-actions">
      <a class="site-action" href="${to('account')}"${user ? '' : ' data-login'} aria-label="${user ? `Hi, ${user}! Account` : 'Log In'}"><span class="ic">${icon('user-filled', 32)}</span><span class="t">${user ? `Hi, <b>${user}!</b>` : 'Log In'}</span></a>
      <a class="site-action" href="${to('quickOrder')}" aria-label="Quick Order"><span class="ic">${icon('quick-order', 32)}</span><span class="t">Quick Order</span></a>
      <a class="site-action" id="site-bag" href="${to('bag')}" aria-label="Cart, ${bag} item${bag === 1 ? '' : 's'}"><span class="ic">${icon('bag-filled', 23.33, 26)}<span class="n">${bag}</span></span><span class="t">Cart</span></a>
    </div>
  </div>
  ${user ? `<div class="site-strip">${addresses('dark')}</div>` : ''}
  <div class="site-search-row">${siteSearch()}</div>
  <nav class="site-nav" aria-label="Departments">${['Hair Color', 'Hair Care', 'Tools & Appliances', 'Salon Essentials', 'Skin & Body', 'Nails', 'Barber', 'Last Chance', 'Brands']
    .map(n => `<a href="${to(n)}">${n.replace('&', '&amp;')}</a>`).join('')}</nav>`;
}

function siteFooter() {
  const col = (title, items) => `<h2>${title}</h2><ul>${items.map(i => `<li><a href="#">${i}</a></li>`).join('')}</ul>`;
  const img = (n, w, h, x, y) => `<img src="${SITE}appstore-${n}.svg" width="${w}" height="${h}" style="left:${x}px;top:${y}px" alt="">`;
  return `<div class="site-sections">
    <div class="site-stay">
      <div><h2>Stay Connected</h2><div class="site-social">${['Facebook', 'Instagram', 'X', 'TikTok', 'YouTube', 'Pinterest'].map(n => `<a href="#" aria-label="${n}">${icon('social-' + n.toLowerCase())}</a>`).join('')}</div></div>
      <div class="site-stores"><a class="site-gplay" href="#" aria-label="Get it on Google Play"><img src="../shared/img/site/google-play.png" alt=""></a>
        <a class="site-appstore" href="#" aria-label="Download on the App Store">${img(1, 119.664, 40, 0, 0)}${img(2, 17.717, 21.776, 9.97, 8.72)}${img(3, 75.061, 15.62, 34.43, 17.87)}${img(4, 69.144, 6.358, 35.67, 8.44)}</a></div>
      <form class="site-subscribe"><input type="email" aria-label="What's your email?" placeholder="What’s your email?" autocomplete="off"><button type="submit">Subscribe</button></form>
      <div class="site-card"><p>Open the <b>Cosmo Prof® Rewards Credit Card</b> today and receive $20 off a future $50 purchase.<sup>1</sup></p>
        <div class="art">${icon('card-hairline', 207, 175)}<img src="../shared/img/site/credit-card.png" alt=""></div></div>
    </div>
    <div>${col('Legal', ['Privacy Policy', 'Terms of Use', 'Texting Terms of Use', 'Professional Purchase Agreement', 'Your CA Privacy Rights &amp; Social<br>Responsibility', 'Your Privacy Choices', 'Cookie Settings', 'Accessibility Statement'])}</div>
    <div>${col('Help', ['Customer Service: 888-206-1192', 'Contact Us', 'Find Your Nearest Store', 'Request A Consultant', 'Cosmo Prof Digital Assistant', 'Safety Data Sheets'])}</div>
    <div>${col('About Cosmo Prof®', ['Manufacture Engagement', 'Real Estate Planning', 'Investor Relations', 'Cosmo Prof® Careers', 'Vendor Compliance Guide'])}${col('Account Services', ['Cosmo Prof® Member Card', 'Customer Service FAQ'])}</div>
  </div>
  <div class="site-foot"><span>Every Artist Needs An Ally.</span>${icon('logo-round', 54)}<span>2023 Beauty Systems Group LLC.</span></div>`;
}

document.addEventListener('click', e => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });
document.addEventListener('submit', e => { if (e.target.matches('.site-subscribe')) e.preventDefault(); });
