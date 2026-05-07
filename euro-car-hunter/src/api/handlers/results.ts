import type { FastifyInstance } from "fastify";
import { getLatestRun, listRuns, getRunById } from "@/services/resultsStore.js";

export const registerResultsRoutes = (app: FastifyInstance): void => {
  app.get("/results/latest", async (_req, reply) => {
    const run = getLatestRun();
    if (!run) return reply.code(404).send({ error: "no_run_yet" });
    return reply.send(run);
  });

  app.get("/results", async () => ({ runs: listRuns().map((r) => ({ id: r.id, finishedAt: r.finishedAt, count: r.results.length })) }));

  app.get<{ Params: { id: string } }>("/results/:id", async (req, reply) => {
    const run = getRunById(req.params.id);
    if (!run) return reply.code(404).send({ error: "not_found" });
    return reply.send(run);
  });
};
