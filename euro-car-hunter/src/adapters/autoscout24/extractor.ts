import type { Page } from "playwright";
import type { Listing } from "@/core/types/index.js";
import { logger } from "@/utils/logger.js";
import { normalizeListing } from "@/core/normalization/normalizeListing.js";
import { sanitizeRawListing } from "@/adapters/shared/sanitize.js";
import { AS24 } from "./selectors.js";

const tryAcceptConsent = async (page: Page): Promise<void> => {
  for (const sel of AS24.consentAccept) {
    try {
      const btn = page.locator(sel).first();
      if (await btn.isVisible({ timeout: 1_500 }).catch(() => false)) {
        await btn.click({ timeout: 2_000 });
        return;
      }
    } catch {
      /* keep trying */
    }
  }
};

const readJsonLd = async (page: Page): Promise<Array<Record<string, unknown>>> => {
  const blobs = await page
    .locator(AS24.jsonLd)
    .allTextContents()
    .catch(() => [] as string[]);
  const items: Array<Record<string, unknown>> = [];
  for (const blob of blobs) {
    try {
      const parsed = JSON.parse(blob);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      for (const node of arr) {
        if (!node || typeof node !== "object") continue;
        items.push(node as Record<string, unknown>);
        const graph = (node as { "@graph"?: unknown[] })["@graph"];
        if (Array.isArray(graph)) {
          for (const sub of graph) if (sub && typeof sub === "object") items.push(sub as Record<string, unknown>);
        }
      }
    } catch {
      /* malformed JSON-LD, ignore */
    }
  }
  return items;
};

interface CardSummary {
  href?: string;
  title?: string;
  price?: string;
  mileage?: string;
  year?: string;
  fuel?: string;
  transmission?: string;
  seller?: string;
  city?: string;
  country?: string;
  image?: string;
  externalId?: string;
}

const extractCardsViaDom = async (page: Page): Promise<CardSummary[]> => {
  return page.evaluate((sels) => {
    const cards = Array.from(document.querySelectorAll(sels.listingCard.join(", ")));
    const result: CardSummary[] = [];
    for (const card of cards) {
      const link = card.querySelector(sels.listingLinkInCard) as HTMLAnchorElement | null;
      if (!link?.href) continue;
      const txt = (s: string | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
      const grab = (selector: string) =>
        (card.querySelector(selector) as HTMLElement | null)?.innerText ?? "";

      const externalId = card.getAttribute("data-id") ?? card.getAttribute("data-listing-id") ?? undefined;
      result.push({
        href: link.href,
        title: txt(grab('h2, [data-testid="title"]')),
        price: txt(grab('[data-testid="price-section-price"], [data-testid="price"], [class*="Price_price"]')),
        mileage: txt(grab('[data-testid="VehicleDetails-mileage_road"]')),
        year: txt(grab('[data-testid="VehicleDetails-calendar"]')),
        fuel: txt(grab('[data-testid="VehicleDetails-gas_pump"]')),
        transmission: txt(grab('[data-testid="VehicleDetails-transmission"]')),
        seller: txt(grab('[data-testid="sellerinfo-private"], [data-testid="sellerinfo-dealer"]')),
        city: txt(grab('[data-testid="sellerinfo-address"]')),
        image: (card.querySelector("img") as HTMLImageElement | null)?.src,
        externalId,
      });
    }
    return result;
  }, AS24);
};

interface NextDataItem {
  url?: string;
  prettyUrl?: string;
  price?: { display?: string; raw?: number; currency?: string };
  mileage?: number;
  firstRegistrationDate?: string;
  fuelType?: string;
  transmission?: string;
  vehicle?: { make?: string; model?: string; modelVersionInput?: string };
  location?: { city?: string; countryCode?: string };
  seller?: { type?: string; name?: string };
  images?: Array<{ mainImage?: { url?: string }; url?: string }>;
  id?: string | number;
}

const findListingsInNextData = async (page: Page): Promise<NextDataItem[]> => {
  const text = await page
    .locator(AS24.nextDataScript)
    .first()
    .textContent({ timeout: 1_500 })
    .catch(() => null);
  if (!text) return [];
  try {
    const blob = JSON.parse(text);
    const out: NextDataItem[] = [];
    const walk = (node: unknown): void => {
      if (!node) return;
      if (Array.isArray(node)) return node.forEach(walk);
      if (typeof node !== "object") return;
      const obj = node as Record<string, unknown>;
      if (
        typeof obj.id !== "undefined" &&
        (typeof obj.url === "string" || typeof obj.prettyUrl === "string") &&
        (obj.vehicle || obj.price || obj.mileage)
      ) {
        out.push(obj as NextDataItem);
      }
      for (const v of Object.values(obj)) walk(v);
    };
    walk(blob);
    return out;
  } catch {
    return [];
  }
};

export const extractListingsFromPage = async (page: Page, baseUrl: string): Promise<Listing[]> => {
  await tryAcceptConsent(page);
  await page.waitForLoadState("domcontentloaded").catch(() => undefined);

  // Strategy 1: __NEXT_DATA__ (most reliable when present)
  const nextItems = await findListingsInNextData(page).catch(() => [] as NextDataItem[]);
  const collected: Listing[] = [];
  if (nextItems.length) {
    logger.debug({ count: nextItems.length }, "as24 next_data extraction");
    for (const item of nextItems) {
      const detailUrl = item.url ?? item.prettyUrl ?? "";
      if (!detailUrl) continue;
      const fullUrl = detailUrl.startsWith("http") ? detailUrl : new URL(detailUrl, baseUrl).toString();
      const raw = sanitizeRawListing({
        externalId: String(item.id ?? fullUrl.split("/").pop() ?? ""),
        sourceUrl: fullUrl,
        title: [item.vehicle?.make, item.vehicle?.model, item.vehicle?.modelVersionInput].filter(Boolean).join(" "),
        make: item.vehicle?.make,
        model: item.vehicle?.model,
        trim: item.vehicle?.modelVersionInput,
        year: item.firstRegistrationDate,
        mileage: item.mileage,
        price: item.price?.raw ?? item.price?.display,
        currency: item.price?.currency,
        fuel: item.fuelType,
        transmission: item.transmission,
        seller: item.seller?.type,
        dealerName: item.seller?.name,
        country: item.location?.countryCode,
        city: item.location?.city,
        images: (item.images ?? []).map((i) => i.mainImage?.url ?? i.url ?? "").filter(Boolean),
        raw: item,
      });
      const l = normalizeListing(raw, "autoscout24");
      if (l) collected.push(l);
    }
  }

  // Strategy 2: JSON-LD Vehicle/Offer
  if (!collected.length) {
    const jsonld = await readJsonLd(page);
    for (const node of jsonld) {
      const type = node["@type"];
      if (type !== "Vehicle" && type !== "Car" && type !== "Offer") continue;
      const offerNode = (node.offers ?? node) as Record<string, unknown>;
      const url = (node.url ?? offerNode.url) as string | undefined;
      if (!url) continue;
      const raw = sanitizeRawListing({
        externalId: (node.identifier ?? url.split("/").pop() ?? "") as string,
        sourceUrl: url,
        title: node.name as string,
        make: (node.brand as { name?: string })?.name,
        model: node.model as string,
        year: node.vehicleModelDate ?? node.productionDate,
        mileage: (node.mileageFromOdometer as { value?: number })?.value,
        price: offerNode.price,
        currency: offerNode.priceCurrency,
        fuel: node.fuelType,
        transmission: node.vehicleTransmission,
        images: Array.isArray(node.image)
          ? (node.image as string[]).filter((u) => typeof u === "string")
          : typeof node.image === "string"
            ? [node.image as string]
            : [],
        raw: node,
      });
      const l = normalizeListing(raw, "autoscout24");
      if (l) collected.push(l);
    }
  }

  // Strategy 3: DOM card scraping (last resort)
  if (!collected.length) {
    const cards = await extractCardsViaDom(page);
    for (const card of cards) {
      if (!card.href) continue;
      const raw = sanitizeRawListing({
        externalId: card.externalId ?? card.href.split("/").pop() ?? "",
        sourceUrl: card.href,
        title: card.title,
        price: card.price,
        mileage: card.mileage,
        year: card.year,
        fuel: card.fuel,
        transmission: card.transmission,
        seller: card.seller,
        city: card.city,
        country: card.country,
        images: card.image ? [card.image] : [],
        raw: card,
      });
      const l = normalizeListing(raw, "autoscout24");
      if (l) collected.push(l);
    }
  }

  return collected;
};
