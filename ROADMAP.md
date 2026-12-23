# Roadmap

What has shipped in v5, what's still open, and what was considered and left out. For what changed in each release, see the [What's new](https://jellyfish-ui.com/whats-new.html) page.

---

## Open

- **Docs SEO.** Canonical links, Open Graph tags, JSON-LD (`TechArticle`, `BreadcrumbList`) and an `llms.txt` index.
- **Migration check on Drupal themes.** Done for WordPress (JellyPress).
- **Scoped layout in Safari and Firefox.** `scoped-layout-test.html` has eight cases to run through.
- **Accessibility checks by hand.** VoiceOver and NVDA on the overlays, stacked tables and mobile menu; Windows High Contrast on a real machine.
- **Nested `.grid` in a `.col`.** Its columns don't line up with the outer 12-column grid. `.subgrid-rows` only lines up row heights. To decide: whether to add a `subgrid` version for columns.
- **Esc in the drill-down menu.** In the slide-in menu, Esc closes the whole menu. It should go up one level and focus that level's button, as it does on the bar, and close the menu only from the top. While a submenu button is the way back, give it an `aria-label` such as "Back to Species". No hidden instruction text. Esc on a popover is the browser's, so test in Chrome, Safari and Firefox.
- **`.text-{family}` on `bg-*` surfaces.** `--jf-color-{family}-text` is picked against the page only, so `.text-{family}` on a `bg-*` can fall below 4.5:1 without a lint warning.
- **Coloured callout headings for secondary and warning.** No shade of those families passes on their `-subtle` background (50 light, 800 dark), so the headings use the text colour. Fix: push `-subtle` further from the seed.
- **`%accessible-focus` as a mixin.** It would add CSS at every use, but the minifier couldn't merge the focus ring rules in a way that breaks them. To decide.

---

## Planned

### Drop-downs as popovers

Make the navbar's drop-downs `popover`s, so nothing around them can cut them off or cover them. CSS anchor positioning would place them, replacing the script that adds `.is-end`, with absolute positioning as the fallback.

### New components

Each has its own `$generate-*` flag and docs page, uses the semantic tokens, and only has JavaScript where it needs behaviour.

- **Pagination.** A `<nav>` with a list of links, `aria-current="page"`, previous and next, and `…` for skipped pages. CSS only.
- **Breadcrumb.** A `<nav>` with an ordered list and `::before` separators. CSS only.
- **Tabs.** The WAI-ARIA pattern: a list of buttons with arrow, Home and End keys.
- **Dismissible callouts.** A close button that remembers the callout's `id` for the session.
- **Input groups.** Fields with text or buttons attached, like Bootstrap's and Shoelace's.
- **Toast (maybe).** Short confirmations such as "Added to basket". A `popover="manual"` in the `.callout` colours, announced through a `role="status"` area, with a close button and a timer that pauses on hover and focus. Errors stay as callouts. To solve: a toast can't be used while a modal is open unless it's inside that modal.

### Dark mode

- `::selection` contrast on `mark` and on dark emphasis and strong sections.
- Shadows look weak on dark surfaces. A hairline border or a larger shadow would help more than a stronger one.
- `warning` in its `muted` role is close to the black text on it. Options: change `muted` for every family, allow one family to differ, or accept it.

---

## Waiting on browsers

- **`contrast-color()`**, around 2027. It would replace the generated `--jf-color-on-*` text colours, and work for any background. Each component already sets its background as a custom property, so it can be applied in one place, with the current tokens as the fallback.
- **A responsive table breakpoint that can be changed at runtime.** Custom properties don't work inside `@media` or `@container` conditions, so `$table-responsive-breakpoint` has to stay a build setting.
- **Removing the `interestfor` polyfill**, once Safari and Firefox support the attribute.

---

## Decided against

- **`@use` / `@forward`.** Jellyfish is one of many stylesheets in a WordPress or Drupal theme, which controls the load order. Splitting it into modules breaks shared functions without an error: Sass outputs `em(32px)` as plain text. Look again only if Sass removes `@import`.
- **Cascade layers (`@layer`).** Themes and plugins need to override Jellyfish the ordinary way.
- **`:where()` on base elements.** It let any plugin's `body { font-size }` or `html { box-sizing }` beat Jellyfish and break the layout. Keep it for parts inside a component, or to remove an `!important`.
- **APCA contrast.** Built, then replaced with WCAG 2.x AA, because it was stricter than the standard this project works to.
- **Buttons and links that recolour themselves on a `bg-*`.** The project checks and sets them, as `buttons.html` and `theme-colors.html` explain.
- **`light-dark()`.** A class on `<html>` lets a theme override a single dark value.
- **A `<dialog>` for the mobile menu.** It can't also be the always-visible bar on wide screens.
- **Container units for `--jf-bleed-space`.** They can't point at a named container, so it uses `100vw`.
- **Changing every `em` to `rem`.** Chip and table cell padding, and chips in headings, are meant to scale with their text. Change them one at a time if needed.
- **Lightning CSS.** It could replace autoprefixer, cssnano and pxtorem. Look again if the Sass setup changes.

---

## Shipped

### 5.3 (not released yet)

- **New defaults:** `$scoped-layout` is on, `$measure` is `90ch`, and `$section-space` goes up to 64px. These match how every project was already set up.
- **Buttons:** `--jf-button-color-text` colours every button's text. `--jf-button-outline-color` is removed.

### 5.2

- **Overlays:** tooltips, rich cards and toggletips on `popover`, and `.panel` on `<dialog>`. `overlays.html` replaces `modals.html`.
- **Mobile menu:** a `popover` that opens without JavaScript and shares its styles and settings with `.panel`.
- **Navbar submenus:** each one opens from its own button, deeper levels open in place, and drop-downs flip only when they'd run off the screen. A theme can supply its own buttons or handle the clicks.
- **Mega menu and drill-down:** `.is-mega-menu` and `.has-drill-down`, separately or together.
- **Accessibility:** every docs page tested against WCAG 2.2 AA in Chrome, Firefox and Safari's engine, in light and dark. Text, link, border and focus ring contrast fixed, along with modal names, keyboard focus and layout at 400% zoom.
- **Events:** `jfSubmenuOpened` and `jfSubmenuClosed`.
- **Smaller additions:** `.eyebrow`, `.button.muted` and the inverse soft surface tokens.
- **Fixes:** `.bg-*` and `.ratio-*` no longer match CMS classes, cards without a `.card-section` get padding, and focus rings on close buttons aren't cut off.
- **Removed:** the `hamburgers` library and more than half of the navbar settings.

### 5.1

- **Scoped layout:** with `$scoped-layout` on, the grid, bleeds and `hide-*` measure the nearest `.grid-scope` instead of the screen. `.vp-hide-*` always measures the screen. On by default from 5.3.
- **Link colours per surface:** `--jf-link-color*` changes links on one surface without affecting surfaces inside it. The theme's own colour is `--jf-link-color-default*`.

### 5.0

- **Colour:** `--jf-*` tokens, role names (`subtle`, `muted`, `emphasis`, `strong`), surfaces (`.bg-*`), ramps generated from one seed colour, and a contrast check at build.
- **Dark mode:** on by default, with a class on `<html>` to force it, `data-default-theme` for the site's own default, and `theme.js` to remember the visitor's choice.
- **Design tokens:** spacing, radius, borders, shadows, motion, line height and font weight.
- **Layout:** the `.grid` engine beside `.row`, with `.container`, `.page`, `.bleed*` and `.section`.
- **Native components:** accordions on `<details>` and modals on `<dialog>`.
- **Forms:** validation states, hints and errors.
- **Type and spacing:** fluid type, a modern reset, and logical properties throughout.
- **Accessibility:** reduced motion, forced colours, visible focus everywhere, and no inline `onclick`.
- **Docs:** every page rewritten, with each setting and token listed beside its default.
- **Build:** `stickybits` and `es6-promise` dropped, and `gulp-terser` in place of `gulp-uglify`.
