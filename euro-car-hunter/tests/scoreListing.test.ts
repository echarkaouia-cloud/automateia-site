import { describe, it, expect } from "vitest";
import { scoreListing } from "../src/core/scoring/scoreListing.js";
import { explainScore } from "../src/core/scoring/explainScore.js";
import type { Listing, SearchCriteria } from "../src/core/types/index.js";

const baseCriteria: SearchCriteria = {
  make: "audi",
  model: "q5",
  maxPrice: 30_000,
  minYear: 2019,
  currency: "EUR",
  fuelType: "diesel",
  transmission: "automatic",
  sellerType: "professional",
  countries: ["DE", "FR"],
  sortPreference: "best_match",
};

const baseListing: Listing = {
  source: "autoscout24",
  sourceUrl: "https://www.autoscout24.de/offers/1",
  externalId: "1",
  title: "Audi Q5 TDI quattro",
  make: "audi",
  model: "Q5",
  year: 2021,
  mileageKm: 40_000,
  priceEur: 24_000,
  fuelType: "diesel",
  transmission: "automatic",
  sellerType: "professional",
  country: "DE",
  city: "Munich",
  images: ["https://example.com/i.jpg"],
  scrapedAt: new Date().toISOString(),
};

describe("scoreListing", () => {
  it("scores a perfect match high", () => {
    const scored = scoreListing(baseListing, baseCriteria);
    expect(scored.score).toBeGreaterThan(70);
  });

  it("caps score for over-budget listings", () => {
    const scored = scoreListing({ ...baseListing, priceEur: 45_000 }, baseCriteria);
    expect(scored.score).toBeLessThanOrEqual(35);
  });

  it("explainScore returns a non-empty human-readable string", () => {
    const scored = scoreListing(baseListing, baseCriteria);
    const text = explainScore(scored);
    expect(text.length).toBeGreaterThan(20);
    expect(text).toMatch(/Score global/);
  });
});
