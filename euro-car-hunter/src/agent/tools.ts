import type { SearchCriteria, SourceId } from "@/core/types/index.js";
import { searchAllSources } from "@/core/orchestrator/searchAllSources.js";
import { parseSearchCriteria } from "@/core/parsing/parseSearchCriteria.js";
import { explainScore } from "@/core/scoring/explainScore.js";
import { getRunById, listRuns, getLatestRun } from "@/services/resultsStore.js";
import type { ScoredListing } from "@/core/scoring/scoreListing.js";

export interface AgentToolMeta {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

const STRUCT_OR_QUERY = {
  type: "object",
  properties: {
    query: { type: "string", description: "Free-text search query (FR/EN/DE)" },
    criteria: { type: "object", description: "Structured SearchCriteria object" },
    sources: {
      type: "array",
      items: { enum: ["mobilede", "autoscout24", "leboncoin"] },
      description: "Optional list of source IDs to query",
    },
    maxListingsPerSource: { type: "integer", minimum: 1, maximum: 200 },
  },
} as const;

export const AGENT_TOOL_DEFINITIONS: AgentToolMeta[] = [
  {
    name: "findUsedCars",
    description:
      "Search used cars matching the user's criteria across all enabled European sources. Returns scored, deduplicated listings.",
    input_schema: STRUCT_OR_QUERY,
  },
  {
    name: "findBestDeals",
    description:
      "Same as findUsedCars but returns only the top deals (highest score) up to the requested limit, with score explanations.",
    input_schema: {
      type: "object",
      properties: {
        ...STRUCT_OR_QUERY.properties,
        limit: { type: "integer", minimum: 1, maximum: 50 },
      },
    },
  },
  {
    name: "compareListings",
    description: "Side-by-side comparison of listings from a previous run by their externalId.",
    input_schema: {
      type: "object",
      required: ["runId", "listingIds"],
      properties: {
        runId: { type: "string" },
        listingIds: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 6 },
      },
    },
  },
  {
    name: "watchNewListings",
    description: "Re-run the same criteria and report listings that did not appear in the latest known run.",
    input_schema: STRUCT_OR_QUERY,
  },
  {
    name: "summarizeBestOptions",
    description: "Produce a short prose summary of the top N listings to surface to a non-technical user.",
    input_schema: {
      type: "object",
      properties: {
        ...STRUCT_OR_QUERY.properties,
        limit: { type: "integer", minimum: 1, maximum: 10 },
      },
    },
  },
];

interface BaseInput {
  query?: string;
  criteria?: SearchCriteria;
  sources?: SourceId[];
  maxListingsPerSource?: number;
}

const resolveCriteria = (input: BaseInput): SearchCriteria => {
  if (input.criteria) return input.criteria;
  if (input.query) return parseSearchCriteria(input.query).criteria;
  throw new Error("Either 'query' or 'criteria' must be provided");
};

export const findUsedCars = async (input: BaseInput) => {
  const criteria = resolveCriteria(input);
  const summary = await searchAllSources(criteria, {
    sources: input.sources,
    maxListingsPerSource: input.maxListingsPerSource,
  });
  return {
    runId: summary.id,
    criteria: summary.criteria,
    diagnostics: summary.diagnostics,
    total: summary.results.length,
    results: summary.results,
  };
};

export const findBestDeals = async (input: BaseInput & { limit?: number }) => {
  const result = await findUsedCars(input);
  const limit = Math.min(Math.max(input.limit ?? 10, 1), 50);
  const top = result.results.slice(0, limit).map((l) => ({
    ...l,
    explanation: explainScore(l),
  }));
  return { ...result, results: top };
};

export const compareListings = (input: { runId: string; listingIds: string[] }) => {
  const run = getRunById(input.runId);
  if (!run) throw new Error(`run ${input.runId} not found`);
  const matched = run.results.filter((l) => input.listingIds.includes(l.externalId));
  const fields: Array<keyof ScoredListing> = [
    "title",
    "year",
    "mileageKm",
    "priceEur",
    "fuelType",
    "transmission",
    "sellerType",
    "country",
    "city",
    "score",
  ];
  const table = fields.map((f) => ({
    field: f,
    values: matched.map((l) => ({ source: l.source, externalId: l.externalId, value: l[f] ?? null })),
  }));
  return { runId: input.runId, count: matched.length, fields: table, listings: matched };
};

export const watchNewListings = async (input: BaseInput) => {
  const previous = getLatestRun();
  const previousIds = new Set((previous?.results ?? []).map((l) => `${l.source}::${l.externalId}`));
  const fresh = await findUsedCars(input);
  const newOnes = fresh.results.filter((l) => !previousIds.has(`${l.source}::${l.externalId}`));
  return {
    runId: fresh.runId,
    previousRunId: previous?.id ?? null,
    newCount: newOnes.length,
    new: newOnes,
  };
};

export const summarizeBestOptions = async (input: BaseInput & { limit?: number }) => {
  const top = await findBestDeals({ ...input, limit: input.limit ?? 5 });
  const lines = top.results.map((l, i) => {
    const km = l.mileageKm ? `${l.mileageKm.toLocaleString("fr-CH")} km` : "km inconnu";
    const price = l.priceEur ? `${l.priceEur.toLocaleString("fr-CH")} €` : "prix inconnu";
    const year = l.year ?? "?";
    return `${i + 1}. [${l.source}] ${l.title} — ${year}, ${km}, ${price} (score ${l.score})`;
  });
  return {
    runId: top.runId,
    summary: lines.join("\n"),
    listings: top.results,
    runs: listRuns().length,
  };
};

export const AGENT_TOOLS = {
  findUsedCars,
  findBestDeals,
  compareListings,
  watchNewListings,
  summarizeBestOptions,
} as const;
