import { z } from "zod";
import { CurrencySchema, FuelTypeSchema, SellerTypeSchema, TransmissionSchema } from "./criteria.schema.js";

export const SourceIdSchema = z.enum(["mobilede", "autoscout24", "leboncoin"]);

export const ListingSchema = z.object({
  source: SourceIdSchema,
  sourceUrl: z.string().url(),
  externalId: z.string().min(1).max(200),

  title: z.string().min(1).max(500),
  make: z.string().min(1).max(60).optional(),
  model: z.string().min(1).max(120).optional(),
  trim: z.string().min(1).max(120).optional(),
  year: z.number().int().min(1950).max(2100).optional(),

  mileageKm: z.number().int().min(0).max(2_000_000).optional(),

  price: z.number().min(0).max(50_000_000).optional(),
  priceEur: z.number().min(0).max(50_000_000).optional(),
  currency: CurrencySchema.optional(),

  fuelType: FuelTypeSchema.optional(),
  transmission: TransmissionSchema.optional(),
  powerHp: z.number().int().min(1).max(2_500).optional(),

  sellerType: SellerTypeSchema.optional(),
  dealerName: z.string().max(200).optional(),

  country: z.string().max(60).optional(),
  city: z.string().max(120).optional(),

  firstRegistration: z.string().max(20).optional(),
  color: z.string().max(60).optional(),

  images: z.array(z.string().url()).default([]),
  description: z.string().max(8_000).optional(),
  vin: z.string().min(11).max(17).optional(),

  score: z.number().min(0).max(100).optional(),
  scoreBreakdown: z.record(z.string(), z.number()).optional(),
  scrapedAt: z.string().datetime(),

  raw: z.unknown().optional(),
});

export type ListingDTO = z.infer<typeof ListingSchema>;
