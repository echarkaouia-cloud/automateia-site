import { startServer } from "./server.js";
import { logger } from "./utils/logger.js";
import { closeBrowser } from "./adapters/shared/browser.js";

const shutdown = async (signal: string): Promise<void> => {
  logger.info({ signal }, "shutdown requested");
  try {
    await closeBrowser();
  } catch (err) {
    logger.warn({ err }, "browser close failed during shutdown");
  } finally {
    process.exit(0);
  }
};

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "unhandled rejection");
});

startServer().catch((err) => {
  logger.error({ err }, "server failed to start");
  process.exit(1);
});
