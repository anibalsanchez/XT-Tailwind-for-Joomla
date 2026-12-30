#!/usr/bin/env node
/**
 * Local build gates for XT Tailwind: source scan, manifest/identity checks,
 * language keys, asset registry, rendered token guard, zip archive checks,
 * class-contract coverage, PHP lint, and simulated installer preflight.
 */
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync, strFromU8 } from 'fflate';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const checks = [];

function check(name, condition, detail = '') {
  if (condition) checks.push(name);
  else failures.push(`${name}${detail ? `: ${detail}` : ''}`);
}

function fail(message) {
  failures.push(message);
}

function walk(dir, skip = []) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = relative(root, full).split('\\').join('/');
    if (skip.some((part) => rel === part || rel.startsWith(`${part}/`) || entry.name === part)) continue;
    if (entry.isDirectory()) out.push(...walk(full, skip));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const binaryExt = new Set(['.png', '.jpg', '.jpeg', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.zip', '.gz', '.svg']);
const textFiles = (dir, skip) => walk(dir, skip).filter((file) => !binaryExt.has(extname(file).toLowerCase()));

// 1. Source scan (CAP-1/CAP-2/CAP-4)
const scanRoots = ['template', 'build/templates', 'build/translations', 'package'];
const scanFiles = scanRoots.flatMap((dir) =>
  textFiles(join(root, dir), ['node_modules', 'template/media/css', 'template/media/js', 'template/media/images']),
);
const forbidden = [
  [/\bJ[A-Z][A-Za-z0-9_]*::/, 'legacy J* alias'],
  [/HtmlAssetRepository/, 'HtmlAssetRepository'],
  [/ScriptHelper/, 'ScriptHelper'],
  [/XTHtmlAssets/, 'XTHtmlAssets'],
  [/XTP_BUILD/, 'XTP_BUILD'],
  [/allowedScriptsAndStylesheets/, 'allowedScriptsAndStylesheets'],
];
for (const file of scanFiles) {
  const text = readFileSync(file, 'utf8');
  for (const [pattern, label] of forbidden) {
    if (pattern.test(text)) fail(`Source scan found ${label} in ${relative(root, file)}`);
  }
}
check('source scan (forbidden aliases/Extly/prefixer/allowlist)', failures.every((f) => !f.startsWith('Source scan')));

// 2. Template manifest identity and schema
const templateManifest = readFileSync(join(root, 'template', 'templateDetails.xml'), 'utf8');
const expectedPositions = ['topbar', 'below-top', 'menu', 'search', 'banner', 'top-a', 'top-b', 'main-top', 'main-bottom', 'breadcrumbs', 'sidebar-left', 'sidebar-right', 'bottom-a', 'bottom-b', 'footer', 'debug', 'error-403', 'error-404'];
const expectedParams = ['brand', 'logoFile', 'siteTitle', 'siteDescription', 'useFontScheme', 'systemFontBody', 'systemFontHeading', 'noteFontScheme', 'colorName', 'fluidContainer', 'stickyHeader', 'backTop'];
const posBlock = (templateManifest.match(/<positions>([\s\S]*?)<\/positions>/) || [])[1] || '';
const positions = [...posBlock.matchAll(/<position>([^<]+)<\/position>/g)].map((m) => m[1]);
check('template manifest has 18 Cassiopeia positions', positions.length === 18 && expectedPositions.every((p) => positions.includes(p)), `found ${positions.length}`);
check('template manifest drops legacy version="3.8"', !/version="3\.8/.test(templateManifest));
check('template manifest declares namespace/inheritable/media/languages', /<namespace\b/.test(templateManifest) && /<inheritable>1<\/inheritable>/.test(templateManifest) && /<media destination="templates\/site\/xttailwind" folder="media">/.test(templateManifest) && /<languages folder="language">/.test(templateManifest) && /en-GB\/tpl_xttailwind\.ini/.test(templateManifest) && /en-GB\/tpl_xttailwind\.sys\.ini/.test(templateManifest));
check('template manifest lists joomla.asset.json and no dev configs', /<filename>joomla\.asset\.json<\/filename>/.test(templateManifest) && !/package\.json|webpack\.config|postcss\.config|tailwind\.config/.test(templateManifest));
check('template manifest element name matches template alias/folder', /<name>xttailwind<\/name>/.test(templateManifest));
const params = [...templateManifest.matchAll(/<field\s+name="([^"]+)"/g)].map((m) => m[1]);
check('template manifest exposes 12 params', params.length === 12 && expectedParams.every((p) => params.includes(p)), `found ${params.join(', ')}`);
const manifestTokens = [...templateManifest.matchAll(/TPL_XTTAILWIND_[A-Z0-9_-]+/g)].map((m) => m[0]);
const langText = ['template/language/en-GB/tpl_xttailwind.ini', 'template/language/en-GB/tpl_xttailwind.sys.ini']
  .map((f) => existsSync(join(root, f)) ? readFileSync(join(root, f), 'utf8') : '')
  .join('\n');
check('template language files resolve all TPL_XTTAILWIND_* labels', manifestTokens.every((token) => langText.includes(`${token}=`)), manifestTokens.filter((t) => !langText.includes(`${t}=`)).join(', '));

// 3. Package manifest identity
const packageManifest = readFileSync(join(root, 'package', 'pkg_xttailwind.xml'), 'utf8');
check('package manifest identity strings', /<packagename>xttailwind<\/packagename>/.test(packageManifest) && /<file type="template" client="site" id="tpl_xttailwind">template<\/file>/.test(packageManifest));
check('package manifest drops library unit and stale version', !/<file type="library"/.test(packageManifest) && !/version="3\.8/.test(packageManifest));
check('package manifest declares installer scriptfile', /<scriptfile>script\.xttailwind\.php<\/scriptfile>/.test(packageManifest));

// 4. Rendered files token/undefined guard
const renderedFiles = [
  'template/templateDetails.xml',
  'template/language/en-GB/tpl_xttailwind.ini',
  'template/language/en-GB/tpl_xttailwind.sys.ini',
  'package/pkg_xttailwind.xml',
  'package/script.xttailwind.php',
];
for (const rel of renderedFiles) {
  const file = join(root, rel);
  if (!existsSync(file)) {
    fail(`Rendered file missing: ${rel}`);
    continue;
  }
  const text = readFileSync(file, 'utf8');
  const token = text.match(/\[[A-Z][A-Z0-9_]*\]/);
  if (token) fail(`Unresolved token ${token[0]} in ${rel}`);
  if (/\bundefined\b/.test(text)) fail(`Leftover undefined in ${rel}`);
}
check('rendered manifests/installer/language are token-free', failures.every((f) => !f.startsWith('Unresolved token') && !f.startsWith('Leftover undefined')));

// 5. Asset registry and source files
const assetRegistry = JSON.parse(readFileSync(join(root, 'template', 'joomla.asset.json'), 'utf8'));
const assetNames = new Set(assetRegistry.assets.map((asset) => `${asset.name}#${asset.type}`));
const requiredAssets = [
  'template.xttailwind.ltr#style',
  'template.xttailwind.rtl#style',
  'template.offline#style',
  'template.active.language#style',
  'template.user#style',
  'template.xttailwind#script',
  'template.active#script',
  'template.user#script',
  'template.xttailwind.ltr#preset',
  'template.xttailwind.rtl#preset',
  'searchtools#style',
  'fontawesome#style',
];
check('joomla.asset.json defines required Cassiopeia-compatible assets', requiredAssets.every((asset) => assetNames.has(asset)), [...assetNames].join(', '));
const cssOutputs = ['template/media/css/template.css', 'template/media/css/template-rtl.css', 'template/media/css/offline.css', 'template/media/css/editor.css', 'template/media/css/global/colors_standard.css', 'template/media/css/global/colors_alternative.css', 'template/media/css/global/fonts-local_roboto.css', 'template/media/css/system/searchtools/searchtools.min.css'];
check('generated CSS outputs exist', cssOutputs.every((rel) => existsSync(join(root, rel)) && statSync(join(root, rel)).size > 0));
const styles = readFileSync(join(root, 'template', 'src', 'styles.css'), 'utf8');
check('stylesheet uses Tailwind 4 CSS-first practices', /@import\s+"tailwindcss"/.test(styles) && /@theme\s*\{/.test(styles) && /@source\s+/.test(styles) && !/bootstrap/i.test(styles) && !/\.scss/.test(styles));

// 6. Build/release archive check
const version = /<version>([^<]+)<\/version>/.exec(templateManifest)?.[1] || '';
const zipPath = join(root, 'build', 'release', `pkg_xttailwind_v${version}.zip`);
check('v10 release archive exists', /^10\./.test(version) && existsSync(zipPath), version);
if (existsSync(zipPath)) {
  const entries = Object.keys(unzipSync(new Uint8Array(readFileSync(zipPath))));
  const requiredZip = [
    'pkg_xttailwind.xml',
    'script.xttailwind.php',
    'LICENSE.txt',
    'template/templateDetails.xml',
    'template/joomla.asset.json',
    'template/index.php',
    'template/component.php',
    'template/error.php',
    'template/offline.php',
    'template/media/css/template.css',
    'template/media/css/template-rtl.css',
    'template/media/css/offline.css',
    'template/media/js/template.js',
    'template/media/js/mod_menu/menu-metismenu.js',
    'template/language/en-GB/tpl_xttailwind.ini',
    'template/language/en-GB/tpl_xttailwind.sys.ini',
  ];
  check('archive contains required members', requiredZip.every((entry) => entries.includes(entry)), requiredZip.filter((entry) => !entries.includes(entry)).join(', '));
  const bad = entries.filter((entry) => /(^|\/)(\.git|node_modules|src|dist)(\/|$)|(^|\/)(package\.json|package-lock\.json|composer\.(json|lock)|(webpack|postcss|tailwind)\.config\.js|README\.md)$/.test(entry));
  check('archive excludes dev/legacy artifacts', bad.length === 0, bad.join(', '));
  const zipTemplate = unzipSync(new Uint8Array(readFileSync(zipPath)))['template/templateDetails.xml'];
  const zipText = zipTemplate ? strFromU8(zipTemplate) : '';
  check('archive template manifest is version 10 token-free', /<version>10\./.test(zipText) && !/\[[A-Z][A-Z0-9_]*\]/.test(zipText));
}

// 7. Root package metadata
const pkgJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
check('root package.json carries real v10 metadata and Node 24 engine', pkgJson.name === 'xt-tailwind-for-joomla' && /^10\./.test(pkgJson.version) && /24/.test(pkgJson.engines?.node || ''));
check('root dependencies have no webpack/Vite/PostCSS/Tailwind v3 chain', !Object.keys({ ...pkgJson.dependencies, ...pkgJson.devDependencies }).some((dep) => /webpack|vite|postcss|autoprefixer|cssnano/.test(dep)) && /4\.3\.5/.test(pkgJson.devDependencies?.tailwindcss || ''));

// 8. Class coverage
const coverage = spawnSync(process.execPath, [join(root, 'scripts', 'class-coverage.mjs')], { cwd: root, encoding: 'utf8' });
check('class-contract coverage clean', coverage.status === 0, (coverage.stderr || coverage.stdout).trim());

// 9. PHP lint all project PHP
const phpFiles = [
  ...walk(join(root, 'template'), ['node_modules', 'media/css']).filter((f) => f.endsWith('.php')),
  join(root, 'package', 'script.xttailwind.php'),
  join(root, 'build', 'templates', 'package', 'script.xttailwind.php'),
  join(root, 'scripts', 'preflight-check.php'),
];
for (const file of phpFiles) {
  const result = spawnSync('php', ['-l', file], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) fail(`php -l failed for ${relative(root, file)}: ${result.stderr || result.stdout}`);
}
check('php -l clean on all project PHP', failures.every((f) => !f.startsWith('php -l failed')));

// 10. Simulated installer preflight
const preflight = spawnSync('php', [join(root, 'scripts', 'preflight-check.php')], { cwd: root, encoding: 'utf8' });
check('installer preflight positive/negative check', preflight.status === 0, (preflight.stderr || preflight.stdout).trim());

if (failures.length > 0) {
  console.error(`\n[verify] FAIL (${failures.length})`);
  for (const item of failures) console.error(` - ${item}`);
  process.exit(1);
}
console.log(`[verify] PASS (${checks.length} gates)`);
for (const item of checks) console.log(` - ${item}`);
