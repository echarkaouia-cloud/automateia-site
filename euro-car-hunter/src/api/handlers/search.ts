import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { SearchCriteriaSchema } from "@/core/schemas/index.js";
import { parseSearchCriteria } from "@/core/parsing/parseSearchCriteria.js";
import { searchAllSources } from "@/core/orchestrator/searchAllSources.js";
import { logger } from "@/utils/logger.js";

const SearchBodySchema = z
  .object({
    query: z.string().min(1).max(2_000).optional(),
    criteria: SearchCriteriaSchema.optional(),
    sources: z.array(z.enum(["mobilede", "autoscout24", "leboncoin"])).optional(),
    maxListingsPerSource: z.number().int().min(1).max(200).optional(),
    maxPagesPerSource: z.number().int().min(1).max(10).optional(),
    exportFiles: z.boolean().optional(),
  })
  .refine((b) => Boolean(b.query || b.criteria), { message: "Either 'query' or 'criteria' is required" });

export const registerSearchRoutes = (app: FastifyInstance): void => {
  app.post("/search", async (req, reply) => {
    const parsed = SearchBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "invalid_body", details: parsed.error.errors });
    }
    const body = parsed.data;
    const { criteria, warnings } = body.criteria
      ? { criteria: body.criteria, warnings: [] as string[] }
      : parseSearchCriteria(body.query!);

    logger.info({ criteria, sources: body.sources }, "search requested");

    const summary = await searchAllSources(criteria, {
      sources: body.sources,
      maxListingsPerSource: body.maxListingsPerSource,
      maxPagesPerSource: body.maxPagesPerSource,
      exportFiles: body.exportFiles ?? false,
    });

    return reply.send({
      runId: summary.id,
      criteria: summary.criteria,
      warnings,
      diagnostics: summary.diagnostics,
      stats: {
        total: summary.results.length,
        durationMs: summary.durationMs,
      },
      exports: summary.exports,
      results: summary.results,
    });
  });
};
