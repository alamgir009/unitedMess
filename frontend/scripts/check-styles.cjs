#!/usr/bin/env node
/* Lightweight zero-dependency style audit gate for UnitedMess frontend. */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

const COLOR_EXEMPT = new Set([
  'src/styles/variables.css',
  'src/styles/tokens.css',
  'src/styles/themes/light.css',
  'src/styles/themes/dark.css',
  'src/modules/analytics/styles/analytics-theme.css',
  'src/modules/analytics/styles/analytics-report.css',
]);

const NATIVE_SELECT_ALLOWLIST = new Set([
  'src/shared/components/ui/primitives/Select.jsx',
]);

const NATIVE_CHECK_ALLOWLIST = new Set([
  'src/shared/components/ui/primitives/Checkbox.jsx',
  'src/shared/components/ui/primitives/Radio.jsx',
  'src/modules/events/components/EventCalendar/CalendarDayEdit.jsx',
]);

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(css|js|jsx)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const violations = [];

for (const abs of walk(SRC)) {
  const rel = path.relative(ROOT, abs).replace(/\\/g, '/');
  const isJs = /\.(js|jsx)$/.test(rel);
  const content = fs.readFileSync(abs, 'utf8');
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;

    // 1. Native <select> in JSX outside shared Select primitive
    if (isJs && !NATIVE_SELECT_ALLOWLIST.has(rel) && /<select(\s|>|$)/.test(line)) {
      violations.push(`${rel}:${lineNo} native <select> outside shared Select primitive`);
    }

    // 2. Native checkbox/radio in JSX outside shared Checkbox/Radio primitives
    if (isJs && !NATIVE_CHECK_ALLOWLIST.has(rel) && /type=["'](checkbox|radio)["']/.test(line)) {
      violations.push(`${rel}:${lineNo} native checkbox/radio outside shared primitive`);
    }

    // 3. Raw color literals in edited shared stylesheets (ignoring hsl(var(--...)) wrappers)
    const isSharedStyleSurface =
      (rel.startsWith('src/shared/components/ui/') && rel.endsWith('.css')) ||
      (rel.startsWith('src/shared/components/layout/') && rel.endsWith('.css')) ||
      rel === 'src/modules/analytics/styles/analytics.css';

    if (isSharedStyleSurface && !COLOR_EXEMPT.has(rel)) {
      const stripped = line
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/, '')
        .replace(/hsla?\(\s*var\([^)]*\)(?:\s*\/\s*[^)]*)?\)/g, '');
      if (/(#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\()/.test(stripped)) {
        violations.push(`${rel}:${lineNo} raw color literal in shared stylesheet (use theme tokens)`);
      }
    }

    // 4. Shared UI/layout controls and Batch 3 surfaces must not carry hover-lift classes or width toast animations
    if (
      (rel.startsWith('src/shared/components/ui/') ||
        rel.startsWith('src/shared/components/layout/') ||
        rel.includes('CalendarCell') ||
        rel.includes('MessBillInvoice') ||
        rel.includes('RowActions')) &&
      /\bhover:-translate-y-(0\.5|px)\b/.test(line)
    ) {
      violations.push(`${rel}:${lineNo} hover:-translate-y lift on cleaned surface`);
    }

    if (rel === 'src/shared/components/ui/SearchBar/SearchBar.jsx' && /\bmax-h-\[500px\]/.test(line)) {
      violations.push(`${rel}:${lineNo} layout-triggering max-h transition in SearchBar`);
    }

    // 5. Tokenized record cards and admin views must not use inline CSS style={}
    const isTokenizedRecordCardSurface =
      rel.startsWith('src/shared/components/ui/RecordCard/') ||
      rel.includes('/MealStatsBar/') ||
      rel.includes('/MealList/') ||
      rel.includes('/AdminMealView/') ||
      rel.includes('/MarketStatsBar/') ||
      rel.includes('/MarketList/') ||
      rel.includes('/AdminMarketView/') ||
      rel.includes('/PaymentStatsBar/') ||
      rel.includes('/PaymentList/') ||
      rel.includes('/AdminPaymentView/');

    if (isJs && isTokenizedRecordCardSurface && /\bstyle=\{\{?/.test(line)) {
      violations.push(`${rel}:${lineNo} inline style attribute in tokenized record card surface`);
    }
  });
}

if (violations.length > 0) {
  console.error(`Style check failed (${violations.length} issue${violations.length === 1 ? '' : 's'}):`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log('check-styles: ok');
