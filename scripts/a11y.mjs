// Accessibility audit with axe-core (run `npm run dev` first; override with QA_BASE and CHROME_PATH).
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolveChrome } from './chrome.mjs';

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173';

const browser = await chromium.launch({
  executablePath: resolveChrome(),
  headless: true,
});

async function run(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const res = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    });
    return res.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 40).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.split('\n').slice(1, 3).join(' ') })),
      count: v.nodes.length,
    }));
  });
}

async function revealAll(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const step = Math.round(window.innerHeight * 0.6);
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 120));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
}

let total = 0;
for (const viewport of [{ width: 1440, height: 900, name: 'desktop' }, { width: 390, height: 844, name: 'mobile' }]) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  for (const p of ['index.html', 'works.html', 'stack.html', 'process.html', '404.html']) {
    await page.goto(`${BASE}/${p}`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await revealAll(page);
    const v = await run(page);
    total += v.length;
    console.log(`\n=== ${viewport.name} ${p}: ${v.length} violation type(s)`);
    for (const x of v) {
      console.log(`- [${x.impact}] ${x.id} (${x.count}) — ${x.help}`);
      x.nodes.forEach((n) => console.log(`    ${n.target}: ${n.summary}`));
    }
  }
  // modal state
  await page.goto(`${BASE}/works.html#jkn`, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const v = await run(page);
  total += v.length;
  console.log(`\n=== ${viewport.name} works.html modal open: ${v.length} violation type(s)`);
  for (const x of v) {
    console.log(`- [${x.impact}] ${x.id} (${x.count}) — ${x.help}`);
    x.nodes.forEach((n) => console.log(`    ${n.target}: ${n.summary}`));
  }
  await ctx.close();
}
await browser.close();
console.log(`\nTOTAL violation types: ${total}`);
