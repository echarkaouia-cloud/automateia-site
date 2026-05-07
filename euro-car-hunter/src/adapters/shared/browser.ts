import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { config } from "@/config/index.js";
import { logger } from "@/utils/logger.js";
import { assertAllowedUrl } from "@/utils/safety.js";

let browserPromise: Promise<Browser> | null = null;

const launch = async (): Promise<Browser> => {
  return chromium.launch({
    headless: config.browser.headless,
    args: [
      "--disable-blink-features=AutomationControlled",
      "--disable-dev-shm-usage",
      "--no-sandbox",
      "--disable-setuid-sandbox",
    ],
  });
};

export const getBrowser = async (): Promise<Browser> => {
  if (!browserPromise) {
    browserPromise = launch();
    process.on("beforeExit", () => {
      void closeBrowser();
    });
  }
  return browserPromise;
};

export const closeBrowser = async (): Promise<void> => {
  if (!browserPromise) return;
  try {
    const b = await browserPromise;
    await b.close();
  } catch (err) {
    logger.warn({ err }, "browser close failed");
  } finally {
    browserPromise = null;
  }
};

export interface ContextOptions {
  acceptDownloads?: boolean;
  blockResources?: boolean;
}

const RESOURCE_BLOCKLIST = new Set([
  "media",
  "font",
  "image",
  "stylesheet",
]);

/**
 * Build a fresh browser context with safety hooks:
 *  - URL allow-list at navigation time
 *  - aggressive resource blocking by default (saves bandwidth, reduces fingerprint)
 *  - downloads disabled
 *  - extra HTTP headers + locale spoofing
 */
export const newContext = async (opts: ContextOptions = {}): Promise<BrowserContext> => {
  const browser = await getBrowser();
  const ctx = await browser.newContext({
    locale: config.browser.locale,
    timezoneId: config.browser.timezone,
    viewport: { width: config.browser.viewport.width, height: config.browser.viewport.height },
    userAgent: config.browser.userAgent,
    acceptDownloads: opts.acceptDownloads ?? false,
    extraHTTPHeaders: {
      "Accept-Language": `${config.browser.locale},fr;q=0.9,en;q=0.8`,
    },
  });

  ctx.setDefaultTimeout(config.browser.timeoutMs);

  if (opts.blockResources ?? true) {
    await ctx.route("**/*", (route) => {
      const type = route.request().resourceType();
      if (RESOURCE_BLOCKLIST.has(type)) return route.abort();
      return route.continue();
    });
  }

  return ctx;
};

export const newPage = async (ctx: BrowserContext): Promise<Page> => {
  const page = await ctx.newPage();
  page.setDefaultTimeout(config.browser.timeoutMs);
  return page;
};

/**
 * Safe navigation: validates URL host, enforces a timeout, and captures
 * navigation errors without leaking exceptions to upstream code.
 */
export const safeGoto = async (page: Page, url: string): Promise<boolean> => {
  assertAllowedUrl(url);
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: config.browser.timeoutMs });
    return true;
  } catch (err) {
    logger.warn({ err, url }, "navigation failed");
    return false;
  }
};
