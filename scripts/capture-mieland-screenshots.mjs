/** Regenerate screenshots: npm i -D playwright sharp && npx playwright install chromium && node scripts/capture-mieland-screenshots.mjs */
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '../public/images/case-studies/mieland');

const VIEWPORT = { width: 1440, height: 900 };
const CLIP = { width: 1440, height: 960 }; // 3:2 aspect for gallery

const PAGES = [
  {
    id: 'home',
    url: 'https://www.mielandmanuka.com/',
    scrollY: 0,
  },
  {
    id: 'shop',
    url: 'https://www.mielandmanuka.com/shop',
    scrollY: 0,
  },
  {
    id: 'product-mgo515',
    url: 'https://www.mielandmanuka.com/product/mgo515-manuka-honey',
    scrollY: 0,
  },
  {
    id: 'honey-guide',
    url: 'https://www.mielandmanuka.com/honey-guide',
    scrollY: 0,
  },
  {
    id: 'honey-guide-article',
    url: 'https://www.mielandmanuka.com/honey-guide/what-is-manuka-honey-and-why-is-it-special',
    scrollY: 0,
  },
  {
    id: 'contact',
    url: 'https://www.mielandmanuka.com/contact',
    scrollY: 0,
  },
  {
    id: 'quiz',
    url: 'https://www.mielandmanuka.com/quiz',
    scrollY: 0,
  },
  {
    id: 'trace',
    url: 'https://www.mielandmanuka.com/trace',
    scrollY: 0,
  },
  {
    id: 'our-story',
    url: 'https://www.mielandmanuka.com/our-story',
    scrollY: 0,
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
      if (await loc.isVisible({ timeout: 500 })) {
        await loc.click({ timeout: 2000 });
        await page.waitForTimeout(400);
      }
    } catch {
      /* ignore */
    }
  }

  await page.keyboard.press('Escape').catch(() => {});
}

async function waitForPageReady(page) {
  await page.waitForLoadState('load', { timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(2500);
  await page
    .evaluate(async () => {
      const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
      const imgs = Array.from(document.images).slice(0, 30);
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
        timeout(5000),
      ]);
    })
    .catch(() => {});
}

async function capturePage(browser, { id, url, scrollY }) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    locale: 'en-US',
  });
  const page = await context.newPage();

  try {
    const response = await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    if (!response || !response.ok()) {
      console.warn(`WARN ${id}: HTTP ${response?.status() ?? 'no response'} for ${url}`);
    }
    await waitForPageReady(page);
    await dismissOverlays(page);
    await page.waitForTimeout(500);
    await dismissOverlays(page);

    if (scrollY) {
      await page.evaluate((y) => window.scrollTo(0, y), scrollY);
      await page.waitForTimeout(800);
    }

    const pngPath = path.join(OUT_DIR, `${id}.png`);
    await page.screenshot({
      path: pngPath,
      clip: { x: 0, y: 0, ...CLIP },
      animations: 'disabled',
    });

    const webpPath = path.join(OUT_DIR, `${id}.webp`);
    await sharp(pngPath)
      .resize(1200, 800, { fit: 'cover', position: 'top' })
      .webp({ quality: 82 })
      .toFile(webpPath);

    fs.unlinkSync(pngPath);
    const stat = fs.statSync(webpPath);
    console.log(`OK ${id} -> ${webpPath} (${Math.round(stat.size / 1024)} KiB)`);
    return { id, ok: true };
  } catch (err) {
    console.error(`FAIL ${id}: ${err.message}`);
    return { id, ok: false, error: err.message };
  } finally {
    await context.close();
  }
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