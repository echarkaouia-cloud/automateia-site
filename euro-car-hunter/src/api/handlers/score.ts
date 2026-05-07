import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { ListingSchema, SearchCriteriaSchema } from "@/core/schemas/index.js";
import { scoreListing } from "@/core/scoring/scoreListing.js";
import { explainScore } from "@/core/scoring/explainScore.js";

const BodySchema = z.object({
  listings: z.array(ListingSchema).min(1).max(2_000),
  criteria: SearchCriteriaSchema,
  weights: z
    .object({
      budget: z.number().min(0).max(1).optional(),
      priceDeal: z.number().min(0).max(1).optional(),
      mileage: z.number().min(0).max(1).optional(),
      year: z.number().min(0).max(1).optional(),
      seller: z.number().min(0).max(1).optional(),
      completeness: z.number().min(0).max(1).optional(),
      country: z.number().min(0).max(1).optional(),
    })
    .optional(),
  explain: z.boolean().optional(),
});

export const registerScoreRoute = (app: FastifyInstance): void => {
  app.post("/score", async (req, reply) => {
    const parsed = BodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "invalid_body", details: parsed.error.errors });
    }
    const { listings, criteria, weights, explain } = parsed.data;
    const scored = listings.map((l) => scoreListing(l, criteria, weights));
    scored.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    const enriched = explain ? scored.map((s) => ({ ...s, explanation: explainScore(s) })) : scored;
    return reply.send({ count: enriched.length, listings: enriched });
  });
};
