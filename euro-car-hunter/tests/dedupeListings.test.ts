import { describe, it, expect } from "vitest";
import { dedupeListings } from "../src/core/dedupe/dedupeListings.js";
import type { Listing } from "../src/core/types/listing.js";

const make = (over: Partial<Listing>): Listing => ({
  source: "autoscout24",
  sourceUrl: "https://www.autoscout24.de/offers/1",
  externalId: "1",
  title: "Audi Q5",
  make: "Audi",
  model: "Q5",
  year: 2021,
  mileageKm: 50_000,
  priceEur: 32_000,
  images: [],
  scrapedAt: new Date().toISOString(),
  ...over,
});

describe("dedupeListings", () => {
  it("deduplicates by canonical URL", () => {
    const a = make({});
    const b = make({ sourceUrl: "https://www.autoscout24.de/offers/1?utm_source=foo" });
    const { listings, report } = dedupeListings([a, b]);
    expect(listings).toHaveLength(1);
    expect(report.removed).toBe(1);
  });

  it("merges complementary fields when keeping winner", () => {
    const a = make({ images: ["https://a.example/1.jpg"] });
    const b = make({ images: ["https://a.example/2.jpg"], description: "extra" });
    const { listings } = dedupeListings([a, b]);
    expect(listings[0]?.images.length).toBe(2);
    expect(listings[0]?.description).toBe("extra");
  });

  it("treats different cars as distinct", () => {
    const a = make({ sourceUrl: "https://www.autoscout24.de/offers/1", externalId: "1", model: "Q5" });
    const b = make({
      sourceUrl: "https://www.autoscout24.de/offers/2",
      externalId: "2",
      model: "Q3",
      mileageKm: 90_000,
      priceEur: 18_000,
    });
    const { listings } = dedupeListings([a, b]);
    expect(listings).toHaveLength(2);
  });
});
