import { sleep } from "@/utils/delay.js";
import { logger } from "@/utils/logger.js";

export interface RetryOptions {
  retries: number;
  baseMs: number;
  factor?: number;
  jitter?: boolean;
  label?: string;
}

export const withRetry = async <T>(fn: () => Promise<T>, opts: RetryOptions): Promise<T> => {
  const { retries, baseMs, factor = 2, jitter = true, label = "task" } = opts;
  let lastErr: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      const wait = baseMs * Math.pow(factor, attempt);
      const final = jitter ? wait * (0.7 + Math.random() * 0.6) : wait;
      logger.warn({ err, attempt, label }, `retrying ${label} in ${Math.round(final)}ms`);
      await sleep(final);
    }
  }
  throw lastErr;
};
