# Implementation decisions

XT Tailwind is a Joomla 6 site template packaged as `pkg_xttailwind`
with a Tailwind CSS 4.3 stylesheet and Node 24 build. See
[style.md](style.md) for the visual system and [README.md](README.md)
for the screenshot gallery.

## Scope decisions

- **Joomla 6+.** The template targets Joomla 6+ with PHP 8.3 minimum,
  tested on PHP 8.4.
- **Cassiopeia-compatible template, modern look.** The template uses
  Cassiopeia's entry points, HTML overrides, vanilla JS, 18 module
  positions and 12 params, with a modern Tailwind CSS 4.3 stylesheet.
- **Template package.** `pkg_xttailwind` wraps `tpl_xttailwind` with
  the template files, CSS, JS, images and language files.

## Native asset delivery

- Entry points use `$this->getWebAssetManager()` and render
  `<jdoc:include type="styles" />` and
  `<jdoc:include type="scripts" />`.
- `template/joomla.asset.json` mirrors Cassiopeia's registry with
  `template.xttailwind.ltr`/`.rtl`, `template.offline`,
  `template.active`, `template.active.language`, `template.user`,
  `searchtools` and `fontawesome` assets.
- Media installs to `media/templates/site/xttailwind/`. Bare CSS/JS URIs
  resolve from `css/` and `js/`; `fontawesome` falls back to core
  `/media/system/css/joomla-fontawesome.min.css`.
- Language files use Joomla 6's `language/en-GB/tpl_xttailwind{,.sys}.ini`
  convention, and the manifest `<name>` is `xttailwind` so Joomla loads
  the matching language file and template folder.
- Template structure keeps Cassiopeia's 18 positions: `topbar`,
  `below-top`, `menu`, `search`, `banner`, `top-a`, `top-b`, `main-top`,
  `main-bottom`, `breadcrumbs`, `sidebar-left`, `sidebar-right`,
  `bottom-a`, `bottom-b`, `footer`, `debug`, `error-403`, `error-404`.
- The 12 params are `brand`, `logoFile`, `siteTitle`, `siteDescription`,
  `useFontScheme`, `systemFontBody`, `systemFontHeading`,
  `noteFontScheme`, `colorName`, `fluidContainer`, `stickyHeader`,
  `backTop`.
- `template/html/` keeps the Cassiopeia overrides for metismenu, banner,
  layout chromes and TinyMCE.

## CSS and design system

- CSS is authored in `template/src/` using Tailwind CSS 4.3 CSS-first
  practices: `@import "tailwindcss" source(none)`, explicit `@source`
  directives for template PHP/HTML, `@theme` tokens, `@layer base`,
  `@layer components` and utility compatibility rules.
- `@tailwindcss/cli` on Node 24 LTS compiles `styles.css`,
  `rtl.css`, `offline.css`, `editor.css` and `searchtools.css` into
  `template/media/css/`.
- Generated CSS is gitignored under `template/media/css/`. Static JS
  (`template/media/js/**`) and images (`template/media/images/**`) stay
  tracked.
- `editor.css` is included because Joomla 6 TinyMCE resolves the active
  template's `css/editor.css` first.
- Theme colours live in the two `template/src/global/colors_*.css` files;
  `colorName` selects the runtime theme. Standard is Indigo/Slate and
  Alternative is Teal/Amber, with accessible semantic tokens documented in
  [style.md](style.md).
- The compatibility stylesheet covers the 282-class Cassiopeia contract
  plus live-observed Joomla/Bootstrap utilities. See
  [Rendered-DOM check](#verification-and-rendered-dom-check).

## Source layout

- `template/` holds the template source: entry points, `joomla.asset.json`,
  HTML overrides, language files, CSS sources under `src/`, static JS and
  images under `media/`, and generated CSS under `media/css/`.
- Manifest, installer and language sources live under `build/templates/`
  and `build/translations/`; the build renders them into `template/`,
  `package/` and `template/media/css/`.
- Root `package.json` carries package metadata with Node 24 `engines`;
  `scripts/build.mjs` is the packaging pipeline.

## Build and packaging

- `npm run build` runs `scripts/build.mjs`:
  1. builds CSS with the Tailwind CLI;
  2. parses `.env-dist` (18 required public build variables; `DATE`/`YEAR`
     derived; missing/empty values fail; quotes stripped;
     `%CR%`/`%TAB%` expanded);
  3. renders `build/templates/**` and `build/translations/**` with ordered
     token replacement and token/`undefined` guards;
  4. runs class-contract coverage;
  5. stages an explicit installable allowlist and validates required
     archive members;
  6. zips the staging directory into
     `build/release/pkg_xttailwind_v<RELEASE_VERSION>.zip` at archive
     root, alongside the extracted staging directory.
- The archive contains `pkg_xttailwind.xml`,
  `script.xttailwind.php`, `LICENSE.txt` and `template/**` with its
  installed files, static assets and generated CSS.
- `build/templates/package/script.xttailwind.php` returns an anonymous
  class implementing `InstallerScriptInterface` with
  `InstallerScriptTrait`: minimum PHP 8.3, minimum Joomla 6.0, using
  Joomla 6 installer interfaces, `Version` and `Log` APIs.
  `scripts/preflight-check.php` covers positive and negative boundary
  checks.
- `make` targets wrap the same commands: `install`, `build`, `release`,
  `build-css`, `verify`, `test`, `coverage`, `preflight-check`, `lint`,
  `cs-check`, `cs-fix`, `rector`, `rector-apply`, `check-runtime` and
  `clean`.

## Verification and rendered-DOM check

- `scripts/verify.mjs` runs 23 local gates: source scan for template
  conventions, manifest identity/positions/params/labels,
  `joomla.asset.json`, rendered token guards, generated CSS presence,
  archive membership, package metadata, Node 24 engine, class coverage,
  `php -l` and installer preflight.
- `scripts/class-coverage.mjs` compares the Cassiopeia class-coverage
  target against generated `template/media/css/template.css`.
  Current result: **282/282 contract classes covered**.
- Rendered-DOM check (2026-12-30) covered 14 views: home, blog, four
  articles, sample category and article lists, tag page, typography,
  login, search, `component.php` and a 404 error page. It collected 365
  unique class tokens; 153 matched selectors in the generated template
  CSS and 212 were non-contract structural markers, state classes or
  icon names. All contract classes are covered.
- `template/media/images/template_preview.png` and
  `template_thumbnail.png` were refreshed from the installed template.
- Screenshots and verification details are summarized in the
  [screenshot gallery](README.md#screenshots).

## Testing and coverage notes

- Verification uses build gates plus manual installation and testing on
  Joomla 6.
- The offline page source, stylesheet and asset registration are
  included in the verified archive and covered by manual testing.
- RTL validation uses `template-rtl.css` with `dir="rtl"` on sample content
  to check layout, logical spacing and overflow.
- Themes are selected with the `colorName` param (Standard or Alternative).
