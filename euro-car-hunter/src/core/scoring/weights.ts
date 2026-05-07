import { config } from "@/config/index.js";

export interface ScoringWeights {
  budget: number;
  priceDeal: number;
  mileage: number;
  year: number;
  seller: number;
  completeness: number;
  country: number;
}

export const defaultWeights = (): ScoringWeights => ({ ...config.weights });

export const normalizeWeights = (w: ScoringWeights): ScoringWeights => {
  const total = Object.values(w).reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v / total])) as ScoringWeights;
};
