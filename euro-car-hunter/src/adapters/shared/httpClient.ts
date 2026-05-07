import { request } from "undici";
import { config } from "@/config/index.js";
import { assertAllowedUrl } from "@/utils/safety.js";

export interface HttpResponse<T = unknown> {
  status: number;
  ok: boolean;
  body: T;
  headers: Record<string, string | string[]>;
}

export interface HttpOptions {
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string | Uint8Array;
  json?: unknown;
  timeoutMs?: number;
  expectJson?: boolean;
}

/**
 * Minimal HTTP client. Refuses to call any host outside the allow-list.
 * For API-style sources only — not used by Playwright adapters.
 */
export const httpRequest = async <T = unknown>(url: string, opts: HttpOptions = {}): Promise<HttpResponse<T>> => {
  assertAllowedUrl(url);

  const {
    method = "GET",
    headers = {},
    body,
    json,
    timeoutMs = config.network.requestTimeoutMs,
    expectJson = true,
  } = opts;

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);

  try {
    const finalHeaders: Record<string, string> = {
      "user-agent": config.browser.userAgent,
      accept: expectJson ? "application/json" : "*/*",
      ...headers,
    };
    let payload: string | Uint8Array | undefined = body;
    if (json !== undefined) {
      payload = JSON.stringify(json);
      finalHeaders["content-type"] = "application/json";
    }

    const res = await request(url, {
      method,
      headers: finalHeaders,
      body: payload,
      signal: ac.signal,
      maxRedirections: 3,
    });

    const text = await res.body.text();
    let parsed: unknown = text;
    if (expectJson && text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    return {
      status: res.statusCode,
      ok: res.statusCode >= 200 && res.statusCode < 300,
      body: parsed as T,
      headers: res.headers as Record<string, string | string[]>,
    };
  } finally {
    clearTimeout(timer);
  }
};
