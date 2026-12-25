// Smoke + interaction checks using the locally installed Chrome/Edge.
// Usage: npm run qa   (dev server must be running on :5173; override with QA_BASE and CHROME_PATH)
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { resolveChrome } from './chrome.mjs';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:5173';
const OUT = path.resolve('qa-shots');
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: resolveChrome(),
  headless: true,
});

const failures = [];
const notes = [];
const check = (name, cond, extra = '') => {
  if (cond) notes.push(`PASS ${name}`);
  else failures.push(`FAIL ${name}${extra ? ` - ${extra}` : ''}`);
};

async function newPage(viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => errors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText}`));
  return { ctx, page, errors };
}

const PAGES = ['index.html', 'works.html', 'stack.html', 'process.html', '404.html'];

// Teks yang lebih lebar dari kotaknya (mis. satu kata panjang di heading) akan menabrak kolom sebelah.
async function textOverflows(page) {
  return page.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,dl,dt,dd,.tag,.chip')) {
      if (el.closest('.sr-only, [aria-hidden="true"], svg, .marquee')) continue;
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
        bad.push(`${el.tagName.toLowerCase()} "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 36)}" (${el.scrollWidth}>${el.clientWidth})`);
      }
    }
    return bad.slice(0, 5);
  });
}

async function revealAll(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const step = Math.round(window.innerHeight * 0.6);
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 150));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
}

// ---------------------------------------------------------------- desktop
{
  const { ctx, page, errors } = await newPage({ width: 1440, height: 900 });

  for (const p of PAGES) {
    const res = await page.goto(`${BASE}/${p}`, { waitUntil: 'load' });
    await page.waitForTimeout(350);
    check(`${p} loads 200`, res.status() === 200, `status ${res.status()}`);
    check(`${p} sprite injected`, (await page.locator('#icon-sprite symbol').count()) > 80);
    const leftovers = await page.locator('i[data-icon]').count();
    notes.push(`INFO ${p}: ${leftovers} unhydrated static icon placeholder(s) (expected 0) | remaining <i> incl. Alpine templates: ${await page.locator('i').count()}`);
    check(`${p} no horizontal overflow @1440`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `scrollWidth ${await page.evaluate(() => document.documentElement.scrollWidth)}`);
    const over1440 = await textOverflows(page);
    check(`${p} no text box overflow @1440`, over1440.length === 0, over1440.join(' | '));
    check(`${p} no console/network errors`, errors.length === 0, errors.join(' | '));
    errors.length = 0;
  }

  // ---- home
  await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  check('home: 0 unhydrated icons outside templates', (await page.evaluate(() => [...document.querySelectorAll('i[data-icon]')].filter((el) => !el.closest('template')).length)) === 0);
  await revealAll(page);
  const hiddenReveals = await page.evaluate(() => [...document.querySelectorAll('.reveal')].filter((el) => !el.classList.contains('reveal-visible')).length);
  check('home: all reveal blocks became visible after scroll', hiddenReveals === 0, `${hiddenReveals} still hidden`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'home-desktop-top.png') });
  await page.screenshot({ path: path.join(OUT, 'home-desktop-full.png'), fullPage: true });

  // copy email
  await page.locator('#kontak').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: /Salin email/i }).first().click();
  await page.waitForTimeout(250);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  check('home: copy email copies address', clip === 'farrasahmad2006@gmail.com', clip);

  // contact form validation
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(200);
  check('home: empty form shows 3 errors', (await page.locator('#contact-name-error:visible, #contact-email-error:visible, #contact-message-error:visible').count()) === 3);
  await page.fill('#contact-name', 'Rani');
  await page.fill('#contact-email', 'rani@example.com');
  await page.fill('#contact-message', 'Halo Farras, saya ingin diskusi proyek website untuk komunitas kami.');
  let mailtoUrl = '';
  await page.exposeFunction('__qaMailto', (u) => { mailtoUrl = u; });
  await page.evaluate(() => {
    // intercept navigation attempts to mailto:
    const desc = Object.getOwnPropertyDescriptor(window.Location.prototype, 'href');
    void desc;
  });
  // just validate state after submit (navigation to mailto is handled by the browser externally)
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(300);
  const fallbackVisible = await page.locator('a[x-ref="fallback"]').isVisible();
  check('home: valid form shows fallback panel', fallbackVisible);
  const fallbackHref = await page.locator('a[x-ref="fallback"]').getAttribute('href');
  check('home: mailto href encodes form data', fallbackHref?.startsWith('mailto:farrasahmad2006@gmail.com?subject=') && fallbackHref.includes(encodeURIComponent('Rani')), fallbackHref || '');

  // scroll progress & back-to-top
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(300);
  const topVisible = await page.getByRole('button', { name: 'Kembali ke atas halaman' }).isVisible();
  check('home: back-to-top appears after scroll', topVisible);
  await page.getByRole('button', { name: 'Kembali ke atas halaman' }).click();
  await page.waitForTimeout(900);
  check('home: back-to-top scrolls up', (await page.evaluate(() => window.scrollY)) < 50);

  // ---- works
  await page.goto(`${BASE}/works.html`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'works-desktop-top.png') });
  await revealAll(page);
  check('works: 8 cards rendered', (await page.locator('.project-card').count()) === 8);
  const btnTexts = (await page.locator('[role="group"] button').evaluateAll((els) => els.map((el) => el.textContent.replace(/\s+/g, ' ').trim())));
  check('works: counts buttons 8/4/4', JSON.stringify(btnTexts) === JSON.stringify(['Semua 8', 'Web 4', 'AI & Data 4']), JSON.stringify(btnTexts));
  await page.getByRole('button', { name: /^Web/ }).click();
  await page.waitForTimeout(350);
  let visibleCards = await page.locator('.project-card:visible').count();
  check('works: Web filter shows 4 cards', visibleCards === 4, `visible=${visibleCards}`);
  check('works: Web filter aria-pressed', (await page.getByRole('button', { name: /^Web/ }).getAttribute('aria-pressed')) === 'true');
  await page.getByRole('button', { name: /^AI & Data/ }).click();
  await page.waitForTimeout(350);
  visibleCards = await page.locator('.project-card:visible').count();
  check('works: AI filter shows 4 cards', visibleCards === 4, `visible=${visibleCards}`);
  await page.getByRole('button', { name: /^Semua/ }).click();
  await page.waitForTimeout(350);
  check('works: Semua filter shows 8 cards', (await page.locator('.project-card:visible').count()) === 8);
  await page.screenshot({ path: path.join(OUT, 'works-desktop-full.png'), fullPage: true });

  // modal open via card, icons hydrated, focus moves, Esc closes
  await page.locator('.project-card a[aria-label*="JKN Analytics"]').first().click();
  await page.waitForTimeout(550);
  const modal = page.locator('[role="dialog"]');
  check('works: modal opens', await modal.isVisible());
  check('works: modal shows JKN title', (await page.locator('#modal-title').textContent()).trim() === 'JKN Analytics');
  check('works: modal hash updated', (await page.evaluate(() => location.hash)) === '#jkn');
  check('works: modal dynamic icons hydrated', (await page.evaluate(() => [...document.querySelectorAll('[role="dialog"] i[data-icon]')].filter((el) => !el.closest('template')).length)) === 0);
  check('works: modal repo link present', (await page.locator('[role="dialog"] a[href*="jkn-analytics"]').count()) === 1);
  check('works: focus moved into modal', await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Tutup detail proyek'));
  await page.screenshot({ path: path.join(OUT, 'works-modal-jkn.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);
  check('works: Esc closes modal', !(await modal.isVisible()));
  check('works: hash cleared on close', (await page.evaluate(() => location.hash)) === '');
  check('works: body scroll restored', (await page.evaluate(() => getComputedStyle(document.body).overflow)) !== 'hidden');

  // open via hash deep link
  await page.goto(`${BASE}/works.html#focus`, { waitUntil: 'load' });
  await page.waitForTimeout(700);
  check('works: deep link #focus auto-opens modal', await modal.isVisible());
  check('works: deep link shows Focus in Flux', (await page.locator('#modal-title').textContent()).trim() === 'Focus in Flux');
  check('works: Focus demo link present', (await page.locator('[role="dialog"] a[href="https://focus-in-flux.vercel.app"]').count()) === 1);
  check('works: deep link dynamic icons hydrated', (await page.evaluate(() => [...document.querySelectorAll('[role="dialog"] i[data-icon]')].filter((el) => !el.closest('template')).length)) === 0);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  // open a project without links (dashboard) to confirm no empty link row/layout issue
  await page.locator('.project-card a[aria-label*="Dashboard Sentimen"]').first().click();
  await page.waitForTimeout(500);
  check('works: modal for project without links', (await page.locator('#modal-title').textContent()).trim() === 'Dashboard Sentimen' && (await page.locator('[role="dialog"] a[target="_blank"]:visible').count()) === 0);
  await page.keyboard.press('Escape');

  // ---- stack
  await page.goto(`${BASE}/stack.html`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await revealAll(page);
  check('stack: no hidden reveals', (await page.locator('.reveal:not(.reveal-visible)').count()) === 0);
  await page.screenshot({ path: path.join(OUT, 'stack-desktop-top.png') });
  await page.screenshot({ path: path.join(OUT, 'stack-desktop-full.png'), fullPage: true });

  // ---- process
  await page.goto(`${BASE}/process.html`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await revealAll(page);
  check('process: 8 timeline items', (await page.locator('.timeline-item').count()) === 8);
  check('process: no hidden reveals', (await page.locator('.reveal:not(.reveal-visible)').count()) === 0);
  // dot alignment vs line at desktop
  const align = await page.evaluate(() => {
    const dot = document.querySelector('.timeline-dot');
    const item = document.querySelector('.timeline-item');
    const lineX = item.getBoundingClientRect().left + item.getBoundingClientRect().width; // left column right edge = 50% of timeline
    const dotRect = dot.getBoundingClientRect();
    return { delta: Math.round((dotRect.left + dotRect.width / 2 - lineX) * 10) / 10 };
  });
  check('process: first timeline dot centered on line (desktop)', Math.abs(align.delta) <= 1.5, `delta=${align.delta}px`);
  await page.screenshot({ path: path.join(OUT, 'process-desktop-top.png') });
  await page.screenshot({ path: path.join(OUT, 'process-desktop-full.png'), fullPage: true });

  await ctx.close();
}

// ---------------------------------------------------------------- mobile
{
  const { ctx, page, errors } = await newPage({ width: 390, height: 844 });

  for (const p of PAGES) {
    await page.goto(`${BASE}/${p}`, { waitUntil: 'load' });
    await page.waitForTimeout(350);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`mobile ${p}: no horizontal overflow`, sw <= 391, `scrollWidth=${sw}`);
    const over390 = await textOverflows(page);
    check(`mobile ${p}: no text box overflow @390`, over390.length === 0, over390.join(' | '));
    check(`mobile ${p}: no console errors`, errors.length === 0, errors.join(' | '));
    errors.length = 0;
  }

  await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(OUT, 'home-mobile-top.png') });
  const menuBtn = page.locator('button[aria-controls="mobile-menu"]');
  await menuBtn.click();
  await page.waitForTimeout(450);
  check('mobile: menu opens (aria-expanded)', (await menuBtn.getAttribute('aria-expanded')) === 'true');
  check('mobile: menu panel visible', await page.locator('#mobile-menu').isVisible());
  await page.screenshot({ path: path.join(OUT, 'home-mobile-menu.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);
  check('mobile: Esc closes menu', (await menuBtn.getAttribute('aria-expanded')) === 'false');
  await revealAll(page);
  await page.screenshot({ path: path.join(OUT, 'home-mobile-full.png'), fullPage: true });

  await page.goto(`${BASE}/works.html`, { waitUntil: 'load' });
  await page.waitForTimeout(350);
  await revealAll(page);
  await page.screenshot({ path: path.join(OUT, 'works-mobile-full.png'), fullPage: true });
  await page.locator('.project-card a[aria-label*="Mirota"]').first().click();
  await page.waitForTimeout(600);
  check('mobile: modal opens & fits viewport', await page.evaluate(() => {
    const panel = document.querySelector('[role="dialog"] [x-ref="modal"]');
    if (!panel) return false;
    const r = panel.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight + 1 && r.left >= 0 && r.right <= window.innerWidth + 1;
  }));
  await page.screenshot({ path: path.join(OUT, 'works-mobile-modal.png') });

  await page.goto(`${BASE}/process.html`, { waitUntil: 'load' });
  await page.waitForTimeout(350);
  const mobileAlign = await page.evaluate(() => {
    const dot = document.querySelector('.timeline-dot');
    const item = document.querySelector('.timeline-item');
    const dotRect = dot.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    // line is at left: 1.15rem + 2px relative to the timeline (== item's left edge)
    const lineX = itemRect.left + (1.15 * 16 + 2);
    return { delta: Math.round((dotRect.left + dotRect.width / 2 - lineX) * 10) / 10 };
  });
  check('mobile process: first timeline dot centered on line', Math.abs(mobileAlign.delta) <= 1.5, `delta=${mobileAlign.delta}px`);
  await revealAll(page);
  await page.screenshot({ path: path.join(OUT, 'process-mobile-full.png'), fullPage: true });

  await ctx.close();
}

// ---------------------------------------------------------------- narrow mobile
{
  const { ctx, page, errors } = await newPage({ width: 320, height: 720 });

  for (const p of PAGES) {
    await page.goto(`${BASE}/${p}`, { waitUntil: 'load' });
    await page.waitForTimeout(350);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`narrow ${p}: no horizontal overflow @320`, sw <= 321, `scrollWidth=${sw}`);
    const over320 = await textOverflows(page);
    check(`narrow ${p}: no text box overflow @320`, over320.length === 0, over320.join(' | '));
    check(`narrow ${p}: no console errors`, errors.length === 0, errors.join(' | '));
    errors.length = 0;
  }

  await ctx.close();
}

// ---------------------------------------------------------------- no-JS + reduced motion
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
  await page.waitForTimeout(1800);
  const nojs = await page.evaluate(() => ({
    reveal: getComputedStyle(document.querySelector('.reveal')).opacity,
    hero: getComputedStyle(document.querySelector('.hero-rise')).opacity,
    photo: getComputedStyle(document.querySelector('.hero-zoom')).opacity,
    formAction: document.querySelector('#kontak form')?.getAttribute('action'),
  }));
  check('no-JS: reveals visible', nojs.reveal === '1', nojs.reveal);
  check('no-JS: hero copy visible after CSS animation', nojs.hero === '1', nojs.hero);
  check('no-JS: hero photo visible after CSS animation', nojs.photo === '1', nojs.photo);
  check('no-JS: contact form has mailto fallback', nojs.formAction === 'mailto:farrasahmad2006@gmail.com', String(nojs.formAction));
  await page.screenshot({ path: path.join(OUT, 'home-nojs.png'), fullPage: true });
  await ctx.close();
}

await browser.close();

console.log(notes.join('\n'));
if (failures.length) {
  console.log('\n' + failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('\nALL CHECKS PASSED');
}
