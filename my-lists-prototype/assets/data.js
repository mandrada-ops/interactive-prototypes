/* My Lists mobile prototype · seed data and copy.
   Everything a stakeholder might want to reword or reseed lives in this file.
   Writing rule: no em dashes in copy. White-label build: the store name is "Beauty Pro". */

/* Catalog row: [sku, brand, name, meta, price, outOfStock, type, productLine, benefit, color, rating] */
const CATALOG_ROWS = [
  ['USA-486160','Schwarzkopf Professional','IGORA Royal Permanent Color Creme','4-00 · 60 ml',9.20,0,'Permanent Color','IGORA Royal','Gray Coverage','Brown',5],
  ['USA-486113','Schwarzkopf Professional','IGORA Royal Permanent Color Creme','4-13 · 60 ml',9.20,0,'Permanent Color','IGORA Royal','Gray Coverage','Brown',5],
  ['USA-486146','Schwarzkopf Professional','IGORA Royal Permanent Color Creme','4-6 · 60 ml',9.20,0,'Permanent Color','IGORA Royal','Gray Coverage','Brown',5],
  ['USA-486170','Schwarzkopf Professional','IGORA Royal Permanent Color Creme','7-0 · 60 ml',9.20,0,'Permanent Color','IGORA Royal','Gray Coverage','Blonde',5],
  ['USA-486900','Schwarzkopf Professional','IGORA Vibrance 9.5-1 Cendré Toner','60 ml',10.25,0,'Demi-Permanent Color','IGORA Vibrance','Toning','Blonde',4],
  ['USA-486950','Schwarzkopf Professional','IGORA Royal Oil Developer 20 Vol','33.8 fl oz',15.75,0,'Developer','IGORA Royal','','',4],
  ['USA-486161','Schwarzkopf Professional','IGORA Royal Permanent Color Creme','5-0 · 60 ml',9.20,0,'Permanent Color','IGORA Royal','Gray Coverage','Brown',5],
  ['USA-049301','Virtue','Recovery Shampoo','8 fl oz',22.00,0,'Shampoo','Recovery','Repair','',5],
  ['USA-049302','Virtue','Recovery Conditioner','8 fl oz',24.00,0,'Conditioner','Recovery','Repair','',5],
  ['USA-049310','Virtue','Restorative Treatment Mask','5 oz',48.00,0,'Treatment','Recovery','Repair','',5],
  ['USA-819886','Wella','Koleston Perfect 8/03 Light Blonde Natural Gold','2 oz',12.26,0,'Permanent Color','Koleston Perfect','Gray Coverage','Blonde',4],
  ['USA-819881','Wella','Koleston Perfect 8/1 Light Ash Blonde','2 oz',12.26,0,'Permanent Color','Koleston Perfect','Gray Coverage','Blonde',4],
  ['USA-819887','Wella','Koleston Perfect 9/03 Very Light Blonde Natural Gold','2 oz',12.26,0,'Permanent Color','Koleston Perfect','Gray Coverage','Blonde',4],
  ['USA-819843','Wella','Koleston Perfect 8/43 Light Red Gold Blonde','2 oz',12.26,1,'Permanent Color','Koleston Perfect','Gray Coverage','Red',4],
  ['USA-819900','Wella','Welloxon Perfect 20 Vol Developer','33.8 fl oz',14.20,0,'Developer','Koleston Perfect','','',4],
  ['USA-820110','Wella','Blondor Multi Blonde Lightening Powder','800 g',46.50,0,'Lightener','Blondor','Lift','',5],
  ['USA-045020','Olaplex','No. 4 Bond Maintenance Shampoo','8.5 fl oz',12.26,0,'Shampoo','Bond Maintenance','Repair','',5],
  ['USA-045030','Olaplex','No. 5 Bond Maintenance Conditioner','8.5 fl oz',12.26,0,'Conditioner','Bond Maintenance','Repair','',5],
  ['USA-045003','Olaplex','No. 3 Hair Perfector','3.3 fl oz',20.16,0,'Treatment','Bond Maintenance','Repair','',5],
  ['USA-045006','Olaplex','No. 6 Bond Smoother','3.3 fl oz',30.00,0,'Styling','Bond Maintenance','Smoothing','',4],
  ['USA-039129','GIBS Grooming','Styling Texture Powder','1 oz',6.30,1,'Styling','Grooming','Volume','',4],
  ['USA-338313','Framesi','Color Lover Curl Define Conditioner','1 L',23.59,0,'Conditioner','Color Lover','Color Protect','',4],
  ['USA-015601','Framesi','FramColor 2001 10.00 Ultra Light Blonde','2 fl oz',10.69,0,'Permanent Color','FramColor 2001','Gray Coverage','Blonde',4],
  ['USA-015602','Framesi','FramColor 2001 9.00 Very Light Blonde','2 fl oz',10.69,0,'Permanent Color','FramColor 2001','Gray Coverage','Blonde',4],
  ['USA-338400','Framesi','Morphosis Repair Rich Treatment','6.8 fl oz',29.50,0,'Treatment','Morphosis','Repair','',4],
  ['USA-777104','Malibu C','Blondes Wellness Remedy 12 Piece Box','12 ct',24.59,0,'Treatment','Wellness Remedy','Brightening','',5],
  ['USA-777106','Malibu C','Scalp Therapy Treatment Box','12 ct',27.99,0,'Treatment','Wellness Remedy','Scalp Care','',5],
  ['USA-777110','Malibu C','Hard Water Wellness Remedy 12 Piece Box','12 ct',24.59,0,'Treatment','Wellness Remedy','Clarifying','',5],
  ['USA-777200','Malibu C','Un-Do-Goo Shampoo','9 fl oz',18.99,0,'Shampoo','Un-Do-Goo','Clarifying','',4],
  ['USA-639202','CHI','Luxury Black Seed Gentle Cleansing Shampoo','12 fl oz',9.49,1,'Shampoo','Luxury Black Seed','Hydration','',4],
  ['USA-639210','CHI','Luxury Black Seed Moisture Replenish Conditioner','12 fl oz',9.49,0,'Conditioner','Luxury Black Seed','Hydration','',4],
  ['USA-639300','CHI','44 Iron Guard Thermal Protection Spray','6 fl oz',13.99,0,'Styling','Iron Guard','Heat Protection','',4],
  ['USA-031483','Gamma+','X-Pro Steel Wide Blade & DLC Cutting Blade Set','1 set',24.98,0,'Tools','X-Pro','','',5],
  ['USA-040161','Matrix','SoColor Sync 1A Ash','1A · 3 oz',9.75,0,'Demi-Permanent Color','SoColor Sync','Toning','Black',4],
  ['USA-040170','Matrix','SoColor Sync 8N Light Blonde','8N · 3 oz',9.75,0,'Demi-Permanent Color','SoColor Sync','Toning','Blonde',4],
  ['USA-040190','Matrix','SoColor Pre-Bonded Developer 20 Vol','32 fl oz',13.50,0,'Developer','SoColor','','',4],
  ['USA-210500','Paul Mitchell','Tea Tree Special Shampoo','10.14 fl oz',13.99,0,'Shampoo','Tea Tree','Scalp Care','',5],
  ['USA-210510','Paul Mitchell','Tea Tree Special Conditioner','10.14 fl oz',14.99,0,'Conditioner','Tea Tree','Scalp Care','',5],
  ['USA-210620','Paul Mitchell','Super Clean Extra Hairspray','9.5 oz',15.49,0,'Styling','Finishing','Hold','',4],
  ['USA-305020','Kenra Professional','Volume Spray 25','10 oz',16.50,0,'Styling','Volume','Hold','',4],
  ['USA-305110','Kenra Professional','Moisturizing Shampoo','10.1 fl oz',13.25,0,'Shampoo','Moisturizing','Hydration','',4],
  ['USA-501020','BaBylissPRO','Nano Titanium Flat Iron','1 in',129.99,0,'Tools','Nano Titanium','','',5],
  ['USA-501300','BaBylissPRO','Rapido Hair Dryer','2000 W',149.99,1,'Tools','Rapido','','',5]
];

const DATA = {
  bagCount: 3,

  catalog: Object.fromEntries(CATALOG_ROWS.map(([sku, brand, name, meta, price, oos, type, line, benefit, color, rating]) =>
    [sku, { sku, brand, name, meta, price, oos: !!oos, type, line, benefit, color, rating }])),

  /* Production error cases for Bulk Add and Upload. Use these exactly. */
  errors: {
    'USA-4860': 'Item is not currently available in your location.',
    'USA-999999': 'The SKU/UPC is not valid. Update with a valid SKU/UPC.'
  },
  invalidMessage: 'The SKU/UPC is not valid. Update with a valid SKU/UPC.',

  /* List item tuple: [sku, qty, selected]. Items start unselected. Order in the array = most recently added first.
     Favorites is a real list: a heart is filled when the SKU is in it. */
  lists: [
    { id:'quick-order', name:'Quick Order', isDefault:true, updated:'Nov 24', items:[
      ['USA-049301',3,false],['USA-045020',1,false],['USA-039129',1,false],
      ['USA-819886',2,false],['USA-486160',4,false],['USA-338313',1,false],['USA-777104',1,false],
      ['USA-639202',1,false],['USA-210500',2,false],['USA-210510',2,false],
      ['USA-305020',1,false],['USA-040170',3,false],['USA-015601',3,false],['USA-486170',4,false],
      ['USA-045030',1,false],['USA-777106',1,false],
      ['USA-049302',2,false],['USA-210620',1,false],['USA-501020',1,false],['USA-820110',1,false]
    ]},
    { id:'favorites', name:'Favorites', isDefault:true, updated:'Nov 24', items:[
      ['USA-486160',6,false],['USA-045020',2,false],['USA-338313',1,false],['USA-639202',1,false],
      ['USA-777104',1,false],['USA-031483',1,false]
    ]},
    { id:'monthly-stock', name:'Monthly Stock', isDefault:false, updated:'Nov 3', items:[
      ['USA-486160',6,false],['USA-049301',30,false],['USA-819886',2,false],['USA-039129',1,false],
      ['USA-486113',4,false],['USA-045020',2,false],['USA-486950',1,false],['USA-338313',1,false],
      ['USA-819881',2,false],['USA-015601',3,false],['USA-819900',1,false]
    ]},
    { id:'weekly-color-bar', name:'Weekly Color Bar', isDefault:false, updated:'Nov 24', items:[
      ['USA-486113',4,false],['USA-486146',4,false],['USA-819881',2,false],
      ['USA-040161',2,false],['USA-820110',1,false]
    ]},
    /* More customer lists and auto-saved cart lists (Figma V2-1: 12 shown, then Load More) */
    ...[
      ['retail-shelf','Retail Shelf','list','Nov 24',['USA-039129','USA-015601','USA-049301','USA-777104','USA-486160','USA-210500','USA-210510','USA-305020','USA-305110','USA-639202','USA-639210','USA-045020','USA-045030','USA-777200','USA-639300']],
      ['back-bar','Back Bar','list','Nov 20',['USA-039129','USA-015601','USA-049301','USA-486160','USA-045003','USA-486950','USA-819900','USA-820110','USA-040190']],
      ['holiday-promo','Holiday Promo','list','Nov 18',['USA-039129','USA-015601','USA-049301','USA-486160','USA-045003','USA-777104','USA-777106','USA-777110','USA-210620','USA-305020','USA-045006','USA-639300','USA-338400','USA-049310']],
      ['nail-station','Nail Station','list','Nov 12',['USA-039129','USA-015601','USA-049301','USA-486160','USA-045003','USA-031483','USA-639300']],
      ['cart-midtown-dec-2','Cart · Midtown · Dec 2','cart','Dec 2',['USA-039129','USA-015601','USA-049301','USA-486160','USA-045003','USA-819886','USA-819881','USA-040161','USA-040170','USA-486900','USA-820110']],
      ['cart-buckhead-nov-28','Cart · Buckhead · Nov 28','cart','Nov 28',['USA-039129','USA-015601','USA-049301','USA-486160','USA-045003','USA-338313']],
      ['barber-supplies','Barber Supplies','list','Nov 5',['USA-039129','USA-015601','USA-049301','USA-486160','USA-045003','USA-031483','USA-501020','USA-210620','USA-305020','USA-639300']],
      ['blonding-bar','Blonding Bar','list','Nov 1',['USA-820110','USA-486900','USA-819881','USA-040170','USA-819900','USA-045003']],
      ['texture-services','Texture Services','list','Oct 29',['USA-338313','USA-338400','USA-045006','USA-639300','USA-305020']],
      ['spa-day','Spa Day Basics','list','Oct 24',['USA-777104','USA-777106','USA-777110','USA-777200','USA-049310','USA-045003','USA-210500']],
      ['cart-midtown-oct-20','Cart · Midtown · Oct 20','cart','Oct 20',['USA-486160','USA-486113','USA-819886','USA-049301']],
      ['stylist-kit','Stylist Kit Refill','list','Oct 15',['USA-031483','USA-501020','USA-210620','USA-639300','USA-305020','USA-045006','USA-049301','USA-049302']],
      ['mens-grooming','Men\'s Grooming','list','Oct 9',['USA-039129','USA-031483','USA-210500','USA-305110','USA-639210']],
      ['summer-promo','Summer Promo','list','Sep 30',['USA-777110','USA-777200','USA-639202','USA-639210','USA-305110','USA-210510','USA-045030','USA-049302','USA-338313']],
      ['cart-buckhead-sep-22','Cart · Buckhead · Sep 22','cart','Sep 22',['USA-040161','USA-040170','USA-040190']],
      ['color-correction','Color Correction','list','Sep 15',['USA-486900','USA-040161','USA-819843','USA-820110','USA-819900','USA-486950']],
      ['new-hire-kit','New Hire Kit','list','Sep 2',['USA-031483','USA-501020','USA-501300','USA-210620','USA-049301','USA-049302']],
      ['clearance-picks','Clearance Picks','list','Aug 27',['USA-639202','USA-777110','USA-305110','USA-210510']],
      ['curl-bar','Curl Bar','list','Aug 18',['USA-338313','USA-338400','USA-639210','USA-045030','USA-305020','USA-049310','USA-777200']]
    ].map(([id, name, kind, updated, skus]) => ({ id, name, kind, isDefault:false, updated, items: skus.map((s, i) => [s, 1 + (i % 3), false]) }))
  ],

  /* Buy Again · past orders, newest first. Item tuple: [sku, qty last ordered].
     The first four are the production examples; the rest sit behind "Load more". */
  orders: [
    { id:'661005679', date:'2026-11-03', items:[['USA-049301',1],['USA-045003',2]] },
    { id:'661005677', date:'2026-11-03', items:[['USA-338313',1],['USA-777104',1],['USA-015601',3],['USA-777106',1]] },
    { id:'660998812', date:'2026-10-21', items:[['USA-015601',1],['USA-819886',2]] },
    { id:'660991204', date:'2026-10-07', items:[['USA-486160',6],['USA-486113',4],['USA-486146',4],['USA-486950',1],['USA-045020',2]] },
    { id:'660984471', date:'2026-09-30', items:[['USA-049302',2],['USA-049310',1],['USA-639202',1],['USA-639210',1]] },
    { id:'660979020', date:'2026-09-12', items:[['USA-039129',2],['USA-031483',1],['USA-819881',2],['USA-819843',1]] },
    { id:'660970388', date:'2026-08-28', items:[['USA-040161',2],['USA-040170',2],['USA-040190',1]] },
    { id:'660962157', date:'2026-08-14', items:[['USA-486170',3],['USA-486900',2],['USA-819900',1],['USA-820110',1],['USA-045030',1],['USA-045006',1]] },
    { id:'660955930', date:'2026-07-31', items:[['USA-338400',1],['USA-777110',1],['USA-777200',2],['USA-639300',1]] },
    { id:'660948816', date:'2026-07-17', items:[['USA-210500',2],['USA-210510',2],['USA-210620',1]] },
    { id:'660940072', date:'2026-07-02', items:[['USA-305020',1],['USA-305110',2],['USA-501020',1],['USA-501300',1]] },
    { id:'660931545', date:'2026-06-18', items:[['USA-486160',4],['USA-049301',2],['USA-338313',1]] },
    { id:'660922310', date:'2026-06-04', items:[['USA-486113',3],['USA-015601',2],['USA-777104',1],['USA-045020',1]] }
  ],

  /* Upload a file · simulated monthly-restock.csv (45 rows, 3 need attention). Row tuple: [sku or UPC, qty]. */
  upload: {
    fileName: 'monthly-restock.csv',
    fileSize: '1.2 KB',
    rows: [
      ['USA-999999',10],['USA-999999',10],['USA-486160',10],['USA-049301',4],['USA-819886',30],
      ['USA-045020',2],['USA-777104',1],['USA-338313',3],['USA-777106',6],['USA-015601',2],['USA-039129',1],
      ['USA-639202',5],['USA-486161',2],['USA-819887',3],['USA-015602',2],['USA-486113',4],['USA-486146',2],
      ['USA-486170',3],['USA-486900',2],['USA-486950',1],['USA-049302',2],['USA-049310',1],['USA-819881',2],
      ['USA-819843',1],['USA-819900',1],['USA-820110',2],['USA-045030',2],['USA-045003',4],['USA-045006',2],
      ['USA-338400',1],['USA-777110',2],['USA-777200',3],['USA-639210',2],['USA-639300',4],['USA-031483',1],
      ['USA-040161',3],['USA-040170',3],['USA-040190',1],['USA-210500',2],['USA-210510',2],['USA-210620',3],
      ['USA-305020',2],['USA-305110',2],['USA-501020',1],['USA-501300',1]
    ]
  },

  pageSize: { list: 10, orders: 4, products: 20, orderItems: 4 }
};

/* Product thumbnails (real photos from the retailer's catalog; see ../shared/img/sources.json).
   Every product in the catalog has a photo. */
DATA.images = {
  'USA-486160': '../shared/img/033930.jpg',
  'USA-486113': '../shared/img/033930.jpg',
  'USA-486146': '../shared/img/033930.jpg',
  'USA-486170': '../shared/img/033930.jpg',
  'USA-486161': '../shared/img/033930.jpg',
  'USA-486900': '../shared/img/037527.jpg',
  'USA-486950': '../shared/img/485231.jpg',
  'USA-049301': '../shared/img/049301.jpg',
  'USA-049302': '../shared/img/049302.jpg',
  'USA-049310': '../shared/img/049311.jpg',
  'USA-819886': '../shared/img/041274.jpg',
  'USA-819881': '../shared/img/041274.jpg',
  'USA-819887': '../shared/img/041274.jpg',
  'USA-819843': '../shared/img/041274.jpg',
  'USA-819900': '../shared/img/819756.jpg',
  'USA-820110': '../shared/img/815700.jpg',
  'USA-045020': '../shared/img/040612.jpg',
  'USA-045030': '../shared/img/040613.jpg',
  'USA-045003': '../shared/img/045007.jpg',
  'USA-045006': '../shared/img/007745.jpg',
  'USA-039129': '../shared/img/039129.jpg',
  'USA-338313': '../shared/img/338312.jpg',
  'USA-015601': '../shared/img/337451.jpg',
  'USA-015602': '../shared/img/337451.jpg',
  'USA-338400': '../shared/img/036550.jpg',
  'USA-777104': '../shared/img/777104.jpg',
  'USA-777106': '../shared/img/777106.jpg',
  'USA-777110': '../shared/img/777108.jpg',
  'USA-777200': '../shared/img/777256.jpg',
  'USA-639202': '../shared/img/639202.jpg',
  'USA-639210': '../shared/img/639204.jpg',
  'USA-639300': '../shared/img/636075.jpg',
  'USA-031483': '../shared/img/031483.jpg',
  'USA-040161': '../shared/img/040278.jpg',
  'USA-040170': '../shared/img/040278.jpg',
  'USA-040190': '../shared/img/804562.jpg',
  'USA-210500': '../shared/img/573242.jpg',
  'USA-210510': '../shared/img/573258.jpg',
  'USA-210620': '../shared/img/046577.jpg',
  'USA-305020': '../shared/img/711118.jpg',
  'USA-305110': '../shared/img/036027.jpg',
  'USA-501020': '../shared/img/027419.jpg',
  'USA-501300': '../shared/img/042950.jpg'
};

/* UI copy. Tokens like {n} or {list} are filled in by the app. */
const COPY = {
  wordmark: 'BEAUTY PRO',
  userName: 'Jenny',
  bulkAdd: 'Bulk Add',
  uploadCsv: 'CSV File',
  orderHistory: 'Order History',
  pastOrders: 'Past Orders',
  hubTitle: 'My Lists',
  hubSubtitle: 'Reorder fast from your lists, your past purchases or a file.',
  defaultTag: 'Default list',
  backToLists: 'Back to My Lists',
  buyAgainTitle: 'Buy Again',
  buyAgainHubMeta: '40 items · Last order Nov 3',
  ordersSubtitle: 'Every order you placed in the last 12 months.',
  productsSubtitle: 'Every product you bought in the last 12 months.',
  listSearchLabel: 'Search this list',
  listSearchPlaceholder: 'Name, SKU or UPC',
  ordersSearchLabel: 'Search your orders',
  ordersSearchPlaceholder: 'Search your orders',
  productsSearchLabel: 'Search your purchases',
  productsSearchPlaceholder: 'Search your purchases',
  addSelectedToBag: 'Add Selected to Bag',
  outOfStock: 'Out of stock',
  outOfStockLong: 'This item is out of stock',
  brandNotAvailable: 'Brand not available',
  nameHelp: 'Up to 40 characters.',
  nameTaken: 'You already have a list named "{name}". Try a different name.',
  rowsHint: 'Enter one Term, SKU or UPC per row.',
  rowsLabel: 'Term, SKU or UPC',
  rowsPlaceholder: 'Search by Term, UPC, or SKU',
  overStock: 'Units requested exceed stock on hand ({n} available).',
  hubSearchLabel: 'Search your lists',
  hubSorts: [['recent','Recently added'],['updated','Recently updated'],['name','Name A to Z'],['items','Most items']],
  listKinds: { default: 'Pinned', list: 'Your list', cart: 'Auto-saved' },
  uploadReviewHint: 'Fix or remove the rows below, then add them to your list.',
  bagOutOfScope: 'Bag is out of scope for this prototype',
  notDesignedYet: 'Not designed yet',
  listSorts: [['recent','Recently added'],['name','Name A to Z'],['brand','Brand A to Z'],['price-asc','Price low to high'],['price-desc','Price high to low']],
  orderSorts: [['newest','Newest first'],['oldest','Oldest first'],['total-desc','Order total high to low'],['total-asc','Order total low to high']],
  productSorts: [['recent','Most recently bought'],['often','Most often bought'],['name','Name A to Z'],['price-asc','Price low to high']],
  filterGroups: [['brand','Brand'],['rating','Customer Rating'],['line','Product Line'],['type','Type'],['benefit','Benefit']],
  /* Empty states (V2-E1 to V2-E3, M-E1 to M-E3): desktop and mobile bodies differ slightly */
  createList: 'Create New List',
  emptyHubTitle: 'Create your first list',
  emptyHubBody: 'Group the products you reorder most, like a weekly color bar or a back bar restock.',
  emptyHubBodyMobile: 'Group the products you reorder most, like a weekly color bar.',
  emptyListTitle: 'This list is empty',
  emptyListBody: 'Add products by product name, SKU or UPC, or upload a CSV file with up to 200 lines.',
  emptyFavoritesBody: 'Select the heart on any product to save it here.',
  emptyListBodyMobile: 'Add products by product name, SKU or UPC, or upload a CSV file.',
  emptySearchTitle: 'No lists match "{q}"',
  emptySearchBody: 'Check the spelling, or search by another list name.',
  uploadRules: ['CSV file, up to 200 lines and 100 KB','Two columns: SKU or UPC, and Quantity','Keep the header row from the template'],
  templateLink: 'Download the Template (CSV)',
  templateToast: 'Template downloaded'
};

/* Path-restricted brands (PAB). Known only once an item is on a list, so the Bulk Add and Upload
   sheets never show it. On list pages the row gets the tan "Brand not available" warning, never red. */
DATA.pab = ['USA-045020'];
DATA.pab.forEach(sku => { if (DATA.catalog[sku]) DATA.catalog[sku].pab = true; });

/* Discount pricing (TO-DO 13): sale price in red with the base price struck through */
DATA.sale = { 'USA-819886': 14.99, 'USA-338313': 27.75 };
Object.entries(DATA.sale).forEach(([sku, was]) => { if (DATA.catalog[sku]) DATA.catalog[sku].was = was; });
/* Stock on hand: asking for more shows "Units requested exceed stock on hand (N available)." */
DATA.stock = { 'USA-049301': 12, 'USA-819886': 12 };
Object.entries(DATA.stock).forEach(([sku, n]) => { if (DATA.catalog[sku]) DATA.catalog[sku].stock = n; });
