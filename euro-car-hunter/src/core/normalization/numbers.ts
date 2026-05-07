/**
 * Robust numeric parsing for messy listing data.
 *
 * Handles: "28.500 km", "28 500", "28,500 km", "1'200 km", "120000km",
 *           "EUR 24.990,-", "24 990 €", "24'990.-", "CHF 32'500".
 */

export const parseInt0 = (raw: unknown): number | undefined => {
  if (raw === null || raw === undefined || raw === "") return undefined;
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.trunc(raw);
  const digits = String(raw).replace(/[^\d]/g, "");
  if (!digits) return undefined;
  const n = Number(digits);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
};

export const parseFloatLoose = (raw: unknown): number | undefined => {
  if (raw === null || raw === undefined || raw === "") return undefined;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  let s = String(raw).trim();

  // strip currency symbols and trailing junk
  s = s.replace(/[€$£¥₣]/g, "").replace(/(?:eur|chf|gbp|usd)/gi, "");
  s = s.replace(/[^\d.,'\-\s]/g, "");

  // remove thousand separators (space/apostrophe), keep last . or , as decimal
  s = s.replace(/['\s]/g, "");

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");

  if (lastComma === -1 && lastDot === -1) {
    const n = Number(s);
    return Number.isFinite(n) ? n : undefined;
  }
  // pick the right-most as the decimal sep
  const decimalIdx = Math.max(lastComma, lastDot);
  const intPart = s.slice(0, decimalIdx).replace(/[.,]/g, "");
  const decPart = s.slice(decimalIdx + 1).replace(/[^\d]/g, "");
  const n = Number(`${intPart}.${decPart || "0"}`);
  return Number.isFinite(n) ? n : undefined;
};

export const parseMileageKm = (raw: unknown): number | undefined => {
  if (raw === null || raw === undefined) return undefined;
  const s = String(raw).toLowerCase();
  // explicit miles -> convert
  if (/\bmi(les)?\b/.test(s) && !/\bkm\b/.test(s)) {
    const n = parseInt0(s);
    return n === undefined ? undefined : Math.round(n * 1.60934);
  }
  return parseInt0(s);
};

export const parseYear = (raw: unknown): number | undefined => {
  if (raw === null || raw === undefined) return undefined;
  const s = String(raw);
  const m = s.match(/(19[5-9]\d|20\d{2})/);
  if (!m) return undefined;
  const y = Number(m[1]);
  if (y < 1950 || y > new Date().getFullYear() + 1) return undefined;
  return y;
};

export const parsePowerHp = (raw: unknown): number | undefined => {
  if (raw === null || raw === undefined) return undefined;
  const s = String(raw);
  const hp = s.match(/(\d{2,4})\s*(?:hp|ch|cv|ps)\b/i);
  if (hp?.[1]) return Number(hp[1]);
  const kw = s.match(/(\d{2,4})\s*kw\b/i);
  if (kw?.[1]) return Math.round(Number(kw[1]) * 1.35962);
  return undefined;
};
