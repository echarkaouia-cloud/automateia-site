import { z } from "zod";
import { SUPPORTED_COUNTRIES } from "@/config/index.js";

export const FuelTypeSchema = z.enum(["petrol", "diesel", "hybrid", "electric", "lpg", "cng", "any"]);
export const TransmissionSchema = z.enum(["manual", "automatic", "any"]);
export const SellerTypeSchema = z.enum(["private", "professional", "any"]);
export const CurrencySchema = z.enum(["EUR", "CHF", "GBP", "USD"]);
export const CountrySchema = z.enum(SUPPORTED_COUNTRIES);
export const SortPreferenceSchema = z.enum(["best_match", "price_asc", "price_desc", "year_desc", "mileage_asc"]);

export const SearchCriteriaSchema = z
  .object({
    make: z.string().min(1).max(40).optional(),
    model: z.string().min(1).max(60).optional(),
    trim: z.string().min(1).max(60).optional(),
    keywords: z.array(z.string().min(1).max(40)).max(10).optional(),
    minYear: z.number().int().min(1980).max(2100).optional(),
    maxYear: z.number().int().min(1980).max(2100).optional(),
    maxMileageKm: z.number().int().min(0).max(1_000_000).optional(),
    maxPrice: z.number().min(0).max(10_000_000).optional(),
    currency: CurrencySchema.default("EUR"),
    fuelType: FuelTypeSchema.default("any"),
    transmission: TransmissionSchema.default("any"),
    countries: z.array(CountrySchema).max(SUPPORTED_COUNTRIES.length).default(["FR", "DE", "CH"]),
    sellerType: SellerTypeSchema.default("any"),
    maxDistanceKm: z.number().min(0).max(5_000).optional(),
    sortPreference: SortPreferenceSchema.default("best_match"),
    freeText: z.string().max(2_000).optional(),
  })
  .superRefine((c, ctx) => {
    if (c.minYear !== undefined && c.maxYear !== undefined && c.minYear > c.maxYear) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "minYear must be <= maxYear", path: ["minYear"] });
    }
  });

export type SearchCriteriaInput = z.input<typeof SearchCriteriaSchema>;
