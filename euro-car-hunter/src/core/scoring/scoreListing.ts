import type { Listing, SearchCriteria } from "@/core/types/index.js";
import { defaultWeights, normalizeWeights, type ScoringWeights } from "./weights.js";

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

const budgetScore = (l: Listing, c: SearchCriteria): number => {
  if (!l.priceEur || !c.maxPrice) return 0.5;
  if (l.priceEur > c.maxPrice) return 0;
  return 1;
};

const priceDealScore = (l: Listing, c: SearchCriteria): number => {
  if (!l.priceEur || !c.maxPrice) return 0.4;
  // best score when ~30%+ below max budget
  const ratio = l.priceEur / c.maxPrice;
  if (ratio >= 1) return 0;
  return clamp01((1 - ratio) / 0.3);
};

const mileageScore = (l: Listing): number => {
  if (l.mileageKm === undefined) return 0.4;
  // 0 km -> 1.0, 200_000 km -> 0
  return clamp01(1 - l.mileageKm / 200_000);
};

const yearScore = (l: Listing, c: SearchCriteria): number => {
  if (!l.year) return 0.4;
  const now = new Date().getFullYear();
  const minY = c.minYear ?? now - 10;
  if (l.year < minY) return 0;
  // newest scores best, fade over 10 years
  return clamp01(1 - (now - l.year) / 10);
};

const sellerScore = (l: Listing, c: SearchCriteria): number => {
  if (c.sellerType === "any" || !c.sellerType) return 0.5;
  if (!l.sellerType) return 0.4;
  return l.sellerType === c.sellerType ? 1 : 0;
};

const completenessScore = (l: Listing): number => {
  const fields = [l.make, l.model, l.year, l.mileageKm, l.priceEur, l.fuelType, l.transmission, l.images?.[0]];
  const filled = fields.filter((v) => v !== undefined && v !== null && v !== "" ).length;
  return clamp01(filled / fields.length);
};

const countryScore = (l: Listing, c: SearchCriteria): number => {
  if (!c.countries?.length) return 0.5;
  if (!l.country) return 0.3;
  return c.countries.some((cc) => l.country?.toUpperCase().includes(cc)) ? 1 : 0.2;
};

export interface ScoredListing extends Listing {
  score: number;
  scoreBreakdown: Record<string, number>;
}

export const scoreListing = (
  l: Listing,
  criteria: SearchCriteria,
  weightsOverride?: Partial<ScoringWeights>,
): ScoredListing => {
  const weights = normalizeWeights({ ...defaultWeights(), ...weightsOverride });
  const breakdown = {
    budget: budgetScore(l, criteria),
    priceDeal: priceDealScore(l, criteria),
    mileage: mileageScore(l),
    year: yearScore(l, criteria),
    seller: sellerScore(l, criteria),
    completeness: completenessScore(l),
    country: countryScore(l, criteria),
  };

  let score = 0;
  for (const k of Object.keys(weights) as (keyof ScoringWeights)[]) {
    score += breakdown[k] * weights[k];
  }
  // 0..1 -> 0..100, with hard cap if over budget
  const final = breakdown.budget === 0 ? Math.min(score * 100, 35) : Math.round(score * 100);

  return {
    ...l,
    score: Math.max(0, Math.min(100, final)),
    scoreBreakdown: Object.fromEntries(
      Object.entries(breakdown).map(([k, v]) => [k, +v.toFixed(3)]),
    ) as Record<string, number>,
  };
};
