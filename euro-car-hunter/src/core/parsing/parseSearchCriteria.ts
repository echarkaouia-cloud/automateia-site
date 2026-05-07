import type { SearchCriteria, FuelType, Transmission, SellerType } from "@/core/types/index.js";
import { SearchCriteriaSchema, type SearchCriteriaInput } from "@/core/schemas/index.js";
import { SUPPORTED_COUNTRIES, type SupportedCountry } from "@/config/index.js";

/**
 * Rule-based parser for free-text user queries. Designed to be replaced or
 * augmented later by an LLM parser via Claude API. Returns a strict, typed
 * SearchCriteria.
 *
 * The parser is intentionally conservative: when a token is ambiguous it
 * leaves the field unset rather than guessing. The caller can then enrich
 * with an LLM step if needed.
 */

const FUEL_PATTERNS: Array<[RegExp, FuelType]> = [
  [/\b(diesel|gazole|hdi|tdi|cdti|dci)\b/i, "diesel"],
  [/\b(essence|petrol|benzin|gasoline|tfsi|tsi)\b/i, "petrol"],
  [/\b(hybrid|hybride|hev|phev)\b/i, "hybrid"],
  [/\b(electric|electrique|ev|bev)\b/i, "electric"],
  [/\b(lpg|gpl)\b/i, "lpg"],
  [/\b(cng|gnv)\b/i, "cng"],
];

const TRANS_PATTERNS: Array<[RegExp, Transmission]> = [
  [/\b(automatic|automatique|automatik|auto|dsg|s-?tronic|tiptronic|edc|cvt)\b/i, "automatic"],
  [/\b(manual|manuel|manuelle|schaltgetriebe|boite manuelle)\b/i, "manual"],
];

const SELLER_PATTERNS: Array<[RegExp, SellerType]> = [
  [/\b(pro|professionnel|professional|dealer|garage|h(ä|a)ndler|concession)\b/i, "professional"],
  [/\b(particulier|private|privat)\b/i, "private"],
];

const COUNTRY_PATTERNS: Array<[RegExp, SupportedCountry]> = [
  [/\b(france|fr|paris|lyon|marseille)\b/i, "FR"],
  [/\b(allemagne|germany|deutschland|de|munich|berlin|hamburg)\b/i, "DE"],
  [/\b(suisse|switzerland|schweiz|ch|geneve|genève|zurich|lausanne)\b/i, "CH"],
  [/\b(belgique|belgium|be|bruxelles|brussels)\b/i, "BE"],
  [/\b(italie|italy|italia|it|milan|rome|roma)\b/i, "IT"],
  [/\b(espagne|spain|espana|españa|es|madrid|barcelone)\b/i, "ES"],
  [/\b(autriche|austria|at|vienne|wien)\b/i, "AT"],
  [/\b(pays-?bas|netherlands|holland|nl|amsterdam)\b/i, "NL"],
  [/\b(luxembourg|lu)\b/i, "LU"],
];

const KNOWN_MAKES = [
  "audi","bmw","mercedes","mercedes-benz","volkswagen","vw","peugeot","renault","citroen","citroën",
  "ford","opel","skoda","seat","fiat","alfa romeo","alfa","toyota","honda","mazda","nissan","hyundai",
  "kia","tesla","volvo","mini","porsche","jaguar","land rover","range rover","jeep","subaru","lexus",
  "ds","dacia","cupra","smart",
];

const stripAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

const detectMakeModel = (text: string): { make?: string; model?: string } => {
  const lower = stripAccents(text.toLowerCase());
  for (const make of KNOWN_MAKES) {
    const idx = lower.indexOf(make);
    if (idx >= 0) {
      const after = text.slice(idx + make.length).trim();
      const modelMatch = after.match(/^([a-z0-9][a-z0-9\- ]{0,30})/i);
      const model = modelMatch?.[1]?.trim().split(/[,;.]/)[0]?.trim();
      const cleanModel = model && model.length >= 1 && model.length <= 30 ? model : undefined;
      return { make: make.replace("vw", "volkswagen"), model: cleanModel };
    }
  }
  return {};
};

const detectYears = (text: string): { minYear?: number; maxYear?: number } => {
  const range = text.match(/(20\d{2}|19\d{2})\s*[-/àto]+\s*(20\d{2}|19\d{2})/i);
  if (range?.[1] && range?.[2]) {
    const a = Number(range[1]);
    const b = Number(range[2]);
    return { minYear: Math.min(a, b), maxYear: Math.max(a, b) };
  }
  const minOnly = text.match(/(20\d{2}|19\d{2})\s*\+/);
  if (minOnly?.[1]) return { minYear: Number(minOnly[1]) };
  const after = text.match(/\b(?:apr(?:e|è)s|since|ab|depuis)\s+(20\d{2}|19\d{2})/i);
  if (after?.[1]) return { minYear: Number(after[1]) };
  const before = text.match(/\b(?:avant|before|bis)\s+(20\d{2}|19\d{2})/i);
  if (before?.[1]) return { maxYear: Number(before[1]) };
  return {};
};

const detectMaxMileage = (text: string): number | undefined => {
  const m = text.match(/(?:moins de|max(?:imum)?|sous|under|less than|max)\s*(\d{2,3})[\s'.]*(\d{3})?\s*km/i);
  if (m) {
    const a = m[1] ?? "";
    const b = m[2] ?? "";
    return Number(`${a}${b}`);
  }
  const k = text.match(/(\d{2,3})\s*[k]\s*km/i);
  if (k?.[1]) return Number(k[1]) * 1_000;
  return undefined;
};

const detectMaxPrice = (text: string): { maxPrice?: number; currency?: "EUR" | "CHF" | "GBP" | "USD" } => {
  const m = text.match(
    /(?:moins de|max(?:imum)?|sous|under|jusqu'?(?:a|à))\s*(\d{1,3}(?:[ ',.]?\d{3})*)\s*(€|eur|euros?|chf|gbp|£|usd|\$|k)?/i,
  );
  if (m) {
    let n = Number(m[1]?.replace(/[^\d]/g, "") ?? "");
    const sym = (m[2] ?? "").toLowerCase();
    if (sym === "k") n *= 1_000;
    let currency: "EUR" | "CHF" | "GBP" | "USD" | undefined;
    if (sym.includes("chf")) currency = "CHF";
    else if (sym.includes("£") || sym.includes("gbp")) currency = "GBP";
    else if (sym.includes("$") || sym.includes("usd")) currency = "USD";
    else if (sym) currency = "EUR";
    return { maxPrice: n, currency };
  }
  const k = text.match(/\b(\d{1,3})\s*k\b\s*(€|eur|chf|gbp|usd)?/i);
  if (k?.[1]) {
    const ccy = (k[2] ?? "").toLowerCase();
    let currency: "EUR" | "CHF" | "GBP" | "USD" | undefined;
    if (ccy.includes("chf")) currency = "CHF";
    else if (ccy.includes("gbp")) currency = "GBP";
    else if (ccy.includes("usd")) currency = "USD";
    else currency = "EUR";
    return { maxPrice: Number(k[1]) * 1_000, currency };
  }
  return {};
};

const matchFirst = <T>(text: string, table: Array<[RegExp, T]>): T | undefined => {
  for (const [re, val] of table) if (re.test(text)) return val;
  return undefined;
};

const detectCountries = (text: string): SupportedCountry[] => {
  const found = new Set<SupportedCountry>();
  for (const [re, code] of COUNTRY_PATTERNS) if (re.test(text)) found.add(code);
  return [...found];
};

export interface ParseResult {
  criteria: SearchCriteria;
  warnings: string[];
}

export const parseSearchCriteria = (input: string | SearchCriteriaInput): ParseResult => {
  const warnings: string[] = [];

  // Already structured? Validate and return.
  if (typeof input === "object" && input !== null) {
    const parsed = SearchCriteriaSchema.safeParse(input);
    if (!parsed.success) {
      throw new Error(`Invalid criteria: ${parsed.error.errors.map((e) => e.message).join("; ")}`);
    }
    return { criteria: parsed.data as SearchCriteria, warnings };
  }

  const text = String(input).trim();
  if (!text) throw new Error("Empty search query");

  const { make, model } = detectMakeModel(text);
  const { minYear, maxYear } = detectYears(text);
  const maxMileageKm = detectMaxMileage(text);
  const { maxPrice, currency } = detectMaxPrice(text);
  const fuelType = matchFirst(text, FUEL_PATTERNS) ?? "any";
  const transmission = matchFirst(text, TRANS_PATTERNS) ?? "any";
  const sellerType = matchFirst(text, SELLER_PATTERNS) ?? "any";
  const countries = detectCountries(text);

  const draft: SearchCriteriaInput = {
    make,
    model,
    minYear,
    maxYear,
    maxMileageKm,
    maxPrice,
    currency: currency ?? "EUR",
    fuelType,
    transmission,
    sellerType,
    countries: countries.length ? countries : (["FR", "DE", "CH"] as SupportedCountry[]),
    sortPreference: "best_match",
    freeText: text.slice(0, 2_000),
  };

  if (!make) warnings.push("make not detected");
  if (!maxPrice) warnings.push("price ceiling not detected");
  if (!Object.values(SUPPORTED_COUNTRIES).flat().length) warnings.push("no country detected");

  const parsed = SearchCriteriaSchema.safeParse(draft);
  if (!parsed.success) {
    throw new Error(`Failed to validate parsed criteria: ${parsed.error.errors.map((e) => e.message).join("; ")}`);
  }
  return { criteria: parsed.data as SearchCriteria, warnings };
};
