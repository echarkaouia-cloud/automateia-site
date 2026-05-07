import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { ListingSchema } from "@/core/schemas/index.js";
import { dedupeListings } from "@/core/dedupe/dedupeListings.js";

const BodySchema = z.object({
  listings: z.array(ListingSchema).min(1).max(2_000),
});

export const registerDedupeRoute = (app: FastifyInstance): void => {
  app.post("/dedupe", async (req, reply) => {
    const parsed = BodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "invalid_body", details: parsed.error.errors });
    }
    const { listings, report } = dedupeListings(parsed.data.listings);
    return reply.send({ report, listings });
  });
};
