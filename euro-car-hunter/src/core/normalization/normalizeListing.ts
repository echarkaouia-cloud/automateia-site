import type { Listing } from "@/core/types/index.js";
import type { SourceId } from "@/core/types/index.js";
import { ListingSchema } from "@/core/schemas/index.js";
import { canonicalizeUrl } from "@/utils/url.js";
import { sanitizeUntrusted } from "@/utils/safety.js";
import { cleanText } from "./text.js";
import { parseFloatLoose, parseMileageKm, parsePowerHp, parseYear } from "./numbers.js";
import { detectCurrency, toEur } from "./currency.js";
import type { Currency, FuelType, Transmission, SellerType } from "@/core/types/index.js";

const FUEL_MAP: Record<string, FuelType> = {
  petrol: "petrol",
  gasoline: "petrol",
  benzin: "petrol",
  essence: "petrol",
  diesel: "diesel",
  gazole: "diesel",
  hybrid: "hybrid",
  hybride: "hybrid",
  electric: "electric",
  electrique: "electric",
  élec: "electric",
  electro: "electric",
  lpg: "lpg",
  gpl: "lpg",
  cng: "cng",
  gnv: "cng",
};

const TRANS_MAP: Record<string, Transmission> = {
  automatic: "automatic",
  automatique: "automatic",
  automatik: "automatic",
  auto: "automatic",
  manual: "manual",
  manuel: "manual",
  manuelle: "manual",
  schaltgetriebe: "manual",
};

const SELLER_MAP: Record<string, SellerType> = {
  pro: "professional",
  professional: "professional",
  professionnel: "professional",
  dealer: "professional",
  haendler: "professional",
  händler: "professional",
  private: "private",
  particulier: "private",
  privat: "private",
};

const mapFromKeyword = <T>(value: unknown, table: Record<string, T>): T | undefined => {
  if (value === null || value === undefined) return undefined;
  const norm = String(value).toLowerCase();
  for (const k of Object.keys(table)) if (norm.includes(k)) return table[k];
  return undefined;
};

export interface RawListingInput {
  externalId?: string | number | null;
  sourceUrl?: string | null;
  title?: unknown;
  make?: unknown;
  model?: unknown;
  trim?: unknown;
  year?: unknown;
  mileage?: unknown;
  price?: unknown;
  currency?: unknown;
  fuel?: unknown;
  transmission?: unknown;
  power?: unknown;
  seller?: unknown;
  dealerName?: unknown;
  country?: unknown;
  city?: unknown;
  firstRegistration?: unknown;
  color?: unknown;
  images?: unknown;
  description?: unknown;
  vin?: unknown;
  raw?: unknown;
}

const ensureUrlList = (raw: unknown): string[] => {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : [raw];
  return arr
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((v) => /^https?:\/\//.test(v))
    .slice(0, 12);
};

export const normalizeListing = (input: RawListingInput, source: SourceId): Listing | null => {
  const sourceUrl = input.sourceUrl ? canonicalizeUrl(String(input.sourceUrl)) : "";
  const externalId =
    (input.externalId !== undefined && input.externalId !== null && String(input.externalId)) ||
    (sourceUrl ? sourceUrl.split("/").filter(Boolean).pop() ?? sourceUrl : "");

  if (!sourceUrl || !externalId) return null;

  const priceNum = parseFloatLoose(input.price);
  const detectedCcy = detectCurrency(input.currency) ?? detectCurrency(input.price);
  const currency: Currency | undefined = detectedCcy;
  const priceEur = priceNum !== undefined ? toEur(priceNum, currency) : undefined;

  const title = cleanText(input.title, 300) || `${cleanText(input.make)} ${cleanText(input.model)}`.trim();

  const candidate: Listing = {
    source,
    sourceUrl,
    externalId: String(externalId).slice(0, 200),
    title: title || "Untitled listing",
    make: cleanText(input.make, 60) || undefined,
    model: cleanText(input.model, 120) || undefined,
    trim: cleanText(input.trim, 120) || undefined,
    year: parseYear(input.year),
    mileageKm: parseMileageKm(input.mileage),
    price: priceNum,
    priceEur,
    currency,
    fuelType: mapFromKeyword(input.fuel, FUEL_MAP),
    transmission: mapFromKeyword(input.transmission, TRANS_MAP),
    powerHp: parsePowerHp(input.power),
    sellerType: mapFromKeyword(input.seller, SELLER_MAP),
    dealerName: cleanText(input.dealerName, 200) || undefined,
    country: cleanText(input.country, 60) || undefined,
    city: cleanText(input.city, 120) || undefined,
    firstRegistration: cleanText(input.firstRegistration, 20) || undefined,
    color: cleanText(input.color, 60) || undefined,
    images: ensureUrlList(input.images),
    description: input.description ? sanitizeUntrusted(input.description, 4_000) : undefined,
    vin: typeof input.vin === "string" && /^[A-HJ-NPR-Z0-9]{11,17}$/i.test(input.vin) ? input.vin.toUpperCase() : undefined,
    scrapedAt: new Date().toISOString(),
    raw: input.raw,
  };

  const parsed = ListingSchema.safeParse(candidate);
  return parsed.success ? candidate : null;
};
