/**
 * Build a canonical form of a URL: lowercase host, strip tracking params,
 * remove trailing slashes. Used by dedupe to match identical listings posted
 * on multiple landing pages.
 */
const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "mc_cid",
  "mc_eid",
  "ref",
  "referer",
  "_branch_match_id",
]);

export const canonicalizeUrl = (raw: string): string => {
  try {
    const u = new URL(raw);
    u.hostname = u.hostname.toLowerCase();
    for (const k of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.has(k.toLowerCase())) u.searchParams.delete(k);
    }
    let s = u.toString();
    if (s.endsWith("/")) s = s.slice(0, -1);
    return s;
  } catch {
    return raw;
  }
};

export const safeJoin = (base: string, path: string): string => {
  try {
    return new URL(path, base).toString();
  } catch {
    return path;
  }
};
