import type { Currency } from "@/core/types/index.js";
import { toEur } from "@/core/normalization/currency.js";

export const convertToEur = (amount: number, from: Currency | undefined): number => toEur(amount, from);
