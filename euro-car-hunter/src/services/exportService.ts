import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createObjectCsvWriter } from "csv-writer";
import type { ScoredListing } from "@/core/scoring/scoreListing.js";
import { logger } from "@/utils/logger.js";

const OUTPUT_DIR = resolve(process.cwd(), "output");

const ensureDir = async (): Promise<void> => {
  await mkdir(OUTPUT_DIR, { recursive: true });
};

export interface ExportPaths {
  json: string;
  csv: string;
}

const stamp = (): string => new Date().toISOString().replace(/[:.]/g, "-");

export const exportResults = async (
  results: ScoredListing[],
  prefix = "search",
): Promise<ExportPaths> => {
  await ensureDir();
  const t = stamp();
  const jsonPath = resolve(OUTPUT_DIR, `${prefix}-${t}.json`);
  const csvPath = resolve(OUTPUT_DIR, `${prefix}-${t}.csv`);

  await writeFile(jsonPath, JSON.stringify(results, null, 2), "utf-8");

  const csv = createObjectCsvWriter({
    path: csvPath,
    header: [
      { id: "score", title: "score" },
      { id: "source", title: "source" },
      { id: "title", title: "title" },
      { id: "make", title: "make" },
      { id: "model", title: "model" },
      { id: "year", title: "year" },
      { id: "mileageKm", title: "mileage_km" },
      { id: "priceEur", title: "price_eur" },
      { id: "currency", title: "currency" },
      { id: "fuelType", title: "fuel" },
      { id: "transmission", title: "gearbox" },
      { id: "sellerType", title: "seller_type" },
      { id: "country", title: "country" },
      { id: "city", title: "city" },
      { id: "sourceUrl", title: "url" },
    ],
  });

  await csv.writeRecords(results.map((r) => ({ ...r })));
  logger.info({ jsonPath, csvPath, count: results.length }, "exports written");
  return { json: jsonPath, csv: csvPath };
};
