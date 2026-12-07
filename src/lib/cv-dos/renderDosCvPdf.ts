import chromium from '@sparticuz/chromium';
import { headers } from 'next/headers';
import puppeteer from 'puppeteer-core';
import { DOS_ROWS } from './dimensions';

function resolveBaseUrl(): string {
  const h = headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'http';
  if (host) {
    return `${proto}://${host}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  const port = process.env.PORT ?? '3000';
  return `http://127.0.0.1:${port}`;
}

async function launchBrowser() {
  const customExecutable = process.env.CHROMIUM_EXECUTABLE_PATH;
  if (customExecutable) {
    return puppeteer.launch({
      executablePath: customExecutable,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });
  }

  return puppeteer.launch({
    args: [...chromium.args, '--hide-scrollbars', '--disable-web-security'],
    defaultViewport: { width: 1280, height: 1800 },
    executablePath: await chromium.executablePath(),
    headless: true,
  });
}

/** Print `/cv/dos?print=1` — same pixels as the approved HTML preview. */
export async function renderDosCvPdf(): Promise<Buffer> {
  const baseUrl = resolveBaseUrl();
  const url = `${baseUrl}/cv/dos?print=1`;

  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 120_000 });

    await page.waitForFunction(
      () => {
        const pageCount = document.querySelectorAll('.cv-dos-page').length;
        const calibrated = document.querySelectorAll(
          '[data-dos-calibrated="true"]',
        ).length;
        return pageCount > 0 && calibrated === pageCount;
      },
      { timeout: 60_000 },
    );

    await page.emulateMediaType('print');

    await page.evaluate(() => {
      const wrapper = document.querySelector('.cv-dos-wrapper');
      if (!wrapper) {
        return;
      }
      const dosRoot = wrapper.parentElement;
      if (!dosRoot) {
        return;
      }
      for (const child of Array.from(document.body.children)) {
        (child as HTMLElement).style.display =
          child === dosRoot ? 'block' : 'none';
      }
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.background = '#000';
      dosRoot.style.margin = '0';
      dosRoot.style.padding = '0';
      wrapper.classList.add('cv-dos-print-mode');
    });

    const pdf = await page.pdf({
      printBackground: true,
      displayHeaderFooter: false,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

/** Expected terminal rows per page (for waits/tests). */
export const DOS_CV_PRINT_ROW_COUNT = DOS_ROWS;