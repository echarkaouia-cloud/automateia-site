import { config } from "@/config/index.js";
import { httpRequest } from "@/adapters/shared/httpClient.js";
import { withRetry } from "@/adapters/shared/retry.js";
import { logger } from "@/utils/logger.js";

export interface MobileDeSearchResponse {
  total?: number;
  ads?: Array<Record<string, unknown>>;
  pageNumber?: number;
  pageSize?: number;
}

export const isMobileDeConfigured = (): boolean =>
  Boolean(config.mobilede.username && config.mobilede.password && config.sources.mobiledeEnabled);

const basicAuthHeader = (): string => {
  const token = Buffer.from(`${config.mobilede.username}:${config.mobilede.password}`).toString("base64");
  return `Basic ${token}`;
};

export const searchMobileDeRaw = async (params: URLSearchParams, page = 1): Promise<MobileDeSearchResponse> => {
  if (!isMobileDeConfigured()) {
    throw new Error("mobile.de adapter not configured");
  }
  params.set("pageNumber", String(page));
  const url = `${config.mobilede.apiBase}/search?${params.toString()}`;

  return withRetry(
    async () => {
      const res = await httpRequest<MobileDeSearchResponse>(url, {
        method: "GET",
        headers: {
          authorization: basicAuthHeader(),
          accept: "application/json",
        },
        timeoutMs: config.network.requestTimeoutMs,
      });
      if (!res.ok) {
        logger.warn({ status: res.status, url }, "mobile.de search non-ok");
        throw new Error(`mobile.de returned status ${res.status}`);
      }
      return res.body;
    },
    { retries: 2, baseMs: 800, label: "mobilede.search" },
  );
};
