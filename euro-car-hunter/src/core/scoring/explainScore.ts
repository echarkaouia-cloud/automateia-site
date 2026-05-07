import type { ScoredListing } from "./scoreListing.js";

const LABELS: Record<string, string> = {
  budget: "budget respecté",
  priceDeal: "rapport prix/budget",
  mileage: "kilométrage",
  year: "année",
  seller: "type de vendeur",
  completeness: "données complètes",
  country: "pays ciblé",
};

export const explainScore = (l: ScoredListing): string => {
  const breakdown = l.scoreBreakdown ?? {};
  const parts = Object.entries(breakdown)
    .sort(([, a], [, b]) => b - a)
    .map(([k, v]) => `${LABELS[k] ?? k}: ${(v * 100).toFixed(0)}/100`);

  const headline = `Score global ${l.score ?? 0}/100`;
  const caveats: string[] = [];
  if (breakdown.budget === 0) caveats.push("hors budget");
  if (breakdown.completeness !== undefined && breakdown.completeness < 0.5) caveats.push("données incomplètes");
  if (breakdown.country !== undefined && breakdown.country < 0.3) caveats.push("pays non ciblé");

  return [headline, parts.join(" · "), caveats.length ? `⚠ ${caveats.join(", ")}` : ""].filter(Boolean).join("\n");
};
