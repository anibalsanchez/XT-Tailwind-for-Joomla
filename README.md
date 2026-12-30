# XT Tailwind for Joomla

![XT Tailwind CSS home page](docs/screenshots/template-thumbnail.jpg)

Joomla 6 site template with a modern **Tailwind CSS 4.3** design and **Cassiopeia-compatible** markup, packaged as `pkg_xttailwind` (`tpl_xttailwind`). It installs template assets through Joomla's native WebAssetManager and serves as a development reference for Joomla 6 templates.

> **Working in this repository?** Read [`AGENTS.md`](AGENTS.md) first.
> **Style and implementation reference:** see [`docs/`](docs/README.md).

## What's in the package

| Piece | Role |
|---|---|
| `tpl_xttailwind` (site template) | Cassiopeia-compatible entry points (`index.php`, `component.php`, `error.php`, `offline.php`), 18 positions, 12 params, HTML overrides, vanilla JS and a Tailwind CSS 4.3 stylesheet |
| `pkg_xttailwind` (package) | Joomla 6 package wrapping the template; minimum PHP 8.3 and Joomla 6.0 |

## How it works

- Template entry points use `$this->getWebAssetManager()` with `template.xttailwind.ltr`/`.rtl` presets, `template.active`, `template.user`, `template.active.language`, `template.offline`, `fontawesome` and `searchtools`, then render `<jdoc:include type="styles" />` and `<jdoc:include type="scripts" />`.
- Assets are registered in `template/joomla.asset.json` and installed with the template under `media/templates/site/xttailwind/` (`css/`, `js/`, `images/`).
- Module positions mirror Cassiopeia: `topbar`, `below-top`, `menu`, `search`, `banner`, `top-a`, `top-b`, `main-top`, `main-bottom`, `breadcrumbs`, `sidebar-left`, `sidebar-right`, `bottom-a`, `bottom-b`, `footer`, `debug`, `error-403`, `error-404`.
- Template params mirror Cassiopeia: `brand`, `logoFile`, `siteTitle`, `siteDescription`, `useFontScheme`, `systemFontBody`, `systemFontHeading`, `noteFontScheme`, `colorName`, `fluidContainer`, `stickyHeader`, `backTop`.
- The stylesheet is authored with Tailwind CSS 4.3 CSS-first practices in `template/src/` (`@import "tailwindcss" source(none)`, `@theme`, `@source`, component compatibility layers) and built with `@tailwindcss/cli` on Node 24 LTS.

## Repository map

```
build/                     build sources and generated release output
  templates/               manifest + installer sources rendered by the build
  translations/            template language-file sources
  release/                 packaged zip + extracted pkg_xttailwind_v<version>/ + checksum and release note (gitignored)
package/                   generated package manifest/installer + LICENSE.txt
template/                  in-repo template source (entry points, html overrides, language, src/)
  joomla.asset.json        native WebAssetManager asset registry
  src/                     Tailwind CSS 4.3 sources (styles.css, rtl.css, offline.css, editor.css, searchtools.css, global/)
  media/css/               generated stylesheets (gitignored)
  media/js/                static Cassiopeia-compatible vanilla JS (tracked)
  media/images/            logo, form arrows, template preview/thumbnail (tracked)
docs/                      style guide, implementation decisions and screenshots
scripts/                   Node 24 build, class-coverage, verification and preflight check scripts
```

## Build and release

Requirements: **Node.js 24 LTS**, npm, PHP 8.3+ (tested on PHP 8.4).

```sh
make install        # npm install --no-audit --no-fund (Node 24 LTS)
make build          # Tailwind CSS 4.3 build -> render manifests/language -> guards -> zip
make verify         # source scan, manifest/archive checks, coverage, php -l, preflight simulation
make preflight-check
```

Run `make` for the full target list (`install`, `build`, `release`, `build-css`, `verify`, `test`, `coverage`, `preflight-check`, `lint`, `cs-check`, `cs-fix`, `rector`, `rector-apply`, `check-runtime`, `clean`). The equivalent npm scripts are also available. `cs-check`/`cs-fix` and `rector`/`rector-apply` expect the PHP dev tools in `vendor/bin/` (override with `PHP_CS_FIXER=...` or `RECTOR=...`).

- `npm run build` runs `scripts/build.mjs`: it builds all CSS with `@tailwindcss/cli`, renders `build/templates/**` and `build/translations/**` from the committed build-vars file `.env-dist` (18 public build variables), validates rendered token/undefined guards, runs the class-contract coverage check, stages the installable files and writes `build/release/pkg_xttailwind_v<RELEASE_VERSION>.zip` plus the extracted `build/release/pkg_xttailwind_v<RELEASE_VERSION>/` directory.
- Running the build recreates `build/release/`. After the final clean build, the release includes `pkg_xttailwind_v<version>.zip.sha256` and `RELEASE-NOTES-v<version>.md` beside the zip; recreate them after any rebuild.
- `build/templates/**` and `build/translations/**` are the manifest/language sources. The build renders them into `template/templateDetails.xml`, `template/language/en-GB/tpl_xttailwind*.ini`, `package/pkg_xttailwind.xml`, `package/script.xttailwind.php` and `template/media/css/**`.
- `template/media/js/**` and `template/media/images/**` are static tracked assets. `template/media/css/**` is generated and gitignored.
- `editor.css` is included because Joomla 6 TinyMCE resolves `media/templates/site/<template>/css/editor.css` for the active site template.
- Build-vars: edit `.env-dist` (`EXTENSION_*`, `RELEASE_VERSION`, copyrights; derived `DATE`/`YEAR`). `XT_ENV_FILE` or a local `.env` can override the build-vars source.

### Template development

- Edit styles only in `template/src/`; run `npm run build:css` for a CSS-only build.
- Edit manifest/installer/language sources only in `build/templates/` and `build/translations/`.
- `npm run coverage` checks the generated stylesheet against the template's Cassiopeia class-coverage target (currently 282/282 classes covered).
- Browser floor: Chrome 111, Safari 16.4, Firefox 128 (Tailwind CSS 4.3 requirement).

## Verification and Joomla 6 testing

Verification is repo-local build gates plus manual installation and testing on Joomla 6.

Template features, screenshots and verification details are documented in [`docs/`](docs/README.md).

## Documentation

- [Documentation index and screenshots](docs/README.md)
- [Template style](docs/style.md): Standard Indigo/Slate and Alternative
  Teal/Amber palettes, typography, spacing, components and accessibility.
- [Implementation decisions](docs/implementation.md): native WAM assets,
  Tailwind CLI build, packaging, installer and verification decisions.

## Links

- [Tailwind CSS](https://tailwindcss.com)
- [Joomla Web Asset Manager](https://manual.joomla.org/docs/next/general-concepts/web-asset-manager/)
- [anibalsanchez/XT-TailwindCSS-Starter](https://github.com/anibalsanchez/XT-TailwindCSS-Starter)

## Copyright & License

- Copyright (c)2012-2026 Extly, CB. All rights reserved.
- Distributed under the GNU General Public License version 3 or later; see LICENSE.
- This project is dedicated to [Andrea Gentil](https://www.twitter.com/andreagentil).
