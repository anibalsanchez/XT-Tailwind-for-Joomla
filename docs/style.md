# Template style

XT Tailwind is a modern Tailwind CSS 4.3 restyle of Joomla 6's
Cassiopeia structure. Cassiopeia class names and markup remain compatible.
The visual language is deliberate and neutral: crisp slate surfaces,
clear typography, a single primary action colour and restrained spacing
built on shared tokens.

## Visual direction

- **Content-first.** White cards on a cool slate canvas keep the focus on
  editorial content and Joomla modules.
- **One primary accent.** The brand colour marks links, active navigation,
  primary buttons and progress indicators. Standard uses Indigo;
  Alternative uses Teal. Status colours mark semantic states.
- **Consistent rhythm.** Spacing uses the shared `--xt-space-1` to
  `--xt-space-12` scale across shell, content and components.
- **Accessible by default.** Controls use solid or same-family gradients
  with accessible text contrast, visible focus rings and text labels.
  Status is clear through multiple cues.
- **Cassiopeia-compatible.** Entry points, 18 module positions, 12 params,
  HTML overrides and vanilla JS follow Cassiopeia's structure for
  Cassiopeia markup and module overrides.

## Colour system

Theme palettes live in `template/src/global/colors_standard.css` and
`template/src/global/colors_alternative.css`; shared Tailwind tokens live
in `template/src/styles.css`. `colorName` in the template parameters
selects Standard or Alternative at runtime.

### Standard theme: Indigo / Slate

- Surface: `#ffffff`; canvas: `#f8fafc` (Slate 50)
- Ink: `#0f172a` (Slate 900); muted: `#475569` (Slate 600)
- Borders/dividers: `#e2e8f0` (Slate 200)
- Primary: `#4f46e5` (Indigo 600); hover: `#4338ca` (Indigo 700)
- Primary deep: `#3730a3` (Indigo 800); special: `#4338ca`
- Accent: `#0284c7` (Sky 600)
- Footer: `#0f172a` with `#e2e8f0` links

### Alternative theme: Teal / Amber

The alternative theme pairs a colour-blind friendly Teal primary with an
Amber accent. Teal includes a blue component, which helps distinguish it
from red danger states for people with red/green colour vision deficiency.
Labels and icons remain the primary cue.

- Primary: `#0f766e` (Teal 700); hover: `#115e59` (Teal 800)
- Accent: `#d97706` (Amber 600)
- Full brand scale: `#f0fdfa`, `#ccfbf1`, `#99f6e4`, `#5eead4`,
  `#2dd4bf`, `#14b8a6`, `#0f766e`, `#115e59`, `#134e4a`, `#042f2e`
- Links, active navigation, focus rings and tags follow the Teal scale.
- Surfaces remain the same Slate neutrals as the Standard theme.

### Semantic colours

- Success: `#047857` (5.48:1 on white)
- Danger: `#b91c1c` (6.47:1 on white)
- Info: `#0369a1` (5.93:1 on white)
- Warning: `#f59e0b` with `#451a03` text (6.97:1)
- Muted text: `#475569` (7.58:1 on white)
- Primary Standard: `#4f46e5` (6.29:1 on white)
- Primary Alternative: `#0f766e` (5.47:1 on white)

Status controls use text labels (for example `success`, `warning`,
`danger`) alongside Joomla icons.

## Typography

- Font stack: `Inter`, with system UI and Roboto fallbacks. The
  `useFontScheme` parameter can switch to system, local Roboto or web
  font schemes.
- Body line-height is `1.65`; headings use tight leading and `-0.02em`
  tracking.
- Heading scale: `h1` `clamp(2rem, 4vw, 2.75rem)` down to `h6` `0.9rem`.
- Display utilities `display-1` to `display-5` provide landing/hero sizes
  using `clamp()` so they scale without horizontal overflow.
- Tailwind preflight resets are backed by minimal HTML normalization:
  proper `ul`/`ol` markers, nested list styles, `code`/`pre`, `small`,
  `sub`/`sup`, `table`, `blockquote`, definition lists and `[hidden]`.

## Layout and spacing

- `--xt-space-1` (0.25rem) through `--xt-space-12` (3rem) form the shared
  spacing scale used by shell, cards, forms, menus and article content.
- Site grid: max width `1320px`, `24px` gutters, sidebars at `20px` gap;
  mobile drops to a single column.
- Breakpoints: `sm` 576px, `md` 768px, `lg` 992px, `xl` 1200px.
- Cards use `1rem` radius; controls use `0.65rem`; pills use `999px`.
- Header: translucent white bar (sticky with the `stickyHeader` param)
  with brand area, navigation and search on one desktop row; mobile
  collapses to a hamburger aligned with the brand row.
- Footer: deep Slate `#0f172a` with high-contrast links.

## Components

- **Buttons:** indigo/teal primary gradient; white `secondary`;
  accessible semantic success/danger/info/warning variants; outline and
  link variants.
- **Forms:** full-width inputs with Slate borders, brand focus border and
  soft brand focus ring; search input and button separated by spacing.
- **Cards/article:** single card surface; floated article images are
  contained with `flow-root`, constrained width and inline-end margin;
  captions sit under images.
- **Menus:** Metismenu pills with visible toggler chevrons and mobile
  collapse.
- **Tags/badges:** brand-50 background and brand-700 text.
- **Alerts:** semantic soft backgrounds with matching borders and dark
  text.
- **Tables/pagination/breadcrumbs:** Slate borders and typography with
  active page in brand colour.
- **Banner:** dark scrim over the module image with white heading, lead
  and button text.

## RTL, editor and browser support

- `template-rtl.css` includes the base styles plus `[dir="rtl"]` overrides
  and relies on logical properties where possible.
- `editor.css` is included because Joomla 6 TinyMCE resolves
  `media/templates/site/xttailwind/css/editor.css` for admin editing.
- Browser floor: Chrome 111, Safari 16.4, Firefox 128 (Tailwind CSS 4.3).
- Themes are selected with `colorName` (Standard or Alternative).

See [Screenshots](README.md#screenshots) for the final style captures.
