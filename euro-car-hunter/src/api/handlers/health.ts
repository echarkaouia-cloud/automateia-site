import type { FastifyInstance } from "fastify";
import { config } from "@/config/index.js";

export const registerHealthRoutes = (app: FastifyInstance): void => {
  app.get("/health", async () => ({
    status: "ok",
    service: "euro-car-hunter",
    env: config.env,
    sources: config.sources,
    timestamp: new Date().toISOString(),
  }));
};
