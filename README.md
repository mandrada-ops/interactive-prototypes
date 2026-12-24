# BSG Interactive Prototypes

Clickable prototypes for features we are testing. Each feature has its own folder, and all of them use the styles, fonts and images in `shared/`. The first feature is the BeautyPro Quick Order and Lists redesign (UX-1089).

- `index.html`: landing page that links to every feature
- `shared/css/tokens.css`: colors, sizes and fonts
- `shared/css/base.css`: resets and body text
- `shared/css/components.css`: buttons, fields, chips, checkboxes, steppers and other components that match on mobile and desktop
- `shared/css/site.css` and `shared/js/site.js`: BeautyPro store header and footer
  - Sizes: mobile up to 767px, tablet 768 to 991px, small desktop 992 to 1199px, desktop from 1200px (same as cosmoprofbeauty.com)
- `shared/fonts/`, `shared/img/`, `shared/icons/`: common assets (`img/site/` and `icons/site/` come from the Figma files)
- `my-lists-prototype/`: My Lists, mobile and desktop
- `favorites-prototype/`: Favorites and Save to List on the listing, product and bag pages

## Adding a feature

1. Create a folder next to `my-lists-prototype/`, with an `assets/` folder for its own styles and scripts.
2. In each page, load the shared styles in this order, then the feature's own stylesheet:

   ```html
   <link rel="stylesheet" href="../shared/css/tokens.css?v=2">
   <link rel="stylesheet" href="../shared/css/base.css?v=1">
   <link rel="stylesheet" href="../shared/css/components.css?v=1">
   <link rel="stylesheet" href="assets/styles.css?v=1">
   ```

3. Add a section for it in the root `index.html`.

A change in `shared/` affects every feature. After one, raise the `?v=` number on that file's links so browsers load the new version.

## Favorites and Save to List

- `favorites-prototype/plp.html`: listing. Products in several shades or sizes have no heart: they are saved from the product page
- `favorites-prototype/pdp.html`: product. `?p=teatree` opens one with sizes
- `favorites-prototype/bag.html`: Shopping Bag
- `favorites-prototype/signup.html`: stands in for the signup page
- `favorites-prototype/assets/data.js`: products, lists and copy
- `favorites-prototype/assets/save.js`: heart, Save to List drawer, login and toasts, used by all three pages

The **Prototype** button in the bottom left corner switches between logged in and guest, makes saving fail, shows 18 lists, makes login take 6 seconds and resets the sample data. A link can do the same: add `?reset`, `?loggedin`, `?guest`, `?fail`, `?many` or `?slow`, for example `pdp.html?reset&guest`. As on cosmoprofbeauty.com, guests see no prices, quantities or Add to Bag. They have no bag either: Cart and `bag.html` ask them to log in first.

Saves stay in the browser and are separate from the My Lists prototype. The login form is a simulation: it accepts anything, including nothing, and does not read or store it.

## Mobile My Lists

- `my-lists-prototype/index.html`: redirects to the hub
- `my-lists-prototype/hub.html`: My Lists hub
- `my-lists-prototype/MY_LISTS_MOBILE_PROTOTYPE.md`: mobile handoff and specification
- `my-lists-prototype/assets/`: My Lists styles, seed data, state, components and app behavior

Open the published [mobile prototype](https://mandrada-ops.github.io/interactive-prototypes/my-lists-prototype/hub.html), or serve the repository root locally (not the `my-lists-prototype` folder, which would leave out `shared/`):

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/` or `http://localhost:8000/my-lists-prototype/hub.html`.

The prototype is designed around a 390px phone column and also works in a centered desktop frame. It uses plain HTML, CSS and vanilla JavaScript with no build step. State is transient or browser-local, and prototype flows do not submit orders or process payments.

## Desktop My Lists

The desktop views are separate prototype pages that share the mobile prototype's sample data and state:

- `my-lists-prototype/desktop.html`: desktop hub
- `my-lists-prototype/desktop-list.html`: desktop list detail
- `my-lists-prototype/desktop-buy-again.html`: desktop Buy Again

Open the published [desktop hub](https://mandrada-ops.github.io/interactive-prototypes/my-lists-prototype/desktop.html), or visit `http://localhost:8000/my-lists-prototype/desktop.html` when serving locally.
