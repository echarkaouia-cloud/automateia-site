import { config } from "@/config/index.js";
import type { Currency } from "@/core/types/index.js";

const SYMBOL_TO_CCY: Record<string, Currency> = {
  "€": "EUR",
  EUR: "EUR",
  "$": "USD",
  USD: "USD",
  "£": "GBP",
  GBP: "GBP",
  CHF: "CHF",
  "Fr.": "CHF",
  "CHf": "CHF",
};

export const detectCurrency = (raw: unknown): Currency | undefined => {
  if (raw === null || raw === undefined) return undefined;
  const s = String(raw).toUpperCase();
  for (const [sym, ccy] of Object.entries(SYMBOL_TO_CCY)) {
    if (s.includes(sym.toUpperCase())) return ccy;
  }
  return undefined;
};

/**
 * Convert any supported currency to EUR using configured static rates.
 * For production-grade accuracy, swap with a live FX service.
 */
export const toEur = (amount: number, currency: Currency | undefined): number => {
  if (!currency || currency === "EUR") return amount;
  switch (currency) {
    case "CHF":
      return +(amount * config.currency.eurToChf).toFixed(2);
    case "GBP":
      return +(amount / config.currency.eurToGbp).toFixed(2);
    case "USD":
      return +(amount * 0.92).toFixed(2); // conservative static fallback
    default:
      return amount;
  }
};
