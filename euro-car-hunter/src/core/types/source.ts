export type SourceId = "mobilede" | "autoscout24" | "leboncoin";

export const ALL_SOURCES: ReadonlyArray<SourceId> = ["mobilede", "autoscout24", "leboncoin"];

export interface SourceDiagnostic {
  source: SourceId;
  ok: boolean;
  count: number;
  durationMs: number;
  enabled: boolean;
  error?: string;
  warnings?: string[];
}
