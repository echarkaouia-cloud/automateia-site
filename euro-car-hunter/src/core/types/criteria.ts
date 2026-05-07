import type { SupportedCountry } from "@/config/index.js";

export type FuelType = "petrol" | "diesel" | "hybrid" | "electric" | "lpg" | "cng" | "any";
export type Transmission = "manual" | "automatic" | "any";
export type SellerType = "private" | "professional" | "any";
export type Currency = "EUR" | "CHF" | "GBP" | "USD";
export type SortPreference = "best_match" | "price_asc" | "price_desc" | "year_desc" | "mileage_asc";

export interface SearchCriteria {
  make?: string;
  model?: string;
  trim?: string;
  keywords?: string[];
  minYear?: number;
  maxYear?: number;
  maxMileageKm?: number;
  maxPrice?: number;
  currency: Currency;
  fuelType: FuelType;
  transmission: Transmission;
  countries: SupportedCountry[];
  sellerType: SellerType;
  maxDistanceKm?: number;
  sortPreference: SortPreference;
  freeText?: string;
}
