import { config } from "@/config/index.js";

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export const randomDelay = async (
  minMs: number = config.network.randomDelayMinMs,
  maxMs: number = config.network.randomDelayMaxMs,
): Promise<void> => {
  const lo = Math.max(0, Math.min(minMs, maxMs));
  const hi = Math.max(0, Math.max(minMs, maxMs));
  const ms = Math.floor(lo + Math.random() * (hi - lo));
  if (ms > 0) await sleep(ms);
};
