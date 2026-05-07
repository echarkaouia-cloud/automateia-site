import type { SearchCriteria } from "@/core/types/index.js";

const FUEL_LBC: Record<string, string> = {
  petrol: "1",
  diesel: "2",
  electric: "4",
  hybrid: "3",
};

const TRANS_LBC: Record<string, string> = {
  manual: "1",
  automatic: "2",
};

export const buildLeboncoinUrl = (criteria: SearchCriteria, page = 1): string => {
  const url = new URL("https://www.leboncoin.fr/recherche");
  url.searchParams.set("category", "2"); // voitures
  if (criteria.make || criteria.model) {
    const text = [criteria.make, criteria.model].filter(Boolean).join(" ").trim();
    if (text) url.searchParams.set("text", text);
  }
  if (criteria.maxPrice) url.searchParams.set("price", `min-${Math.floor(criteria.maxPrice)}`);
  if (criteria.maxMileageKm) url.searchParams.set("mileage", `min-${Math.floor(criteria.maxMileageKm)}`);
  if (criteria.minYear || criteria.maxYear) {
    const lo = criteria.minYear ?? 1990;
    const hi = criteria.maxYear ?? new Date().getFullYear();
    url.searchParams.set("regdate", `${lo}-${hi}`);
  }
  if (criteria.fuelType !== "any" && FUEL_LBC[criteria.fuelType]) {
    url.searchParams.set("fuel", FUEL_LBC[criteria.fuelType]!);
  }
  if (criteria.transmission !== "any" && TRANS_LBC[criteria.transmission]) {
    url.searchParams.set("gearbox", TRANS_LBC[criteria.transmission]!);
  }
  if (criteria.sellerType === "professional") url.searchParams.set("owner_type", "pro");
  if (criteria.sellerType === "private") url.searchParams.set("owner_type", "private");
  url.searchParams.set("page", String(page));
  return url.toString();
};
