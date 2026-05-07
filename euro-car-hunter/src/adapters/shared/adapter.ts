import type { Listing, SearchCriteria, SourceId } from "@/core/types/index.js";

export interface AdapterContext {
  signal?: AbortSignal;
  maxListings?: number;
  maxPages?: number;
}

export interface AdapterResult {
  listings: Listing[];
  warnings: string[];
}

export interface SourceAdapter {
  readonly id: SourceId;
  readonly enabled: boolean;
  search(criteria: SearchCriteria, ctx?: AdapterContext): Promise<AdapterResult>;
}
