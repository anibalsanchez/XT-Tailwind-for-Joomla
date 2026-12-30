#!/usr/bin/env node
/**
 * Compare the Cassiopeia used/observed class contract against the generated
 * Tailwind stylesheet and fail when any contract class has no selector.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const contractPath = join(
  root,
  '_bmad-output',
  'specs',
  'spec-xttailwind-joomla-modernization',
  'class-contract.md',
);
const cssPath = join(root, 'template', 'media', 'css', 'template.css');

if (!existsSync(contractPath)) {
  console.error(`[coverage] Missing class contract: ${contractPath}`);
  process.exit(1);
}
if (!existsSync(cssPath)) {
  console.error(`[coverage] Missing generated stylesheet: ${cssPath}`);
  process.exit(1);
}

const contract = readFileSync(contractPath, 'utf8');
const match = contract.match(/## Coverage target[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/);
if (!match) {
  console.error('[coverage] Could not find the coverage target class list in class-contract.md');
  process.exit(1);
}
const required = [...new Set(match[1].split(/\s+/).filter(Boolean))];
const css = readFileSync(cssPath, 'utf8');
const missing = required.filter((name) => {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return !new RegExp(`\\.${escaped}(?![A-Za-z0-9_-])`).test(css);
});

console.log(`[coverage] Contract classes: ${required.length}; covered: ${required.length - missing.length}; missing: ${missing.length}`);
if (missing.length > 0) {
  console.error(`[coverage] Missing selectors: ${missing.join(' ')}`);
  process.exit(1);
}
