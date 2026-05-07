import type { FastifyInstance } from "fastify";
import { registerHealthRoutes } from "./handlers/health.js";
import { registerSearchRoutes } from "./handlers/search.js";
import { registerSourceSearchRoutes } from "./handlers/searchSource.js";
import { registerDedupeRoute } from "./handlers/dedupe.js";
import { registerScoreRoute } from "./handlers/score.js";
import { registerResultsRoutes } from "./handlers/results.js";

export const registerRoutes = (app: FastifyInstance): void => {
  registerHealthRoutes(app);
  registerSearchRoutes(app);
  registerSourceSearchRoutes(app);
  registerDedupeRoute(app);
  registerScoreRoute(app);
  registerResultsRoutes(app);
};
