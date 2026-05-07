import "dotenv/config";
import { z } from "zod";

/**
 * Centralised, validated configuration. Read once at boot.
 * Anything that varies between environments must be declared here.
 */

const numberFromEnv = (def: number) =>
  z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v === undefined || v === "" ? def : Number(v)))
    .pipe(z.number().finite());

const booleanFromEnv = (def: boolean) =>
  z
    .union([z.string(), z.boolean()])
    .optional()
    .transform((v) => {
      if (v === undefined || v === "") return def;
      if (typeof v === "boolean") return v;
      return ["1", "true", "yes", "on"].includes(v.toLowerCase());
    });

const ConfigSchema = z.object({
  env: z.enum(["development", "production", "test"]).default("development"),
  port: numberFromEnv(8787),
  host: z.string().default("0.0.0.0"),
  logLevel: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),

  browser: z.object({
    headless: booleanFromEnv(true),
    timeoutMs: numberFromEnv(25_000),
    locale: z.string().default("fr-FR"),
    timezone: z.string().default("Europe/Paris"),
    viewport: z.object({
      width: numberFromEnv(1366),
      height: numberFromEnv(820),
    }),
    userAgent: z.string().default(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    ),
  }),

  network: z.object({
    requestTimeoutMs: numberFromEnv(15_000),
    randomDelayMinMs: numberFromEnv(400),
    randomDelayMaxMs: numberFromEnv(1_400),
  }),

  scrape: z.object({
    maxPagesPerSource: numberFromEnv(2),
    maxListingsPerSource: numberFromEnv(40),
    globalTimeoutMs: numberFromEnv(120_000),
    readOnlyMode: booleanFromEnv(true),
  }),

  sources: z.object({
    mobiledeEnabled: booleanFromEnv(false),
    autoscout24Enabled: booleanFromEnv(true),
    leboncoinEnabled: booleanFromEnv(true),
  }),

  mobilede: z.object({
    apiBase: z.string().default("https://services.mobile.de/search-api"),
    username: z.string().optional().default(""),
    password: z.string().optional().default(""),
  }),

  currency: z.object({
    defaultCurrency: z.enum(["EUR", "CHF", "GBP", "USD"]).default("EUR"),
    eurToChf: numberFromEnv(0.95),
    eurToGbp: numberFromEnv(0.85),
  }),

  weights: z.object({
    budget: numberFromEnv(0.25),
    priceDeal: numberFromEnv(0.2),
    mileage: numberFromEnv(0.15),
    year: numberFromEnv(0.15),
    seller: numberFromEnv(0.05),
    completeness: numberFromEnv(0.1),
    country: numberFromEnv(0.1),
  }),

  anthropic: z.object({
    apiKey: z.string().optional().default(""),
    model: z.string().default("claude-sonnet-4-6"),
  }),
});

export type AppConfig = z.infer<typeof ConfigSchema>;

const raw = {
  env: process.env.NODE_ENV,
  port: process.env.PORT,
  host: process.env.HOST,
  logLevel: process.env.LOG_LEVEL,
  browser: {
    headless: process.env.HEADLESS,
    timeoutMs: process.env.PLAYWRIGHT_TIMEOUT_MS,
    locale: process.env.BROWSER_LOCALE,
    timezone: process.env.BROWSER_TIMEZONE,
    viewport: {
      width: process.env.BROWSER_VIEWPORT_WIDTH,
      height: process.env.BROWSER_VIEWPORT_HEIGHT,
    },
    userAgent: process.env.USER_AGENT,
  },
  network: {
    requestTimeoutMs: process.env.REQUEST_TIMEOUT_MS,
    randomDelayMinMs: process.env.RANDOM_DELAY_MIN_MS,
    randomDelayMaxMs: process.env.RANDOM_DELAY_MAX_MS,
  },
  scrape: {
    maxPagesPerSource: process.env.MAX_PAGES_PER_SOURCE,
    maxListingsPerSource: process.env.MAX_LISTINGS_PER_SOURCE,
    globalTimeoutMs: process.env.GLOBAL_TIMEOUT_MS,
    readOnlyMode: process.env.READ_ONLY_MODE,
  },
  sources: {
    mobiledeEnabled: process.env.ENABLE_MOBILEDE,
    autoscout24Enabled: process.env.ENABLE_AUTOSCOUT24,
    leboncoinEnabled: process.env.ENABLE_LEBONCOIN,
  },
  mobilede: {
    apiBase: process.env.MOBILEDE_API_BASE,
    username: process.env.MOBILEDE_USERNAME,
    password: process.env.MOBILEDE_PASSWORD,
  },
  currency: {
    defaultCurrency: process.env.DEFAULT_CURRENCY,
    eurToChf: process.env.EUR_TO_CHF,
    eurToGbp: process.env.EUR_TO_GBP,
  },
  weights: {
    budget: process.env.WEIGHT_BUDGET,
    priceDeal: process.env.WEIGHT_PRICE_DEAL,
    mileage: process.env.WEIGHT_MILEAGE,
    year: process.env.WEIGHT_YEAR,
    seller: process.env.WEIGHT_SELLER,
    completeness: process.env.WEIGHT_COMPLETENESS,
    country: process.env.WEIGHT_COUNTRY,
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.ANTHROPIC_MODEL,
  },
};

export const config: AppConfig = ConfigSchema.parse(raw);

export const SUPPORTED_COUNTRIES = ["FR", "DE", "CH", "BE", "IT", "ES", "AT", "NL", "LU"] as const;
export type SupportedCountry = (typeof SUPPORTED_COUNTRIES)[number];

/**
 * Domains the browser is allowed to navigate to. Anything else is rejected
 * by the safety layer before Playwright even opens it.
 */
export const ALLOWED_HOSTS = [
  "www.autoscout24.com",
  "www.autoscout24.de",
  "www.autoscout24.fr",
  "www.autoscout24.ch",
  "www.autoscout24.be",
  "www.autoscout24.it",
  "www.autoscout24.es",
  "www.autoscout24.nl",
  "www.leboncoin.fr",
  "www.mobile.de",
  "services.mobile.de",
] as const;
