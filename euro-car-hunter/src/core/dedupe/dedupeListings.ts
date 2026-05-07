import type { Listing } from "@/core/types/index.js";
import { canonicalizeUrl } from "@/utils/url.js";

const norm = (s: string | undefined): string =>
  (s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const similarKey = (l: Listing): string =>
  [
    norm(l.make),
    norm(l.model),
    l.year ?? "",
    l.mileageKm ? Math.round(l.mileageKm / 5_000) : "",
    l.priceEur ? Math.round(l.priceEur / 500) : "",
    norm(l.city),
  ]
    .filter((v) => v !== "" && v !== undefined)
    .join("|");

/** Merge two listings, preferring the one with the most filled fields. */
const mergeListings = (a: Listing, b: Listing): Listing => {
  const score = (l: Listing) => Object.values(l).filter((v) => v !== undefined && v !== null && v !== "").length;
  const [primary, secondary] = score(a) >= score(b) ? [a, b] : [b, a];
  const merged: Listing = { ...primary };
  for (const key of Object.keys(secondary) as (keyof Listing)[]) {
    const cur = merged[key];
    const alt = secondary[key];
    if (cur === undefined || cur === null || cur === "") {
      // @ts-expect-error generic key assignment
      merged[key] = alt;
    } else if (key === "images" && Array.isArray(cur) && Array.isArray(alt)) {
      const set = new Set([...cur, ...alt]);
      merged.images = [...set].slice(0, 12);
    }
  }
  return merged;
};

export interface DedupeReport {
  inputCount: number;
  outputCount: number;
  removed: number;
}

export const dedupeListings = (listings: Listing[]): { listings: Listing[]; report: DedupeReport } => {
  const byUrl = new Map<string, Listing>();
  const byVin = new Map<string, Listing>();
  const byExt = new Map<string, Listing>();
  const bySimilar = new Map<string, Listing>();

  for (const incoming of listings) {
    const urlKey = canonicalizeUrl(incoming.sourceUrl);
    const vinKey = incoming.vin?.toUpperCase();
    const extKey = `${incoming.source}::${incoming.externalId}`;
    const simKey = similarKey(incoming);

    const existing =
      byUrl.get(urlKey) ??
      (vinKey ? byVin.get(vinKey) : undefined) ??
      byExt.get(extKey) ??
      (simKey ? bySimilar.get(simKey) : undefined);

    const winner = existing ? mergeListings(existing, incoming) : incoming;

    byUrl.set(urlKey, winner);
    if (vinKey) byVin.set(vinKey, winner);
    byExt.set(extKey, winner);
    if (simKey) bySimilar.set(simKey, winner);
  }

  const out = [...new Set(byUrl.values())];
  return {
    listings: out,
    report: {
      inputCount: listings.length,
      outputCount: out.length,
      removed: listings.length - out.length,
    },
  };
};
