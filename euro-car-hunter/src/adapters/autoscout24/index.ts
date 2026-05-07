import type { SourceAdapter, AdapterContext, AdapterResult } from "@/adapters/shared/adapter.js";
import type { SearchCriteria, Listing } from "@/core/types/index.js";
import { config } from "@/config/index.js";
import { logger } from "@/utils/logger.js";
import { newContext, newPage, safeGoto } from "@/adapters/shared/browser.js";
import { randomDelay } from "@/utils/delay.js";
import { buildAutoScout24Urls } from "./urlBuilder.js";
import { extractListingsFromPage } from "./extractor.js";
import { canonicalizeUrl } from "@/utils/url.js";

export const autoscout24Adapter: SourceAdapter = {
  id: "autoscout24",
  get enabled() {
    return config.sources.autoscout24Enabled;
  },
  async search(criteria: SearchCriteria, ctx?: AdapterContext): Promise<AdapterResult> {
    if (!this.enabled) return { listings: [], warnings: ["autoscout24 disabled by config"] };

    const warnings: string[] = [];
    const limit = Math.min(ctx?.maxListings ?? config.scrape.maxListingsPerSource, 200);
    const maxPages = Math.min(ctx?.maxPages ?? config.scrape.maxPagesPerSource, 5);

    const browserCtx = await newContext({ blockResources: true });
    const collected: Listing[] = [];
    const seen = new Set<string>();

    try {
      for (let page = 1; page <= maxPages && collected.length < limit; page++) {
        const urls = buildAutoScout24Urls(criteria, page);
        for (const url of urls) {
          if (collected.length >= limit) break;
          const playPage = await newPage(browserCtx);
          try {
            const ok = await safeGoto(playPage, url);
            if (!ok) {
              warnings.push(`as24: navigation failed for ${url}`);
              continue;
            }
            const items = await extractListingsFromPage(playPage, url);
            for (const item of items) {
              const key = canonicalizeUrl(item.sourceUrl);
              if (seen.has(key)) continue;
              seen.add(key);
              collected.push(item);
              if (collected.length >= limit) break;
            }
          } catch (err) {
            logger.warn({ err, url }, "as24 page failed");
            warnings.push(`as24: extraction failed for ${url}`);
          } finally {
            await playPage.close().catch(() => undefined);
          }
          await randomDelay();
        }
      }
    } finally {
      await browserCtx.close().catch(() => undefined);
    }

    return { listings: collected.slice(0, limit), warnings };
  },
};
