import type { SourceAdapter, AdapterContext, AdapterResult } from "@/adapters/shared/adapter.js";
import type { SearchCriteria, Listing } from "@/core/types/index.js";
import { config } from "@/config/index.js";
import { logger } from "@/utils/logger.js";
import { newContext, newPage, safeGoto } from "@/adapters/shared/browser.js";
import { randomDelay } from "@/utils/delay.js";
import { canonicalizeUrl } from "@/utils/url.js";
import { buildLeboncoinUrl } from "./urlBuilder.js";
import { extractListingsFromPage } from "./extractor.js";

export const leboncoinAdapter: SourceAdapter = {
  id: "leboncoin",
  get enabled() {
    return config.sources.leboncoinEnabled;
  },
  async search(criteria: SearchCriteria, ctx?: AdapterContext): Promise<AdapterResult> {
    if (!this.enabled) return { listings: [], warnings: ["leboncoin disabled by config"] };
    if (!criteria.countries.includes("FR")) {
      return { listings: [], warnings: ["leboncoin: FR not in target countries — skipping"] };
    }

    const warnings: string[] = [];
    const limit = Math.min(ctx?.maxListings ?? config.scrape.maxListingsPerSource, 200);
    const maxPages = Math.min(ctx?.maxPages ?? config.scrape.maxPagesPerSource, 5);

    const browserCtx = await newContext({ blockResources: true });
    const collected: Listing[] = [];
    const seen = new Set<string>();

    try {
      for (let pageNum = 1; pageNum <= maxPages && collected.length < limit; pageNum++) {
        const url = buildLeboncoinUrl(criteria, pageNum);
        const playPage = await newPage(browserCtx);
        try {
          const ok = await safeGoto(playPage, url);
          if (!ok) {
            warnings.push(`lbc: navigation failed for page ${pageNum}`);
            break;
          }
          // give the SPA a moment to populate __NEXT_DATA__/markup
          await playPage.waitForTimeout(800);
          const items = await extractListingsFromPage(playPage, url);
          if (!items.length) {
            warnings.push(`lbc: no items extracted on page ${pageNum}`);
            break;
          }
          for (const item of items) {
            const key = canonicalizeUrl(item.sourceUrl);
            if (seen.has(key)) continue;
            seen.add(key);
            collected.push(item);
            if (collected.length >= limit) break;
          }
        } catch (err) {
          logger.warn({ err, page: pageNum }, "lbc page failed");
          warnings.push(`lbc: extraction failed on page ${pageNum}`);
          break;
        } finally {
          await playPage.close().catch(() => undefined);
        }
        await randomDelay();
      }
    } finally {
      await browserCtx.close().catch(() => undefined);
    }

    return { listings: collected.slice(0, limit), warnings };
  },
};
