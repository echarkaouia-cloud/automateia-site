import type { Page } from "playwright";
import type { Listing } from "@/core/types/index.js";
import { logger } from "@/utils/logger.js";
import { normalizeListing } from "@/core/normalization/normalizeListing.js";
import { sanitizeRawListing } from "@/adapters/shared/sanitize.js";
import { LBC } from "./selectors.js";

const tryAcceptConsent = async (page: Page): Promise<void> => {
  for (const sel of LBC.consentAccept) {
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

interface LbcAdNode {
  list_id?: number;
  url?: string;
  subject?: string;
  body?: string;
  price?: number[] | number;
  attributes?: Array<{ key?: string; value?: string; key_label?: string }>;
  location?: { city?: string; zipcode?: string };
  owner?: { type?: string; name?: string };
  images?: { urls?: string[]; thumb_url?: string };
}

const findAdsInNextData = async (page: Page): Promise<LbcAdNode[]> => {
  const text = await page
    .locator(LBC.nextDataScript)
    .first()
    .textContent({ timeout: 1_500 })
    .catch(() => null);
  if (!text) return [];
  try {
    const blob = JSON.parse(text);
    const out: LbcAdNode[] = [];
    const walk = (node: unknown): void => {
      if (!node) return;
      if (Array.isArray(node)) return node.forEach(walk);
      if (typeof node !== "object") return;
      const obj = node as Record<string, unknown>;
      if ((obj.list_id || obj.url) && (obj.subject || obj.attributes)) {
        out.push(obj as LbcAdNode);
      }
      for (const v of Object.values(obj)) walk(v);
    };
    walk(blob);
    return out;
  } catch (err) {
    logger.debug({ err }, "lbc next_data parse failed");
    return [];
  }
};

const findAttr = (ad: LbcAdNode, key: string): string | undefined => {
  return ad.attributes?.find((a) => a.key === key)?.value;
};

const adNodeToListing = (ad: LbcAdNode): Listing | null => {
  if (!ad.url) return null;
  const priceRaw = Array.isArray(ad.price) ? ad.price[0] : ad.price;
  const raw = sanitizeRawListing({
    externalId: String(ad.list_id ?? ad.url.split("/").pop() ?? ""),
    sourceUrl: ad.url,
    title: ad.subject,
    make: findAttr(ad, "brand"),
    model: findAttr(ad, "model"),
    year: findAttr(ad, "regdate"),
    mileage: findAttr(ad, "mileage"),
    price: priceRaw,
    currency: "EUR",
    fuel: findAttr(ad, "fuel"),
    transmission: findAttr(ad, "gearbox"),
    power: findAttr(ad, "horsepower"),
    seller: ad.owner?.type,
    dealerName: ad.owner?.name,
    country: "FR",
    city: ad.location?.city,
    images: ad.images?.urls ?? (ad.images?.thumb_url ? [ad.images.thumb_url] : []),
    description: ad.body,
    raw: ad,
  });
  return normalizeListing(raw, "leboncoin");
};

interface CardSummary {
  href?: string;
  title?: string;
  price?: string;
  location?: string;
  image?: string;
}

const extractCardsViaDom = async (page: Page): Promise<CardSummary[]> => {
  return page.evaluate((sels) => {
    const cards = Array.from(document.querySelectorAll(sels.resultsList));
    const out: CardSummary[] = [];
    for (const card of cards) {
      const link = card.querySelector(sels.cardLink) as HTMLAnchorElement | null;
      if (!link?.href) continue;
      const t = (sel: string) => (card.querySelector(sel) as HTMLElement | null)?.innerText?.trim();
      out.push({
        href: link.href,
        title: t(sels.cardTitle),
        price: t(sels.cardPrice),
        location: t(sels.cardLocation),
        image: (card.querySelector(sels.cardImage) as HTMLImageElement | null)?.src,
      });
    }
    return out;
  }, LBC);
};

export const extractListingsFromPage = async (page: Page, baseUrl: string): Promise<Listing[]> => {
  await tryAcceptConsent(page);
  await page.waitForLoadState("domcontentloaded").catch(() => undefined);

  // Strategy 1: structured ads via __NEXT_DATA__
  const ads = await findAdsInNextData(page).catch(() => [] as LbcAdNode[]);
  const listings: Listing[] = [];
  if (ads.length) {
    for (const ad of ads) {
      const l = adNodeToListing(ad);
      if (l) listings.push(l);
    }
  }

  // Strategy 2: DOM fallback
  if (!listings.length) {
    const cards = await extractCardsViaDom(page);
    for (const card of cards) {
      if (!card.href) continue;
      const fullUrl = card.href.startsWith("http") ? card.href : new URL(card.href, baseUrl).toString();
      const raw = sanitizeRawListing({
        externalId: fullUrl.split("/").pop() ?? fullUrl,
        sourceUrl: fullUrl,
        title: card.title,
        price: card.price,
        currency: "EUR",
        country: "FR",
        city: card.location,
        images: card.image ? [card.image] : [],
        raw: card,
      });
      const l = normalizeListing(raw, "leboncoin");
      if (l) listings.push(l);
    }
  }
  return listings;
};
