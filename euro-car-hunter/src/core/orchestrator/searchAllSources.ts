import { randomUUID } from "node:crypto";
import type { SearchCriteria, SourceDiagnostic, SourceId } from "@/core/types/index.js";
import type { SourceAdapter } from "@/adapters/shared/adapter.js";
import { mobileDeAdapter } from "@/adapters/mobilede/index.js";
import { autoscout24Adapter } from "@/adapters/autoscout24/index.js";
import { leboncoinAdapter } from "@/adapters/leboncoin/index.js";
import { dedupeListings } from "@/core/dedupe/dedupeListings.js";
import { scoreListing, type ScoredListing } from "@/core/scoring/scoreListing.js";
import { withTimeout } from "@/utils/safety.js";
import { config } from "@/config/index.js";
import { logger } from "@/utils/logger.js";
import { exportResults } from "@/services/exportService.js";
import { saveRun, type SearchRunSummary } from "@/services/resultsStore.js";

export interface OrchestratorOptions {
  sources?: SourceId[];
  maxListingsPerSource?: number;
  maxPagesPerSource?: number;
  exportFiles?: boolean;
  weightsOverride?: Partial<Record<string, number>>;
}

const ALL_ADAPTERS: SourceAdapter[] = [mobileDeAdapter, autoscout24Adapter, leboncoinAdapter];

const sortResults = (
  results: ScoredListing[],
  criteria: SearchCriteria,
): ScoredListing[] => {
  const sorted = [...results];
  switch (criteria.sortPreference) {
    case "price_asc":
      return sorted.sort((a, b) => (a.priceEur ?? Infinity) - (b.priceEur ?? Infinity));
    case "price_desc":
      return sorted.sort((a, b) => (b.priceEur ?? -1) - (a.priceEur ?? -1));
    case "year_desc":
      return sorted.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    case "mileage_asc":
      return sorted.sort((a, b) => (a.mileageKm ?? Infinity) - (b.mileageKm ?? Infinity));
    default:
      return sorted.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }
};

export const searchAllSources = async (
  criteria: SearchCriteria,
  opts: OrchestratorOptions = {},
): Promise<SearchRunSummary> => {
  const id = randomUUID();
  const startedAt = new Date();
  const enabledIds = opts.sources ?? ALL_ADAPTERS.map((a) => a.id);
  const adapters = ALL_ADAPTERS.filter((a) => enabledIds.includes(a.id));

  const diagnostics: SourceDiagnostic[] = [];
  const buckets: Awaited<ReturnType<SourceAdapter["search"]>>[] = [];

  await Promise.all(
    adapters.map(async (adapter) => {
      const tStart = Date.now();
      try {
        const result = await withTimeout(
          adapter.search(criteria, {
            maxListings: opts.maxListingsPerSource,
            maxPages: opts.maxPagesPerSource,
          }),
          config.scrape.globalTimeoutMs,
          `source:${adapter.id}`,
        );
        diagnostics.push({
          source: adapter.id,
          enabled: adapter.enabled,
          ok: true,
          count: result.listings.length,
          durationMs: Date.now() - tStart,
          warnings: result.warnings,
        });
        buckets.push(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        logger.warn({ err, source: adapter.id }, "source failed");
        diagnostics.push({
          source: adapter.id,
          enabled: adapter.enabled,
          ok: false,
          count: 0,
          durationMs: Date.now() - tStart,
          error: message,
        });
      }
    }),
  );

  const merged = buckets.flatMap((b) => b.listings);
  const { listings: deduped, report: dedupeReport } = dedupeListings(merged);
  logger.info({ dedupeReport }, "dedupe done");

  const scored: ScoredListing[] = deduped.map((l) => scoreListing(l, criteria));
  const sorted = sortResults(scored, criteria);
  const finishedAt = new Date();

  let exports: SearchRunSummary["exports"];
  if (opts.exportFiles && sorted.length) {
    try {
      const paths = await exportResults(sorted);
      exports = paths;
    } catch (err) {
      logger.warn({ err }, "export failed");
    }
  }

  const summary: SearchRunSummary = {
    id,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    durationMs: finishedAt.getTime() - startedAt.getTime(),
    criteria,
    diagnostics,
    results: sorted,
    exports,
  };

  saveRun(summary);
  return summary;
};
