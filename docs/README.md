# XT Tailwind documentation

Reference documentation for XT Tailwind, a Joomla 6 site template.

- [Template style](style.md): visual direction, palette, typography,
  spacing and component behaviour.
- [Implementation decisions](implementation.md): architecture, asset
  delivery, build pipeline, packaging and verification decisions.

## Release and verification status

- Version 10.0.0 of the template targets Joomla 6+ (PHP 8.3 minimum).
- `npm run verify`: 23/23 build gates pass.
- Class coverage: 282/282 contract classes covered.
- Rendered-DOM check: 14 views captured, 365 unique class tokens and 153
  matched generated selectors; all 282 contract classes covered.
- Release artifacts: `pkg_xttailwind_v10.0.0.zip`, its `.sha256` checksum
  and `RELEASE-NOTES-v10.0.0.md` in `build/release/`.

## Screenshots

Captured from the installed template in a Joomla 6 site.

### Home: Standard theme (Indigo / Slate)

![Home page with Standard theme](screenshots/home-desktop.jpg)

### Typography and palette

![Typography page with status colours and buttons](screenshots/typography-desktop.jpg)

### Alternative theme (Teal / Amber)

![Typography page with Alternative theme](screenshots/alternative-theme.jpg)

### Article page

![Article page with floated image and sidebar](screenshots/article-desktop.jpg)

### Tag page

![Tag page with filter bar and tag list](screenshots/tag-desktop.jpg)

### Mobile layout

![Mobile home page with collapsed navigation](screenshots/home-mobile.jpg)

### RTL layout validation

![RTL home layout using the RTL stylesheet](screenshots/rtl-desktop.jpg)

The RTL capture switches the active stylesheet to `template-rtl.css` and sets
`dir="rtl"` on the sample content to validate layout, logical spacing and
overflow.

### Error page (404)

![Error 404 page](screenshots/error-404.jpg)
