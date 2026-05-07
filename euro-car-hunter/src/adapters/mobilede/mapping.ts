import type { SearchCriteria } from "@/core/types/index.js";

/**
 * Map our internal SearchCriteria to mobile.de Search-API query parameters.
 * Reference: https://services.mobile.de/manual/search-api.html (subject to
 * change; verify with your account's available filters).
 */

const FUEL_MAP: Record<string, string> = {
  petrol: "PETROL",
  diesel: "DIESEL",
  hybrid: "HYBRID",
  electric: "ELECTRICITY",
  lpg: "LPG",
  cng: "CNG",
};

const TRANS_MAP: Record<string, string> = {
  manual: "MANUAL_GEAR",
  automatic: "AUTOMATIC_GEAR",
};

const COUNTRY_MAP: Record<string, string> = {
  DE: "DE",
  FR: "FR",
  CH: "CH",
  IT: "IT",
  ES: "ES",
  AT: "AT",
  BE: "BE",
  NL: "NL",
  LU: "LU",
};

export const buildMobileDeQuery = (c: SearchCriteria): URLSearchParams => {
  const q = new URLSearchParams();
  q.set("classification", "refdata/classes/Car");
  if (c.make) q.set("make", c.make.toUpperCase());
  if (c.model) q.set("model", c.model.toUpperCase());
  if (c.minYear) q.set("minFirstRegistrationDate", `${c.minYear}-01-01`);
  if (c.maxYear) q.set("maxFirstRegistrationDate", `${c.maxYear}-12-31`);
  if (c.maxMileageKm) q.set("maxMileage", String(c.maxMileageKm));
  if (c.maxPrice) q.set("maxPrice", String(c.maxPrice));
  if (c.fuelType !== "any" && FUEL_MAP[c.fuelType]) q.set("fuel", FUEL_MAP[c.fuelType]!);
  if (c.transmission !== "any" && TRANS_MAP[c.transmission]) q.set("gearbox", TRANS_MAP[c.transmission]!);
  if (c.sellerType === "professional") q.set("customerType", "DEALER");
  if (c.sellerType === "private") q.set("customerType", "FOR_SALE_BY_OWNER");
  const countries = c.countries.map((cc) => COUNTRY_MAP[cc]).filter(Boolean) as string[];
  if (countries.length) q.set("country", countries.join(","));
  q.set("pageSize", "20");
  return q;
};
