import type { SearchCriteria, SourceDiagnostic } from "@/core/types/index.js";
import type { ScoredListing } from "@/core/scoring/scoreListing.js";

export interface SearchRunSummary {
  id: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  criteria: SearchCriteria;
  diagnostics: SourceDiagnostic[];
  results: ScoredListing[];
  exports?: { json?: string; csv?: string };
}

const HISTORY: SearchRunSummary[] = [];
const MAX_HISTORY = 25;

export const saveRun = (run: SearchRunSummary): void => {
  HISTORY.unshift(run);
  while (HISTORY.length > MAX_HISTORY) HISTORY.pop();
};

export const getLatestRun = (): SearchRunSummary | undefined => HISTORY[0];

export const listRuns = (): SearchRunSummary[] => [...HISTORY];

export const getRunById = (id: string): SearchRunSummary | undefined => HISTORY.find((r) => r.id === id);
