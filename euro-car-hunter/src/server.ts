import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { config } from "@/config/index.js";
import { logger } from "@/utils/logger.js";
import { registerRoutes } from "@/api/routes.js";

export const buildServer = async () => {
  const app = Fastify({
    logger: false,
    bodyLimit: 5 * 1024 * 1024,
    trustProxy: true,
    disableRequestLogging: false,
  });

  await app.register(helmet, { global: true });
  await app.register(cors, { origin: true });

  app.addHook("onRequest", (req, _reply, done) => {
    logger.info({ method: req.method, url: req.url }, "incoming");
    done();
  });

  app.setErrorHandler((err, _req, reply) => {
    logger.error({ err }, "unhandled error");
    reply.code(err.statusCode ?? 500).send({
      error: err.name ?? "internal_error",
      message: err.message,
    });
  });

  registerRoutes(app);
  return app;
};

export const startServer = async (): Promise<void> => {
  const app = await buildServer();
  await app.listen({ port: config.port, host: config.host });
  logger.info({ port: config.port, host: config.host, env: config.env }, "euro-car-hunter listening");
};
