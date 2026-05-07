import pino from "pino";
import { config } from "@/config/index.js";

const isDev = config.env !== "production";

export const logger = pino({
  level: config.logLevel,
  base: { service: "euro-car-hunter" },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "*.password",
      "*.apiKey",
      "*.MOBILEDE_PASSWORD",
      "*.ANTHROPIC_API_KEY",
    ],
    censor: "***",
  },
  ...(isDev
    ? {
        transport: {
          target: "pino-pretty",
          options: { colorize: true, translateTime: "HH:MM:ss", ignore: "pid,hostname" },
        },
      }
    : {}),
});

export type Logger = typeof logger;
