# AGENTS.md — XT Tailwind for Joomla

Guide for AI agents working in this repository. The project packages the XT Tailwind CSS Joomla 6 site template (`tpl_xttailwind`) as an install-only Joomla package (`pkg_xttailwind`), with Cassiopeia-compatible markup and a Tailwind CSS 4.3 stylesheet.

## The system in one sentence

A Joomla 6 Cassiopeia-compatible template delivered through native WebAssetManager (`template/joomla.asset.json`), styled with Tailwind CSS 4.3 compiled by `@tailwindcss/cli` on Node 24 LTS, and packaged by a dependency-light Node build script into a clean template-only Joomla 6 zip.

## Repository map

| Path | What it is |
|---|---|
| `template/` | In-repo `tpl_xttailwind` template source: entry points (`index.php`, `component.php`, `error.php`, `offline.php`), `joomla.asset.json`, `html/` overrides, `language/`, `src/` CSS sources, `media/js/` + `media/images/` static assets, `media/css/` generated output (gitignored) |
| `template/src/` | Tailwind CSS 4.3 CSS-first sources (`styles.css`, `rtl.css`, `offline.css`, `editor.css`, `searchtools.css`, `global/*.css`) |
| `template/html/` | Cassiopeia HTML overrides (`mod_menu` metismenu layouts, `mod_custom` banner, `layouts/chromes`, `tinymce`) |
| `build/templates/` | Manifest + installer sources rendered by the build: `template/templateDetails.xml`, `package/pkg_xttailwind.xml`, `package/script.xttailwind.php` |
| `build/translations/` | Template language-file sources: `template/language/en-GB/tpl_xttailwind{,.sys}.ini` |
| `build/release/` | Generated release directory (`pkg_xttailwind_v<version>.zip`, extracted dir, checksum and release note); gitignored, wiped by every build |
| `package/` | Generated package manifest/installer (`pkg_xttailwind.xml`, `script.xttailwind.php`, both overwritten by build) + `LICENSE.txt` |
| `scripts/build.mjs` | Node 24 build: Tailwind CSS -> render manifests/translations -> token/coverage guards -> allowlist staging -> zip |
| `scripts/class-coverage.mjs` | Compares the Cassiopeia class-coverage target against generated `template/media/css/template.css` |
| `scripts/verify.mjs` | Local build gates: source scan, manifest/identity/language/asset checks, archive checks, coverage, `php -l`, preflight simulation |
| `scripts/preflight-check.php` | Simulated installer preflight positive/negative check for CLI environments |
| `docs/` | Tracked reference documentation: style guide, implementation decisions and final screenshots (`docs/screenshots/`) |
| `.env-dist` | Committed build-vars source: 18 public build variables (`RELEASE_VERSION`, `EXTENSION_*`, copyrights); derived `DATE`/`YEAR` |

## Build and release rules (memorize these)

- **Node 24 LTS required** (`package.json` `engines`). Root `npm install && npm run build` runs `scripts/build.mjs`.
- **Build order:** Tailwind CSS 4.3 production CSS first (`template/src/*.css` -> `template/media/css/*`), then render `build/templates/**` + `build/translations/**` from `.env-dist` (with `XT_ENV_FILE` or local `.env` source overrides), validate tokens/`undefined`, run class-contract coverage, stage an explicit installable allowlist and create `build/release/pkg_xttailwind_v<RELEASE_VERSION>.zip` + extracted directory.
- **Generated files:** `template/templateDetails.xml`, `template/language/en-GB/tpl_xttailwind*.ini`, `package/pkg_xttailwind.xml`, `package/script.xttailwind.php` and `template/media/css/**` are build output. Edit their sources in `build/templates/**`, `build/translations/**` or `template/src/**`.
- **`.env-dist` is the committed build-vars source** (18 required public build variables; missing/empty keys fail; `%CR%`/`%TAB%` expansion preserved; quote-stripped).
- **Static vs generated:** `template/media/js/**` and `template/media/images/**` are tracked static assets; `template/media/css/**` is gitignored generated output; `template/src/**` holds CSS sources.
- **Build gates:** `npm run verify` must pass (source scan, manifest identity/positions/params/labels, `joomla.asset.json`, archive membership, token guards, class coverage, `php -l`, simulated preflight). `npm run preflight-check` is the standalone installer check.
- **Release archive:** root `pkg_xttailwind.xml`, `script.xttailwind.php`, `LICENSE.txt` plus `template/{templateDetails.xml,joomla.asset.json,entry points,html,language,media}` installed files.
- **Release artifacts:** after the final clean build, write `pkg_xttailwind_v<version>.zip.sha256` and `RELEASE-NOTES-v<version>.md` into `build/release/`; any rebuild wipes and requires recreating them.
- **Joomla scope:** Joomla 6+ with PHP 8.3 minimum, tested on PHP 8.4; fresh-install package.

## Code conventions

- **PHP 8.3+ / Joomla 6+.** Template entry points use Joomla namespaced classes, `$this->getWebAssetManager()` (`usePreset`, `useStyle`, `useScript`, `registerAndUseStyle`, `addInlineStyle`) and `<jdoc:include type="styles" />` / `<jdoc:include type="scripts" />`.
- **Asset registry:** `template/joomla.asset.json` mirrors Cassiopeia with `template.xttailwind*` names, `template.active`/`template.active.language`/`template.user`/`template.offline`/`searchtools`/`fontawesome`, and URIs resolving under `media/templates/site/xttailwind/{css,js}`. All registered WAM assets render.
- **Template identity:** element/alias `xttailwind` (`tpl_xttailwind`), package `pkg_xttailwind`, `<file type="template" client="site" id="tpl_xttailwind">template</file>`, media destination `templates/site/xttailwind`, language files `en-GB/tpl_xttailwind.ini`/`.sys.ini`, admin label `XT Tailwind CSS`. Keep the 18 Cassiopeia positions and 12 params in `build/templates/template/templateDetails.xml` with `TPL_XTTAILWIND_*` labels.
- **Tailwind authoring:** `template/src/*.css` uses Tailwind CSS 4.3 CSS-first practices (`@import "tailwindcss" source(none)`, explicit `@source`, `@theme` tokens, `@layer` compatibility rules) for a modern Tailwind restyle with Cassiopeia-compatible markup. Cover the Cassiopeia used/observed class target (`npm run coverage`, currently 282/282).
- **Conditional asset resolution:** `editor.css` is built/shipped because Joomla 6 TinyMCE resolves `media/templates/site/<template>/css/editor.css`; RTL via `template-rtl.css`; offline via `offline.css`.
- **Installer:** `build/templates/package/script.xttailwind.php` returns an anonymous class implementing `InstallerScriptInterface` + `InstallerScriptTrait`, minimum PHP 8.3, minimum Joomla 6.0, using Joomla 6 installer interfaces, `Version` and `Log` APIs.
- **PHP style:** keep the file header style already used by the file (Joomla GPL header in entry points/overrides, build-token copyright header in installer source). Comments and new documentation in English.

## Documentation pointers

- `README.md` — human-facing overview, build/verify commands, template development notes, thumbnail and docs links.
- `docs/README.md` — documentation index and final screenshot gallery.
- `docs/style.md` — visual system, Standard Indigo/Slate and Alternative Teal/Amber palettes, typography, spacing and components.
- `docs/implementation.md` — native WAM asset delivery, Tailwind CLI pipeline, packaging, installer and verification decisions.
- `template/index.php` — reference pattern for native WAM preset/style/script registration and `template.active` wiring.
- `build/templates/template/templateDetails.xml` — manifest source (18 positions, 12 params, media/language/namespace).
- `template/joomla.asset.json` — native asset registry reference.

## Pitfalls (verified)

- **Build-vars path:** `.env-dist` is the committed reference; `XT_ENV_FILE` or a local `.env` can override the build-vars source.
- **`template/templateDetails.xml` and generated files are build output:** editing them directly is lost on the next `npm run build`; edit their sources under `build/`.
- **CSS output gitignored:** `template/media/css/**` is regenerated; commit CSS changes in `template/src/`. Static JS/images under `template/media/js/` and `template/media/images/` are tracked.
- **WAM URI resolution:** bare `template.css`/`template.js` resolve relative to `media/templates/site/xttailwind/{css,js}`; `fontawesome` URI `system/joomla-fontawesome.min.css` falls back to core `/media/system/css/joomla-fontawesome.min.css`; `searchtools` needs the generated `template/media/css/system/searchtools/searchtools.min.css`.
- **Metismenu override:** `template/html/mod_menu/dropdown-metismenu.php` references `media/templates/site/xttailwind/js/mod_menu/menu-metismenu.js`; keep that static file.
- **Manual runtime verification:** verification is repo-local build gates plus manual installation and testing on Joomla 6.

## Change verification

```sh
make check-runtime        # Node 24 LTS + PHP 8.3+ check
make build                # CSS + render + guards + versioned zip in build/release/
make verify               # 23 build gates (source scan, manifests, archive, coverage, php -l, preflight)
make coverage             # class-contract coverage only
make preflight-check      # simulated installer preflight (positive/negative boundaries)
make cs-check             # php-cs-fixer dry-run
make cs-fix               # apply php-cs-fixer
make rector               # Rector dry-run
make rector-apply         # apply Rector
make lint                 # php -l over project PHP files
php -l <changed php files>
```

`make` with no target shows the target list. `make test` is an alias for `make verify`.
