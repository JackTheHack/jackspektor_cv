/** Regenerate screenshots: npm i -D playwright sharp && npx playwright install chromium && node scripts/capture-mieland-screenshots.mjs */
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '../public/images/case-studies/mieland');

const VIEWPORT_DEFAULT = { width: 1440, height: 900 };
const CLIP_DEFAULT = { width: 1440, height: 960 };

const PAGES = [
  {
    id: 'home',
    url: 'https://www.mielandmanuka.com/',
    expectPath: /^\/$/,
  },
  {
    id: 'shop',
    url: 'https://www.mielandmanuka.com/shop',
    expectPath: /\/shop/,
  },
  {
    id: 'product-mgo515',
    url: 'https://www.mielandmanuka.com/product/mgo515-manuka-honey',
    fallbackUrls: [
      'https://www.mielandmanuka.com/product/mgo300-manuka-honey',
    ],
    kind: 'product',
    viewport: { width: 1440, height: 1300 },
    clip: { width: 1440, height: 1300 },
    expectPath: /\/product\//,
  },
  {
    id: 'honey-guide',
    url: 'https://www.mielandmanuka.com/honey-guide',
    expectPath: /\/honey-guide\/?$/,
  },
  {
    id: 'honey-guide-article',
    url: 'https://www.mielandmanuka.com/honey-guide/what-is-manuka-honey-and-why-is-it-special',
    expectPath: /\/honey-guide\//,
  },
  {
    id: 'contact',
    url: 'https://www.mielandmanuka.com/contact',
    expectPath: /\/contact/,
  },
  {
    id: 'quiz',
    url: 'https://www.mielandmanuka.com/quiz',
    expectPath: /\/quiz/,
  },
  {
    id: 'trace',
    url: 'https://www.mielandmanuka.com/trace',
    expectPath: /\/trace/,
    clip: { width: 1440, height: 880 },
  },
  {
    id: 'our-story',
    url: 'https://www.mielandmanuka.com/our-story',
    expectPath: /\/our-story/,
  },
];

async function dismissOverlays(page) {
  const attempts = [
    'button:has-text("Accept")',
    'button:has-text("Accept All")',
    'button:has-text("I Agree")',
    'button:has-text("Got it")',
    'button:has-text("Continue")',
    'button:has-text("Enter")',
    'button:has-text("Yes")',
    '[data-testid="close"]',
    '[aria-label="Close"]',
    'button.close',
    '.modal button:has-text("Close")',
    '#onetrust-accept-btn-handler',
    '.cc-dismiss',
  ];

  for (const selector of attempts) {
    try {
      const loc = page.locator(selector).first();
      if (await loc.isVisible({ timeout: 300 })) {
        await loc.click({ timeout: 2000 });
        await page.waitForTimeout(300);
      }
    } catch {
      /* ignore */
    }
  }

  await page.keyboard.press('Escape').catch(() => {});
}

async function waitForPageReady(page) {
  await page.waitForLoadState('load', { timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(2000);
  await page
    .evaluate(async () => {
      const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
      const imgs = Array.from(document.images).slice(0, 40);
      await Promise.race([
        Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            });
          }),
        ),
        timeout(6000),
      ]);
    })
    .catch(() => {});
}

async function resetScrollToTop(page) {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function hidePromotionalChrome(page) {
  await page.evaluate(() => {
    const hide = (node) => {
      if (node instanceof HTMLElement) {
        node.style.setProperty('display', 'none', 'important');
      }
    };

    document.querySelectorAll('form, div, section').forEach((node) => {
      const text = (node.innerText || '').toLowerCase();
      if (
        text.includes('newsletter') ||
        (text.includes('sign up') && text.includes('15%')) ||
        (text.includes('save 15%') && text.includes('order'))
      ) {
        const rect = node.getBoundingClientRect();
        if (rect.height > 0 && rect.height < 220 && rect.width > 200) {
          hide(node);
        }
      }
    });

    document.querySelectorAll('a, button, span, div').forEach((el) => {
      const t = (el.textContent || '').trim();
      if (/^get 15% off$/i.test(t)) {
        let node = el;
        for (let i = 0; i < 6 && node; i++) {
          const rect = node.getBoundingClientRect();
          if (rect.width < 160 && rect.height < 160) {
            hide(node);
            break;
          }
          node = node.parentElement;
        }
      }
    });
  });
}

async function validateProductPage(page) {
  const url = page.url();
  if (!/\/product\//.test(url)) return false;
  const h1 = (await page.locator('h1').first().textContent()) || '';
  if (!/manuka|mgo/i.test(h1)) return false;
  const cartVisible = await page
    .getByRole('button', { name: /add to cart/i })
    .first()
    .isVisible()
    .catch(() => false);
  return cartVisible;
}

async function validatePageTop(page, pageDef) {
  await resetScrollToTop(page);
  const { pathname } = new URL(page.url());
  if (pageDef.expectPath && !pageDef.expectPath.test(pathname)) {
    return { ok: false, reason: `unexpected path ${pathname}` };
  }

  if (pageDef.kind === 'product') {
    const valid = await validateProductPage(page);
    if (!valid) return { ok: false, reason: 'product PDP not ready' };
    const scrollY = await page.evaluate(() => window.scrollY);
    if (scrollY > 5) return { ok: false, reason: `scrolled to ${scrollY}` };
    const faqAboveFold = await page
      .locator('text=/^Frequently Asked Questions$/i')
      .first()
      .isVisible()
      .catch(() => false);
    const h1Visible = await page.locator('h1').first().isVisible();
    if (faqAboveFold && !h1Visible) {
      return { ok: false, reason: 'FAQ visible instead of product h1' };
    }
  }

  if (pageDef.id === 'quiz') {
    const hero = await page
      .locator('text=/Find Your Perfect Manuka Match/i')
      .first()
      .isVisible()
      .catch(() => false);
    if (!hero) return { ok: false, reason: 'quiz hero missing' };
  }

  if (pageDef.id === 'trace') {
    const batch = await page
      .locator('text=/batch search|lot \\/ batch/i')
      .first()
      .isVisible()
      .catch(() => false);
    if (!batch) return { ok: false, reason: 'trace search UI missing' };
  }

  return { ok: true };
}

async function loadPage(page, url, pageDef) {
  const response = await page.goto(url, {
    waitUntil: 'load',
    timeout: 60000,
  });
  await waitForPageReady(page);
  await dismissOverlays(page);
  await resetScrollToTop(page);
  await hidePromotionalChrome(page);
  await dismissOverlays(page);
  await resetScrollToTop(page);
  await page.waitForTimeout(500);

  if (pageDef.kind === 'product') {
    await page
      .waitForSelector('h1', { timeout: 30000 })
      .catch(() => undefined);
    await page
      .getByRole('button', { name: /add to cart/i })
      .first()
      .waitFor({ state: 'visible', timeout: 30000 })
      .catch(() => undefined);
    await resetScrollToTop(page);
  }

  return response;
}

async function capturePage(browser, pageDef) {
  const urls = [pageDef.url, ...(pageDef.fallbackUrls || [])];
  let lastError = null;

  for (const url of urls) {
    const viewport = pageDef.viewport || VIEWPORT_DEFAULT;
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      locale: 'en-US',
    });
    const page = await context.newPage();

    try {
      const response = await loadPage(page, url, pageDef);
      if (!response || !response.ok()) {
        console.warn(
          `WARN ${pageDef.id}: HTTP ${response?.status() ?? 'no response'} for ${url}`,
        );
      }

      const validation = await validatePageTop(page, pageDef);
      if (!validation.ok) {
        lastError = validation.reason;
        console.warn(`WARN ${pageDef.id} @ ${url}: ${validation.reason}`);
        continue;
      }

      const clip = { x: 0, y: 0, ...(pageDef.clip || CLIP_DEFAULT) };
      const pngPath = path.join(OUT_DIR, `${pageDef.id}.png`);
      await page.screenshot({
        path: pngPath,
        clip,
        animations: 'disabled',
      });

      const webpPath = path.join(OUT_DIR, `${pageDef.id}.webp`);
      const resize =
        pageDef.kind === 'product'
          ? { fit: 'inside', background: '#ffffff' }
          : { fit: 'cover', position: 'top' };
      await sharp(pngPath)
        .resize(1200, 800, resize)
        .webp({ quality: 82 })
        .toFile(webpPath);

      fs.unlinkSync(pngPath);
      const stat = fs.statSync(webpPath);
      console.log(
        `OK ${pageDef.id} (${url}) -> ${webpPath} (${Math.round(stat.size / 1024)} KiB)`,
      );
      return { id: pageDef.id, ok: true, url };
    } catch (err) {
      lastError = err.message;
      console.error(`FAIL ${pageDef.id} @ ${url}: ${err.message}`);
    } finally {
      await context.close();
    }
  }

  return { id: pageDef.id, ok: false, error: lastError };
}

async function main() {
  console.log('Starting Mieland screenshot capture…');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const results = [];
  for (const pageDef of PAGES) {
    results.push(await capturePage(browser, pageDef));
  }
  await browser.close();
  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    console.error('Failed captures:', failed);
    process.exitCode = 1;
  }
}

main();