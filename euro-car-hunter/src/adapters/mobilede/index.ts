import type { SourceAdapter, AdapterContext, AdapterResult } from "@/adapters/shared/adapter.js";
import type { SearchCriteria, Listing } from "@/core/types/index.js";
import { config } from "@/config/index.js";
import { logger } from "@/utils/logger.js";
import { normalizeListing } from "@/core/normalization/normalizeListing.js";
import { sanitizeRawListing } from "@/adapters/shared/sanitize.js";
import { isMobileDeConfigured, searchMobileDeRaw } from "./client.js";
import { buildMobileDeQuery } from "./mapping.js";

const pickPath = (obj: unknown, path: string): unknown => {
  if (!obj) return undefined;
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
};

const adToListing = (ad: Record<string, unknown>): Listing | null => {
  const detailUrl = (pickPath(ad, "detailPage.@uri") as string | undefined) ?? "";
  const externalId = (ad.adId ?? ad.id ?? detailUrl.split("/").pop() ?? "") as string | number;
  if (!detailUrl) return null;

  const raw = sanitizeRawListing({
    externalId: String(externalId),
    sourceUrl: detailUrl,
    title: pickPath(ad, "modelDescription") ?? `${pickPath(ad, "make")} ${pickPath(ad, "model")}`,
    make: pickPath(ad, "make"),
    model: pickPath(ad, "model"),
    year: pickPath(ad, "firstRegistration"),
    mileage: pickPath(ad, "mileage"),
    price: pickPath(ad, "price.consumerPriceGross"),
    currency: pickPath(ad, "price.currency"),
    fuel: pickPath(ad, "fuel"),
    transmission: pickPath(ad, "gearbox"),
    power: pickPath(ad, "power"),
    seller: pickPath(ad, "seller.type"),
    dealerName: pickPath(ad, "seller.companyName"),
    country: pickPath(ad, "seller.address.country"),
    city: pickPath(ad, "seller.address.city"),
    color: pickPath(ad, "exteriorColor"),
    images: Array.isArray(pickPath(ad, "images.image"))
      ? (pickPath(ad, "images.image") as Array<{ "@uri"?: string }>)
          .map((img) => img["@uri"])
          .filter((u): u is string => Boolean(u))
      : [],
    description: pickPath(ad, "modelDescription"),
    vin: pickPath(ad, "vin"),
    raw: ad,
  });

  return normalizeListing(raw, "mobilede");
};

export const mobileDeAdapter: SourceAdapter = {
  id: "mobilede",
  get enabled() {
    return config.sources.mobiledeEnabled;
  },
  async search(criteria: SearchCriteria, ctx?: AdapterContext): Promise<AdapterResult> {
    const warnings: string[] = [];
    if (!this.enabled) return { listings: [], warnings: ["mobile.de disabled by config"] };
    if (!isMobileDeConfigured()) {
      return { listings: [], warnings: ["mobile.de credentials missing — source skipped"] };
    }

    const limit = Math.min(ctx?.maxListings ?? config.scrape.maxListingsPerSource, 200);
    const maxPages = Math.min(ctx?.maxPages ?? config.scrape.maxPagesPerSource, 5);
    const params = buildMobileDeQuery(criteria);

    const collected: Listing[] = [];
    for (let page = 1; page <= maxPages && collected.length < limit; page++) {
      try {
        const res = await searchMobileDeRaw(params, page);
        const ads = Array.isArray(res.ads) ? res.ads : [];
        for (const ad of ads) {
          const l = adToListing(ad);
          if (l) collected.push(l);
          if (collected.length >= limit) break;
        }
        if (!ads.length) break;
      } catch (err) {
        logger.warn({ err, page }, "mobile.de page failed");
        warnings.push(`mobile.de page ${page} failed`);
        break;
      }
    }

    return { listings: collected.slice(0, limit), warnings };
  },
};
