import type { SourceId } from "./source.js";
import type { Currency, FuelType, SellerType, Transmission } from "./criteria.js";

export interface Listing {
  source: SourceId;
  sourceUrl: string;
  externalId: string;

  title: string;
  make?: string;
  model?: string;
  trim?: string;
  year?: number;

  mileageKm?: number;

  price?: number;
  priceEur?: number;
  currency?: Currency;

  fuelType?: FuelType;
  transmission?: Transmission;
  powerHp?: number;

  sellerType?: SellerType;
  dealerName?: string;

  country?: string;
  city?: string;

  firstRegistration?: string; // ISO yyyy-mm
  color?: string;

  images: string[];
  description?: string;
  vin?: string;

  score?: number;
  scoreBreakdown?: Record<string, number>;
  scrapedAt: string; // ISO datetime

  raw?: unknown;
}
