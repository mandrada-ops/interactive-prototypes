/* Favorites and Save to List · sample data and copy.
   Everything someone might want to reword or reseed lives in this file.
   Writing rules: always "Log in", always "CosmoProf" for the brand in copy, no em dashes. */

const PHOTO = n => `../shared/img/${n}.jpg`;
const SITE_IMG = n => `../shared/img/site/${n}.png`;

/* Shades: [code, name, swatch picture 1 to 9] */
const LEVELS = ['', 'Black', 'Dark Brown', 'Medium Brown', 'Light Brown', 'Light Natural Brown', 'Dark Natural Blonde', 'Medium Blonde', 'Light Blonde', 'Very Light Blonde', 'Lightest Blonde'];
const TONES = { N: 'Natural', A: 'Ash', G: 'Gold', R: 'Red', C: 'Copper', V: 'Violet', M: 'Mahogany', SM: 'Silver Metallic', P: 'Pearl', NA: 'Natural Ash', NG: 'Natural Gold', NB: 'Natural Beige', GV: 'Gold Violet', RV: 'Red Violet', CB: 'Copper Brown',
  B: 'Brown', BC: 'Brown Copper', BV: 'Brown Violet', HB: 'Honey Brown', NGV: 'Natural Gold Violet' };
const SWATCH = code => {
  const [, l, t] = code.match(/^(\d+)(\D+)$/);
  if (t === 'R' || t === 'RV') return 2;
  if (t === 'C' || t === 'CB') return 4;
  if (t === 'V' || t === 'BV' || t === 'GV') return +l === 10 ? 9 : 8;
  if (t === 'A' && l < 6) return 7;
  return [0, 1, 2, 2, 3, 4, 5, 6, 6, 6, 6][l];
};
const shade = (prefix, n) => code => {
  const [, l, t] = code.match(/^(\d+)(\D+)$/);
  return { sku: `${prefix}-${code}`, code, name: t === 'N' ? LEVELS[l] : `${LEVELS[l].replace('Natural ', '')} ${TONES[t]}`, img: SITE_IMG('shade-' + (n || SWATCH(code))) };
};
const range = (t, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${a + i}${t}`);

const CREME_SHADES = [...range('N', 1, 10), ...range('A', 4, 9), ...range('G', 4, 8), ...range('R', 4, 6), ...range('C', 5, 8), ...range('V', 5, 6), ...range('M', 4, 8), '10V', ...range('SM', 6, 8), '10P',
  ...['NA', 'NG', 'NB', 'GV', 'RV', 'CB'].flatMap(t => range(t, 4, 9))].map(shade('USA-CRM'));

/* PDP shade rows, by level */
const LAST_ROWS = [['1B', '1BC', '1BV', '1G', '1GV', '1HB', '1N', '1NGV', '1R'], ['2B', '2BC', '2BV', '2HB'], ['3A', '3NGV'], ['4A', '4B', '4BC', '4BV', '4G', '4GV', '4HB', '4N', '4NGV', '4R'], ['5B', '5BC', '5BV', '5GV', '5HB'], ['6A', '6B', '6G', '6N', '6NGV'], ['7A', '7G', '7N'], ['8A', '8G', '8N']];
const LAST_IMG = [0, 1, 2, 8, 9, 3, 5, 6, 6];
const LAST_SHADES = LAST_ROWS.flatMap((r, i) => r.map(shade('USA-LAST', LAST_IMG[i + 1])));
LAST_SHADES[1].name = 'Dark Black';
LAST_SHADES.forEach((s, i) => { s.item = 'USA-' + (485278 + i); });

/* Products. shades or sizes make it a master product: only its variants can be saved, on the product page. */
const PRODUCTS = [
  { sku: 'creme', brand: 'Kenra Professional', name: 'Permanent Coloring Creme', price: [7.60, 19.30], img: SITE_IMG('color-charm'), rating: 5, reviews: 97, offers: 2, badge: 'New Year Sale', strip: '6-Day Sale', shades: CREME_SHADES },
  { sku: 'colorlast', brand: 'Biolage', line: 'ColorLast', name: 'ColorLast Shampoo for Color-Treated Hair', price: [9.20], bulk: 8.28, img: SITE_IMG('colorlast-main'), gallery: ['main', '2', '3'].map(n => SITE_IMG('colorlast-' + n)),
    code: 'USA-M-805112', upc: '884486531117', rating: 4.7, reviews: 580, offers: 1, badge: 'New Year Sale', strip: '6-Day Sale', shades: LAST_SHADES },
  { sku: 'teatree', brand: 'Paul Mitchell', name: 'Tea Tree Special Shampoo', price: [13.99, 46.99], img: PHOTO('573242'), rating: 5, reviews: 214, offers: 1, strip: '6-Day Sale',
    sizes: [['10.14 fl oz', 13.99], ['16.9 fl oz', 21.49], ['33.8 fl oz', 46.99]].map(([name, price], i) => ({ sku: `USA-21050${i}`, name, price })) },
  ...[
    ['USA-045020', 'Olaplex', 'No. 4 Bond Maintenance Shampoo', 30, '040612', 5, 412],
    ['USA-045030', 'Olaplex', 'No. 5 Bond Maintenance Conditioner', 30, '040613', 5, 388],
    ['USA-305110', 'Kenra Professional', 'Moisturizing Shampoo', 13.25, '036027', 4.5, 86],
    ['USA-049301', 'Virtue', 'Recovery Shampoo', 22, '049301', 5, 64],
    ['USA-049302', 'Virtue', 'Recovery Conditioner', 24, '049302', 5, 51],
    ['USA-045003', 'Olaplex', 'No. 3 Hair Perfector', 20.16, '045007', 5, 903],
    ['USA-777104', 'Malibu C', 'Blondes Wellness Remedy', 24.59, '777104', 5, 142],
    ['USA-210510', 'Paul Mitchell', 'Tea Tree Special Conditioner', 14.99, '573258', 5, 187],
    ['USA-639202', 'CHI', 'Luxury Black Seed Gentle Cleansing Shampoo', 9.49, '639202', 4, 39],
    ['USA-338400', 'Framesi', 'Morphosis Repair Rich Treatment', 29.50, '036550', 4, 27],
    ['USA-777110', 'Malibu C', 'Hard Water Wellness Remedy', 24.59, '777108', 5, 230],
    ['USA-049310', 'Virtue', 'Restorative Treatment Mask', 48, '049311', 5, 73],
    ['USA-305020', 'Kenra Professional', 'Volume Spray 25', 16.50, '711118', 4.5, 655],
    ['USA-045006', 'Olaplex', 'No. 6 Bond Smoother', 30, '007745', 4, 301],
    ['USA-338313', 'Framesi', 'Color Lover Curl Define Conditioner', 23.59, '338312', 4, 18],
    ['USA-639210', 'CHI', 'Luxury Black Seed Moisture Replenish Conditioner', 9.49, '639204', 4, 33],
    ['USA-777200', 'Malibu C', 'Un-Do-Goo Shampoo', 18.99, '777256', 4.5, 119],
    ['USA-639300', 'CHI', '44 Iron Guard Thermal Protection Spray', 13.99, '636075', 4.5, 540],
    ['USA-210620', 'Paul Mitchell', 'Super Clean Extra Hairspray', 15.49, '046577', 4, 96],
    ['USA-777106', 'Malibu C', 'Scalp Therapy Treatment', 27.99, '777106', 5, 58],
    ['USA-039129', 'GIBS Grooming', 'Styling Texture Powder', 6.30, '039129', 4, 22]
  ].map(([sku, brand, name, price, img, rating, reviews], i) => ({ sku, brand, name, price: [price], img: PHOTO(img), rating, reviews, offers: i % 3 ? 0 : 1, badge: i % 4 ? '' : 'New Year Sale', strip: i % 5 ? '' : '6-Day Sale' }))
];
/* Load More needs 270 products: the standard ones repeat in other sizes, each with its own SKU. */
const RESULTS = 270, PAGE = 24;
const PACKS = ['Travel Size', 'Liter', 'Refill', 'Duo', 'Value Size', 'Gallon', 'Mini', 'Salon Size', '3 Pack', '6 Pack', '12 Pack', 'Half Gallon'];
const LISTING = PRODUCTS.slice();
for (let i = 0; LISTING.length < RESULTS; i++) {
  const plain = PRODUCTS.slice(3), p = plain[i % plain.length], k = Math.floor(i / plain.length);
  LISTING.push({ ...p, sku: `${p.sku}-${k + 1}`, name: `${p.name}, ${PACKS[k]}`, badge: '' });
}
const productBy = sku => LISTING.find(p => p.sku === sku);

/* What is already saved before the shopper does anything. Every list also holds `other` products that are not in this prototype.
   qty is how many of a product a list keeps: a line moved out of the bag keeps its quantity. */
const SAMPLE = {
  lists: [
    { id: 'favorites', name: 'Favorites', other: 16, skus: ['USA-045020', 'USA-484751'], qty: {} },
    { id: 'quick-order', name: 'Quick Order', other: 24, skus: [], qty: {} },
    { id: 'backbar', name: 'Backbar Essentials', other: 10, skus: ['USA-LAST-1BC', 'USA-484751'], qty: {} },
    { id: 'color-restock', name: 'Color Restock', other: 8, skus: [], qty: {} }
  ],
  /* Added when the prototype control is set to 18 lists */
  moreLists: [['Monthly Stock', 32], ['Salon Retail Shelf', 18], ['Color Bar Booth 2', 41], ['Weekly Reorder', 12], ['Holiday Promos', 6], ['Extensions Supplies', 9], ['Nail Station', 15], ['Backup Color', 27], ['Client Requests', 4], ['Shampoo Bowl', 11],
    ['Retail Endcap', 7], ['Spring Launch', 19], ['Education Kits', 3], ['Front Desk', 5]]
    .map(([name, other]) => ({ id: name.toLowerCase().replace(/\W+/g, '-'), name, other, skus: [], qty: {}, extra: true })),
  bag: [['USA-484751', 'Ice-Irise'], ['USA-484762', 'Rose Gold'], ['USA-484770', 'Wild Orchid']]
    .map(([sku, color], i) => ({ id: 'line-' + (i + 1), sku, name: 'ChromaSilk VIVIDS Semi-Permanent Color', detail: 'Color: ' + color, img: SITE_IMG('vivids'), price: 9, was: 10, qty: 1, max: 5, method: '2hd' })),
  tip: 0.2,
  offers: ['february', 'missu']
};

const METHODS = {
  '2hd': { name: '2-Hour Delivery', tile: '2-hr Delivery', icon: 'two-hour' },
  pickup: { name: 'Pickup', tile: 'Pickup', icon: 'pickup' },
  ship: { name: 'Shipping', tile: 'Shipping', icon: 'shipping' }
};

const COPY = {
  drawer: { title: 'Save to List', hint: 'Lists this product is already in are checked.', fromBag: 'Saving to a List will remove this item from your Bag.', create: 'Create List', name: 'List name', discard: 'Discard new list',
    taken: 'You already have a list named "{name}". Try a different name.' },
  loginHeader: { title: 'Log In', body: 'Enter your email and password to login.' },
  loginBag: { title: 'Log in to use your bag', body: 'Log in to your CosmoProf account to add products to your bag and check out.' },
  login: { title: 'Log in to save products', body: 'Log in to your CosmoProf account to add products to Favorites and your lists. We will save this product once you are logged in.', again: 'Then come back and log in to save this product.' },
  forgot: { title: 'Reset your password', body: 'Enter the email on your CosmoProf account and we will send you a link to reset your password.' },
  /* The login's own `again` follows the body: saving a product is only mentioned when that is what the shopper was doing */
  sent: { title: 'Check your email', body: 'If there is a CosmoProf account for that email, we sent a link to reset your password. It can take a few minutes to arrive.', again: 'Then come back and log in.' },
  added: 'Added to Favorites', removed: 'Removed from Favorites',
  errAdd: "Couldn't add to Favorites", errRemove: "Couldn't remove from Favorites", errRestore: "Couldn't restore to Favorites", errLists: "Couldn't save to your lists",
  errBag: "Couldn't restore to your bag"
};
