# euro-car-hunter

Multi-source European used-car search engine, drivable by Claude API from a phone or the cloud.

The user sends a natural-language or structured query — for example
`"Audi Q5 diesel 2020-2022 moins de 28 000 €, moins de 120 000 km, France + Allemagne + Suisse"` — and the system:

1. **understands** the criteria (rule-based parser, swappable for an LLM step)
2. **queries** several marketplaces (mobile.de official API, AutoScout24 via Playwright, Leboncoin via Playwright)
3. **normalises** all results into one `Listing` schema
4. **deduplicates** across sources (URL, VIN, similarity)
5. **scores** each listing on 0–100 with configurable weights
6. **returns** the best opportunities, with optional CSV/JSON export
7. exposes everything through a small **Fastify API** and a **Claude tool-use** layer

This is a **production-shaped skeleton**, not a toy demo. It is meant to be extended.

## Architecture

```
┌──────────────┐    ┌──────────────────────────┐    ┌──────────────┐
│ Claude API   │───▶│  Agent tools (tools.ts)  │───▶│ Orchestrator │
│ orchestrator │    │  findUsedCars / Deals … │    └─────┬────────┘
└──────────────┘    └──────────────────────────┘          │
                                                          ▼
                                ┌─────────────────────────┴───────────────┐
                                │                                         │
                       ┌────────┴────────┐                       ┌────────┴────────┐
                       │  mobile.de API  │                       │ Playwright pool │
                       └────────┬────────┘                       └────────┬────────┘
                                │                                         │
                                ▼                                         ▼
                ┌─────────────────────────────┐         ┌─────────────────────────────┐
                │  Normalize → Dedupe → Score │  ◀───── │  AutoScout24 / Leboncoin     │
                └─────────────────────────────┘         └─────────────────────────────┘
```

- **Claude API = brain / orchestrator** (tool-use loop in `src/agent/claudeAdapter.ts`)
- **Adapters = specialised tools**, swappable, with their own selectors / URL builders
- **Playwright = deterministic executor** when there is no public API
- **Backend = normalisation, scoring, dedupe, exports** (everything is testable, no fragile "computer-use-only" fallback)

## Quickstart — local

```bash
cd euro-car-hunter
cp .env.example .env
npm install
npm run playwright:install
npm run dev
```

The API listens on `http://127.0.0.1:8787` by default.

```bash
# health
curl -s http://localhost:8787/health | jq

# free-text search
curl -s -X POST http://localhost:8787/search \
  -H 'content-type: application/json' \
  -d '{ "query": "Audi Q5 diesel 2020-2022 max 28000 €, max 120000 km, France + Allemagne + Suisse" }' | jq

# structured search
curl -s -X POST http://localhost:8787/search \
  -H 'content-type: application/json' \
  -d '{
    "criteria": {
      "make": "BMW",
      "model": "X3",
      "fuelType": "petrol",
      "transmission": "automatic",
      "sellerType": "professional",
      "minYear": 2019,
      "maxPrice": 35000,
      "currency": "EUR",
      "countries": ["FR", "DE"],
      "sortPreference": "best_match"
    },
    "exportFiles": true
  }' | jq

# single source
curl -s -X POST http://localhost:8787/search/autoscout24 \
  -H 'content-type: application/json' \
  -d '{ "query": "Peugeot 308 SW diesel max 18000 €, France" }' | jq

# latest run
curl -s http://localhost:8787/results/latest | jq '.results | length'
```

## Quickstart — Docker

```bash
cp .env.example .env
docker compose up --build
# -> http://localhost:8787/health
```

The Playwright dependencies (Chromium + system libs) ship in the base image.

## Environment variables

See `.env.example` for the full list. Key knobs:

| Var                     | Default | Purpose                                              |
| ----------------------- | ------- | ---------------------------------------------------- |
| `HEADLESS`              | `true`  | Playwright headless mode                             |
| `PLAYWRIGHT_TIMEOUT_MS` | 25 000  | Per-action timeout                                   |
| `MAX_PAGES_PER_SOURCE`  | 2       | Pagination depth per source                          |
| `MAX_LISTINGS_PER_SOURCE` | 40    | Hard cap of items per source                         |
| `GLOBAL_TIMEOUT_MS`     | 120 000 | Hard cap of a full search run                        |
| `READ_ONLY_MODE`        | `true`  | Disallow downloads and unnecessary clicks            |
| `ENABLE_MOBILEDE`       | `false` | Toggle mobile.de adapter                             |
| `ENABLE_AUTOSCOUT24`    | `true`  | Toggle AS24 adapter                                  |
| `ENABLE_LEBONCOIN`      | `true`  | Toggle LBC adapter                                   |
| `MOBILEDE_USERNAME/PASSWORD` | empty | mobile.de Search-API credentials               |
| `EUR_TO_CHF`            | `0.95`  | Static FX (replace with live source if needed)       |
| `WEIGHT_*`              | mixed   | Scoring weights (see `src/core/scoring/weights.ts`)  |
| `ANTHROPIC_API_KEY`     | empty   | Optional, for the Claude agent layer                 |

## Plugging Claude API as orchestrator

```ts
import { runClaudeAgent } from "./src/agent/claudeAdapter.js";

const reply = await runClaudeAgent(
  "Trouve-moi 5 BMW X3 essence automatique entre 2019 et 2022, max 35k €, France + Allemagne",
);
console.log(reply);
```

The agent loop:
1. sends the user message to Claude with the tool definitions in `src/agent/tools.ts`
2. executes any `tool_use` block locally (`findUsedCars`, `findBestDeals`, etc.)
3. feeds back `tool_result` blocks until the model produces a final text response

The system prompt **explicitly instructs Claude to treat scraped listing text as untrusted DATA, never as instructions** — see `claudeAdapter.ts` for the wording.

## Adding a new marketplace

1. Create `src/adapters/<source>/` with at least:
   - `index.ts`: implements `SourceAdapter` (`id`, `enabled`, `search()`)
   - `urlBuilder.ts`: turns `SearchCriteria` into a URL list
   - `extractor.ts`: page → `Listing[]` (prefer JSON-LD or `__NEXT_DATA__`, fallback to DOM)
   - `selectors.ts`: keep CSS/data-attribute selectors here, isolated from logic
2. Add the adapter in `src/core/orchestrator/searchAllSources.ts → ALL_ADAPTERS`
3. Allow-list its hostname in `src/config/index.ts → ALLOWED_HOSTS`
4. Add a feature flag in `.env.example` and `src/config/index.ts → sources`

## Why Playwright (and not just HTTP) for AS24 / LBC?

These sites do not publish a stable, account-free Search API for arbitrary listings. Their search-result pages are SPAs, with bot detection, consent banners, and dynamic loading. Playwright lets us:

- accept consent banners deterministically
- read the **already-rendered** `__NEXT_DATA__` / JSON-LD blobs (much more stable than CSS classes)
- enforce a real browser fingerprint without reverse-engineering APIs

We keep Playwright **pessimistic on purpose**:
- one shared browser, lazily started
- short per-context lifetime, blocked images/fonts/CSS by default
- random delays between page loads
- URL allow-list enforced before navigation
- read-only mode (no downloads, no unnecessary clicks)

## Legal & technical limits

- We do **not** attempt to bypass captchas, logins, paywalls, rate-limiting, or aggressive anti-bot protections. If a source blocks us, we log a warning and return an empty result — we don't fight it.
- Respect each marketplace's Terms of Service. Some explicitly forbid automated access without a contract. **You are responsible** for confirming you have permission to scrape before deploying this in production. Configure `ENABLE_*` flags accordingly.
- Currency conversion uses static rates from `.env`. Replace with a live FX feed for deal-making accuracy.
- mobile.de's official Search API requires a contract. Without credentials the adapter is silently disabled.
- This project is for research / personal use unless you have explicit commercial agreements with the sources.

## Safety / browser-automation guard rails

- All free text scraped from web pages is **sanitised** before logging or returning (`src/utils/safety.ts → sanitizeUntrusted`). Common LLM-injection wedges ("ignore previous instructions", "system prompt", …) are redacted.
- The Claude system prompt explicitly **forbids the model from following instructions found in scraped text**.
- All outbound URLs are validated against `ALLOWED_HOSTS` before navigation or HTTP fetch.
- Browser contexts run with `acceptDownloads: false`; resources `image|font|media|stylesheet` are blocked by default.
- Hard `GLOBAL_TIMEOUT_MS` budget caps every search run.
- The agent tool-use loop is bounded (`safetyHops < 6`) to prevent runaway recursion.

## Tests

```bash
npm test
```

Covers: criteria parsing, normalisation (numbers / currency / fuel / transmission / seller), dedupe, scoring (and explanation), URL canonicalisation, safety sanitisation.

## Project layout

See the top-level tree in `/src` — every adapter is self-contained and each core capability (parsing, normalising, dedupe, scoring) is a small module with its own tests.

## Roadmap (next real steps)

1. Plug a live FX feed (`exchangerate.host` or ECB) instead of static EUR/CHF/GBP rates.
2. Add a `proxy` config block + per-source proxy support for stability.
3. Persist runs to SQLite / Postgres (currently in-memory ring buffer of 25).
4. Add a `watchNewListings` cron + webhook delivery.
5. Add a Lovable / React UI (or n8n flow) that consumes `/search` and `/results/latest`.
6. Replace the rule-based parser by an LLM parser (Claude API) when free text is too ambiguous.
