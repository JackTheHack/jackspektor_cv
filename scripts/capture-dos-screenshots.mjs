import { chromium } from 'playwright';

const base = 'http://localhost:3000/dos';
const outDir = '/opt/cursor/artifacts';

async function waitForDosReady(page) {
  await page.waitForSelector('.dos-app, .dos-boot', { timeout: 15000 });
  const boot = page.locator('.dos-boot');
  if (await boot.count()) {
    await boot.click({ timeout: 500 }).catch(() => {});
    await page.waitForSelector('.dos-app', { timeout: 5000 });
  }
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForSelector('.dos-boot', { timeout: 10000 });
  await page.waitForTimeout(80);
  await page.screenshot({ path: `${outDir}/dos-boot-screen.png`, fullPage: true });
  await waitForDosReady(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${outDir}/dos-desktop-profile.png`, fullPage: true });

  await page.locator('.dos-list-row', { hasText: 'EXPERTIS' }).first().click();
  await page.waitForTimeout(200);
  await page.locator('.dos-list-row', { hasText: 'FLUTTER' }).first().click();
  await page.waitForTimeout(200);
  await page.locator('.dos-list-row', { hasText: 'CASESTDY.TXT' }).first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${outDir}/dos-expertise-casestudy.png`, fullPage: true });

  await page.locator('.dos-img-btn').first().click({ timeout: 15000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${outDir}/dos-image-dialog.png`, fullPage: true });
  await page.keyboard.press('Escape');

  await page.goto(base, { waitUntil: 'networkidle' });
  await waitForDosReady(page);
  await page.locator('.dos-list-row', { hasText: 'SKILLS.DAT' }).first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${outDir}/dos-skills.png`, fullPage: true });

  await page.locator('.dos-list-row', { hasText: 'CONTACT.TXT' }).first().click();
  await page.waitForTimeout(200);
  await page.locator('.dos-list-row', { hasText: 'BLOG' }).first().click();
  await page.waitForTimeout(200);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base, { waitUntil: 'networkidle' });
  await waitForDosReady(page);
  await page.screenshot({ path: `${outDir}/dos-mobile.png`, fullPage: true });

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});