#!/usr/bin/env node
/**
 * XT Tailwind build: Tailwind CSS 4.3 production build, manifest/translation
 * rendering, token/archive guards, and Joomla package zip creation.
 */
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const releaseDir = join(root, 'build', 'release');
const cssOnly = process.argv.includes('--css-only');
const requiredEnvKeys = [
  'EXTENSION_NAME',
  'EXTENSION_ALIAS',
  'EXTENSION_CLASS_NAME',
  'EXTENSION_DESC',
  'EXTENSION_CDN',
  'TRANSLATION_KEY',
  'RELEASE_VERSION',
  'LICENSE',
  'LICENSE_CODE',
  'AUTHOR',
  'AUTHOR_URL',
  'AUTHOR_EMAIL',
  'COPYRIGHT',
  'MANIFEST_COPYRIGHT',
  'TRANSLATION_COPYRIGHT',
  'PHP_COPYRIGHT',
  'JS_COPYRIGHT',
  'CSS_COPYRIGHT',
];

function fail(message) {
  console.error(`\n[build] FAIL: ${message}`);
  process.exit(1);
}

function loadEnv() {
  const candidates = [
    process.env.XT_ENV_FILE,
    join(root, '.env-dist'),
    join(root, '.env'),
  ].filter(Boolean);
  const file = candidates.find((candidate) => existsSync(candidate));
  if (!file) fail('No build-vars file found (.env-dist or .env)');

  const definitions = {};
  for (const rawLine of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const index = line.indexOf('=');
    if (index < 1) continue;
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    value = value.replace(/%CR%/g, '\n').replace(/%TAB%/g, '\t');
    definitions[key] = value;
  }

  const missing = requiredEnvKeys.filter((key) => !definitions[key] || !String(definitions[key]).trim());
  if (missing.length > 0) fail(`Missing or empty build-vars keys: ${missing.join(', ')}`);

  const now = new Date();
  definitions.DATE = process.env.BUILD_DATE || now.toISOString().slice(0, 10);
  definitions.YEAR = definitions.DATE.slice(0, 4);
  return definitions;
}

function renderContent(content, definitions) {
  const ordered = [
    ['[MANIFEST_COPYRIGHT]', definitions.MANIFEST_COPYRIGHT],
    ['; [TRANSLATION_COPYRIGHT]', definitions.TRANSLATION_COPYRIGHT],
    ['// [PHP_COPYRIGHT]', definitions.PHP_COPYRIGHT],
    ['/* [CSS_COPYRIGHT] */', definitions.CSS_COPYRIGHT],
    ['// [JS_COPYRIGHT]', definitions.JS_COPYRIGHT],
    ['[COPYRIGHT]', definitions.COPYRIGHT],
    ['[AUTHOR_EMAIL]', definitions.AUTHOR_EMAIL],
    ['[AUTHOR_URL]', definitions.AUTHOR_URL],
    ['[AUTHOR]', definitions.AUTHOR],
    ['[EXTENSION_CDN]', definitions.EXTENSION_CDN],
    ['[EXTENSION_CLASS_NAME]', definitions.EXTENSION_CLASS_NAME],
    ['[EXTENSION_ALIAS]', definitions.EXTENSION_ALIAS],
    ['[EXTENSION_DESC]', definitions.EXTENSION_DESC],
    ['[EXTENSION_NAME]', definitions.EXTENSION_NAME],
    ['[LICENSE_CODE]', definitions.LICENSE_CODE],
    ['[LICENSE]', definitions.LICENSE],
    ['[RELEASE_VERSION]', definitions.RELEASE_VERSION],
    ['[TRANSLATION_KEY]', definitions.TRANSLATION_KEY],
    ['[DATE]', definitions.DATE],
    ['[YEAR]', definitions.YEAR],
  ];
  let output = content;
  for (const [token, value] of ordered) {
    output = output.split(token).join(value);
  }
  return output;
}

function walkFiles(dir) {
  const files = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

function renderSources(definitions) {
  const mapping = [
    [join(root, 'build', 'templates'), root],
    [join(root, 'build', 'translations'), root],
  ];
  const rendered = [];
  for (const [sourceRoot, destRoot] of mapping) {
    for (const file of walkFiles(sourceRoot)) {
      const rel = relative(sourceRoot, file);
      const dest = join(destRoot, rel);
      const text = renderContent(readFileSync(file, 'utf8'), definitions);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, text);
      rendered.push(dest);
    }
  }
  for (const file of rendered) {
    const text = readFileSync(file, 'utf8');
    const leftover = text.match(/\[[A-Z][A-Z0-9_]*\]/);
    if (leftover) fail(`Unresolved token ${leftover[0]} in ${relative(root, file)}`);
    if (/\bundefined\b/.test(text)) fail(`Leftover "undefined" in ${relative(root, file)}`);
  }
  return rendered;
}

function tailwind(args) {
  const cli = join(root, 'node_modules', '@tailwindcss', 'cli', 'dist', 'index.mjs');
  if (!existsSync(cli)) fail('Tailwind CLI not installed. Run npm install first.');
  const result = spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) {
    fail(`Tailwind CLI failed: tailwindcss ${args.join(' ')}\n${result.stderr || result.stdout}`);
  }
}

function buildCss() {
  const srcDir = join(root, 'template', 'src');
  const outDir = join(root, 'template', 'media', 'css');
  mkdirSync(outDir, { recursive: true });
  mkdirSync(join(outDir, 'global'), { recursive: true });
  mkdirSync(join(outDir, 'system', 'searchtools'), { recursive: true });

  tailwind(['-i', join(srcDir, 'styles.css'), '-o', join(outDir, 'template.css')]);
  tailwind(['-i', join(srcDir, 'rtl.css'), '-o', join(outDir, 'template-rtl.css')]);
  tailwind(['-i', join(srcDir, 'offline.css'), '-o', join(outDir, 'offline.css')]);
  tailwind(['-i', join(srcDir, 'editor.css'), '-o', join(outDir, 'editor.css')]);
  tailwind(['-i', join(srcDir, 'searchtools.css'), '-o', join(outDir, 'system', 'searchtools', 'searchtools.min.css'), '--minify']);

  for (const file of ['colors_standard.css', 'colors_alternative.css', 'fonts-local_roboto.css']) {
    cpSync(join(srcDir, 'global', file), join(outDir, 'global', file));
  }
  const expected = [
    'template.css',
    'template-rtl.css',
    'offline.css',
    'editor.css',
    join('global', 'colors_standard.css'),
    join('global', 'colors_alternative.css'),
    join('global', 'fonts-local_roboto.css'),
    join('system', 'searchtools', 'searchtools.min.css'),
  ];
  for (const file of expected) {
    const full = join(outDir, file);
    if (!existsSync(full) || statSync(full).size === 0) fail(`Missing or empty generated CSS: ${file}`);
  }
}

function coverage() {
  const result = spawnSync(process.execPath, [join(root, 'scripts', 'class-coverage.mjs')], {
    cwd: root,
    encoding: 'utf8',
  });
  process.stdout.write(result.stdout || '');
  if (result.status !== 0) fail(`Class-contract coverage failed:\n${result.stderr || result.stdout}`);
}

function ensureDirectoryClean(dir) {
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

function stagePackage(version, definitions) {
  ensureDirectoryClean(releaseDir);
  const pkgDir = join(releaseDir, `pkg_${definitions.EXTENSION_ALIAS}_v${version}`);
  mkdirSync(pkgDir, { recursive: true });

  const rootFiles = [
    ['package/pkg_xttailwind.xml', 'pkg_xttailwind.xml'],
    ['package/script.xttailwind.php', 'script.xttailwind.php'],
    ['package/LICENSE.txt', 'LICENSE.txt'],
  ];
  for (const [source, dest] of rootFiles) {
    const full = join(root, source);
    if (!existsSync(full)) fail(`Missing package file: ${source}`);
    cpSync(full, join(pkgDir, dest));
  }

  const templateDir = join(root, 'template');
  const templateDest = join(pkgDir, 'template');
  const templateFiles = [
    'templateDetails.xml',
    'joomla.asset.json',
    'index.php',
    'component.php',
    'error.php',
    'offline.php',
  ];
  const templateFolders = ['html', 'language', 'media'];
  for (const file of templateFiles) {
    const full = join(templateDir, file);
    if (!existsSync(full)) fail(`Missing template file: template/${file}`);
    mkdirSync(dirname(join(templateDest, file)), { recursive: true });
    cpSync(full, join(templateDest, file));
  }
  for (const folder of templateFolders) {
    const full = join(templateDir, folder);
    if (!existsSync(full)) fail(`Missing template folder: template/${folder}`);
    cpSync(full, join(templateDest, folder), { recursive: true });
  }

  const requiredMembers = [
    'pkg_xttailwind.xml',
    'script.xttailwind.php',
    'LICENSE.txt',
    'template/templateDetails.xml',
    'template/joomla.asset.json',
    'template/index.php',
    'template/component.php',
    'template/error.php',
    'template/offline.php',
    'template/html/mod_menu/dropdown-metismenu.php',
    'template/html/mod_custom/banner.php',
    'template/html/tinymce/index.html',
    'template/media/js/template.js',
    'template/media/js/mod_menu/menu-metismenu.js',
    'template/media/css/template.css',
    'template/media/css/template-rtl.css',
    'template/media/css/offline.css',
    'template/media/css/editor.css',
    'template/media/css/global/colors_standard.css',
    'template/media/css/global/colors_alternative.css',
    'template/media/css/global/fonts-local_roboto.css',
    'template/media/css/system/searchtools/searchtools.min.css',
    'template/media/images/logo.svg',
    'template/media/images/template_preview.png',
    'template/media/images/template_thumbnail.png',
    'template/language/en-GB/tpl_xttailwind.ini',
    'template/language/en-GB/tpl_xttailwind.sys.ini',
  ];
  for (const member of requiredMembers) {
    if (!existsSync(join(pkgDir, member))) fail(`Required archive member missing: ${member}`);
  }

  const forbidden = [
    /(^|\/)\.git(\/|$)/,
    /(^|\/)node_modules(\/|$)/,
    /(^|\/)src(\/|$)/,
    /(^|\/)dist(\/|$)/,
    /(^|\/)package\.json$/,
    /(^|\/)package-lock\.json$/,
    /(^|\/)composer\.(json|lock)$/,
    /(^|\/)(webpack|postcss|tailwind)\.config\.js$/,
    /(^|\/)README\.md$/,
  ];
  const stagedFiles = walkFiles(pkgDir);
  for (const file of stagedFiles) {
    const rel = relative(pkgDir, file).split(sep).join('/');
    if (forbidden.some((pattern) => pattern.test(rel))) fail(`Forbidden file staged: ${rel}`);
    if (['.php', '.xml', '.json', '.ini', '.css', '.js', '.html', '.txt'].includes(extname(file))) {
      const text = readFileSync(file, 'utf8');
      const leftover = text.match(/\[[A-Z][A-Z0-9_]*\]/);
      if (leftover) fail(`Unresolved token ${leftover[0]} in staged ${rel}`);
      if (/\bundefined\b/.test(text)) fail(`Leftover "undefined" in staged ${rel}`);
    }
  }

  const zipEntries = {};
  const fixedMtime = new Date(`${definitions.DATE}T00:00:00Z`);
  for (const file of stagedFiles.sort()) {
    const rel = relative(pkgDir, file).split(sep).join('/');
    zipEntries[rel] = [new Uint8Array(readFileSync(file)), { mtime: fixedMtime }];
  }
  const zipPath = join(releaseDir, `pkg_${definitions.EXTENSION_ALIAS}_v${version}.zip`);
  writeFileSync(zipPath, zipSync(zipEntries, { level: 9 }));
  return { pkgDir, zipPath, fileCount: stagedFiles.length };
}

const definitions = loadEnv();
if (!/^10\./.test(definitions.RELEASE_VERSION)) {
  fail(`RELEASE_VERSION must be a v10 major release (got ${definitions.RELEASE_VERSION})`);
}
buildCss();
if (cssOnly) {
  console.log('[build] CSS built only.');
  process.exit(0);
}
renderSources(definitions);
coverage();
const result = stagePackage(definitions.RELEASE_VERSION, definitions);
console.log(`[build] Wrote ${relative(root, result.zipPath)} (${result.fileCount} files)`);
console.log(`[build] Staged ${relative(root, result.pkgDir)}/`);
