import type { SearchCriteria } from "@/core/types/index.js";

/**
 * AutoScout24 routes by country TLD. We always target the search list
 * endpoint with explicit query parameters; no JS interaction required to
 * apply filters — the URL itself is the filter.
 */

const HOST_BY_COUNTRY: Record<string, string> = {
  FR: "www.autoscout24.fr",
  DE: "www.autoscout24.de",
  CH: "www.autoscout24.ch",
  IT: "www.autoscout24.it",
  ES: "www.autoscout24.es",
  AT: "www.autoscout24.at",
  BE: "www.autoscout24.be",
  NL: "www.autoscout24.nl",
};

const SEARCH_PATH_BY_COUNTRY: Record<string, string> = {
  FR: "/lst",
  DE: "/lst",
  CH: "/lst",
  IT: "/lst",
  ES: "/lst",
  AT: "/lst",
  BE: "/lst",
  NL: "/lst",
};

const FUEL_AS24: Record<string, string> = {
  petrol: "B",
  diesel: "D",
  hybrid: "2",
  electric: "E",
  lpg: "L",
  cng: "M",
};

const TRANS_AS24: Record<string, string> = {
  manual: "M",
  automatic: "A",
};

const slug = (s: string | undefined) =>
  (s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const buildAutoScout24Urls = (criteria: SearchCriteria, page = 1): string[] => {
  const countries = criteria.countries.length ? criteria.countries : (["FR", "DE"] as const);
  const urls: string[] = [];

  for (const country of countries) {
    const host = HOST_BY_COUNTRY[country];
    const path = SEARCH_PATH_BY_COUNTRY[country];
    if (!host || !path) continue;

    const segments = [path];
    const makeSlug = slug(criteria.make);
    const modelSlug = slug(criteria.model);
    if (makeSlug) segments.push(makeSlug);
    if (modelSlug) segments.push(modelSlug);

    const q = new URLSearchParams();
    q.set("sort", criteria.sortPreference === "price_asc" ? "price" : "standard");
    q.set("desc", criteria.sortPreference === "price_desc" || criteria.sortPreference === "year_desc" ? "1" : "0");
    q.set("page", String(page));
    q.set("size", "20");
    q.set("cy", country);
    q.set("atype", "C");

    if (criteria.minYear) q.set("fregfrom", String(criteria.minYear));
    if (criteria.maxYear) q.set("fregto", String(criteria.maxYear));
    if (criteria.maxMileageKm) q.set("kmto", String(criteria.maxMileageKm));
    if (criteria.maxPrice) q.set("priceto", String(criteria.maxPrice));
    if (criteria.fuelType !== "any" && FUEL_AS24[criteria.fuelType]) q.set("fuel", FUEL_AS24[criteria.fuelType]!);
    if (criteria.transmission !== "any" && TRANS_AS24[criteria.transmission])
      q.set("gear", TRANS_AS24[criteria.transmission]!);
    if (criteria.sellerType === "professional") q.set("custtype", "D");
    if (criteria.sellerType === "private") q.set("custtype", "P");

    urls.push(`https://${host}${segments.join("/")}?${q.toString()}`);
  }
  return urls;
};
