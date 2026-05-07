import { sanitizeUntrusted } from "@/utils/safety.js";

/**
 * Convenience wrapper to apply a uniform sanitisation pass on raw extraction
 * objects before they enter our domain model. Removes obvious injection
 * markers and bounds string sizes.
 */
export const sanitizeRawListing = <T extends Record<string, unknown>>(raw: T): T => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string") out[k] = sanitizeUntrusted(v, 4_000);
    else if (Array.isArray(v))
      out[k] = v.map((item) => (typeof item === "string" ? sanitizeUntrusted(item, 1_000) : item));
    else out[k] = v;
  }
  return out as T;
};
