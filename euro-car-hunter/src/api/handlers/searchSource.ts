import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { SearchCriteriaSchema } from "@/core/schemas/index.js";
import { parseSearchCriteria } from "@/core/parsing/parseSearchCriteria.js";
import { mobileDeAdapter } from "@/adapters/mobilede/index.js";
import { autoscout24Adapter } from "@/adapters/autoscout24/index.js";
import { leboncoinAdapter } from "@/adapters/leboncoin/index.js";
import type { SourceAdapter } from "@/adapters/shared/adapter.js";
import { scoreListing } from "@/core/scoring/scoreListing.js";

const SourceBodySchema = z
  .object({
    query: z.string().min(1).max(2_000).optional(),
    criteria: SearchCriteriaSchema.optional(),
    maxListings: z.number().int().min(1).max(200).optional(),
    maxPages: z.number().int().min(1).max(10).optional(),
  })
  .refine((b) => Boolean(b.query || b.criteria), { message: "Either 'query' or 'criteria' is required" });

const ADAPTERS: Record<string, SourceAdapter> = {
  mobilede: mobileDeAdapter,
  autoscout24: autoscout24Adapter,
  leboncoin: leboncoinAdapter,
};

export const registerSourceSearchRoutes = (app: FastifyInstance): void => {
  for (const [path, adapter] of Object.entries(ADAPTERS)) {
    app.post(`/search/${path}`, async (req, reply) => {
      const parsed = SourceBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: "invalid_body", details: parsed.error.errors });
      }
      const body = parsed.data;
      const { criteria, warnings } = body.criteria
        ? { criteria: body.criteria, warnings: [] as string[] }
        : parseSearchCriteria(body.query!);

      const result = await adapter.search(criteria, {
        maxListings: body.maxListings,
        maxPages: body.maxPages,
      });

      const scored = result.listings.map((l) => scoreListing(l, criteria));

      return reply.send({
        source: adapter.id,
        enabled: adapter.enabled,
        criteria,
        warnings: [...warnings, ...result.warnings],
        results: scored.sort((a, b) => (b.score ?? 0) - (a.score ?? 0)),
      });
    });
  }
};
