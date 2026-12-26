# AutoSelect TH — Project CONSTELLATION Integration Contract

External read/metrics adapter contract for `X:\AFFILIATE-SYSTEM` to integrate with the **AutoSelect TH** Cloudflare Pages deployment without exposing local SQLite databases or modifying legacy projects.

- **Brand:** AutoSelect TH (rebranded from AutoPick TH; repo/URLs preserved)
- **GitHub Repository:** `https://github.com/Broklyn-410/autopick-th` (branch: `main`)
- **Rollback Checkpoint Tag:** `pre-autoselect-rebrand` (`0d06ef0`)
- **Existing GitHub Pages (kept operational):** `https://broklyn-410.github.io/autopick-th/`
- **Cloudflare Pages Base URL:** `https://autoselect-th.pages.dev` *(pending authorization/deployment verification)*

> **Important Boundaries**
> - Do **not** expose local SQLite publicly.
> - Outbound clicks are **NOT** confirmed orders (`isConfirmedOrder: false`).
> - Live automated product writes/publishing require separate explicit approval.
> - All secrets (`CONSTELLATION_API_TOKEN`, `CLICK_WEBHOOK_URL`) live only in Cloudflare Pages Encrypted Secrets, never in git or frontend code.

---

## Endpoints

### 1. Health Check (Public)
- **Method & Path:** `GET /api/health`
- **Auth:** None
- **Purpose:** Verify Cloudflare Pages Functions runtime and enabled bindings.
- **Response (`200 OK`):**
```json
{
  "ok": true,
  "brand": "AutoSelect TH",
  "apiVersion": "1.1",
  "mode": "cloudflare-static-fallback",
  "updatedAt": "2026-12-26T04:30:00.000Z",
  "features": {
    "sheetConfigured": false,
    "webhookConfigured": false,
    "kvConfigured": false,
    "constellationAuthConfigured": false
  }
}
```

### 2. Product Catalog Metadata (Public, Cached)
- **Method & Path:** `GET /api/products`
- **Query Params:** `refresh=1` (optional cache bypass)
- **Auth:** None (public read-only storefront catalog)
- **Caching:** 5-min in-memory + CDN `s-maxage=300, stale-while-revalidate=600`
- **Stable IDs:** Preserves canonical `products[].id` and `models[].slug` from `public/data/products.json` (`16` models, `160` products, `9` categories).
- **Response (`200 OK`):**
```json
{
  "updatedAt": "2026-12-25T15:37:02Z",
  "models": [
    {
      "id": "geely-ex5",
      "slug": "geely-ex5",
      "name": "Geely EX5",
      "brand": "Geely",
      "category": "SUV EV",
      "image": "./images/geely-ex5/cover.jpg",
      "productCount": 17
    }
  ],
  "categories": [{ "id": "floor-mat", "name": "พรมปูพื้น & ถาดท้าย", "icon": "Layers" }],
  "products": [
    {
      "id": "avatr-07-9961b93a",
      "modelSlug": "avatr-07",
      "modelName": "Avatr 07",
      "title": "...",
      "price": 1333,
      "originalPrice": null,
      "discount": null,
      "category": "floor-mat",
      "shop": "Shopee",
      "affiliateUrl": "https://s.shopee.co.th/8Ks5N8I6q7",
      "imageUrl": "./images/avatr-07/item_01.jpg",
      "localImage": "./images/avatr-07/item_01.jpg",
      "source": "local",
      "tags": ["Avatr 07"],
      "featured": true,
      "posted": false
    }
  ],
  "meta": {
    "source": "static-fallback",
    "servedBy": "cloudflare-pages-functions",
    "servedAt": "2026-12-26T04:30:00.000Z"
  }
}
```
- **Limits:** Read-only. Falls back automatically from live Google Sheet CSV to bundled `/data/products.json`.

### 3. Outbound Click Event Ingestion (Public Fire-and-Forget)
- **Method & Path:** `POST /api/click`
- **Auth:** None (non-blocking browser beacon; never blocks navigation to Shopee)
- **Privacy Minimization:** Stores **no IP address, no cookies, no raw User-Agent**.
- **Duplicate Suppression:** Client-side `1500ms` window per `productId`; edge isolate soft dedupe `3000ms` per `eventId` (or `modelSlug:productId:utmSource`).
- **Request Body:**
```json
{
  "eventId": "avatr-07-9961b93a-mjabc-x9k2p",
  "productId": "avatr-07-9961b93a",
  "modelSlug": "avatr-07",
  "shop": "Shopee",
  "timestamp": "2026-12-26T04:30:00.000Z",
  "utmSource": "facebook",
  "utmMedium": "social",
  "utmCampaign": "ev-post-dec"
}
```
- **Response (`200 OK`):**
```json
{
  "ok": true,
  "logged": true,
  "deduplicated": false,
  "webhookScheduled": false,
  "kvScheduled": false,
  "timestamp": "2026-12-26T04:30:00.000Z"
}
```

### 4. Aggregated Click Metrics (Authenticated for CONSTELLATION)
- **Method & Path:** `GET /api/metrics`
- **Auth:** Required — `Authorization: Bearer <CONSTELLATION_API_TOKEN>`
  - Returns `503 Service Unavailable` if `CONSTELLATION_API_TOKEN` secret is not yet configured in Cloudflare.
  - Returns `401 Unauthorized` if header is missing or invalid (timing-safe comparison).
- **Privacy:** Returns aggregated counts only (`totals`, `byModel`, `byProduct`, `byDay`, `byUtmSource`).
- **Response (`200 OK`):**
```json
{
  "ok": true,
  "brand": "AutoSelect TH",
  "storage": "cloudflare-kv",
  "totals": {
    "outboundClicks": 42,
    "isConfirmedOrder": false
  },
  "byModel": { "geely-ex5": 18, "avatr-07": 9 },
  "byProduct": { "avatr-07-9961b93a": 9 },
  "byDay": { "2026-12-26": 12 },
  "byUtmSource": { "facebook": 25 },
  "truncated": {
    "byModel": false,
    "byProduct": false,
    "byDay": false,
    "byUtmSource": false
  },
  "generatedAt": "2026-12-26T04:35:00.000Z"
}
```
- **Free-Tier Limits (Cloudflare KV Free):** 100,000 reads/day, 1,000 writes/day (each tracked click increments up to 5 agg keys → ~200 persisted clicks/day on KV free tier before hitting daily write cap; logs remain available).

---

## Dry-Run Examples

```powershell
# 1. Health check
curl.exe -s https://autoselect-th.pages.dev/api/health

# 2. Fetch catalog metadata
curl.exe -s https://autoselect-th.pages.dev/api/products

# 3. Simulate outbound click (dry-run payload)
curl.exe -s -X POST https://autoselect-th.pages.dev/api/click `
  -H "Content-Type: application/json" `
  -d '{"eventId":"dryrun-001","productId":"avatr-07-9961b93a","modelSlug":"avatr-07","shop":"Shopee","utmSource":"constellation-dryrun"}'

# 4. Authorized metrics pull (requires CONSTELLATION_API_TOKEN)
curl.exe -s https://autoselect-th.pages.dev/api/metrics `
  -H "Authorization: Bearer $env:CONSTELLATION_API_TOKEN"
```

---

## Rollback Instructions

- **Git rollback checkpoint:**
  ```powershell
  git checkout pre-autoselect-rebrand   # Inspect original AutoPick TH commit 0d06ef0
  # Or revert on main without losing history:
  git revert HEAD
  git push origin main
  ```
- **GitHub Pages:** Remains operational independently at `https://broklyn-410.github.io/autopick-th/`.
- **Cloudflare Pages:** Instant rollback to any prior deployment inside Cloudflare Dashboard → Pages → `autoselect-th` → Deployments → *Rollback to this deployment*.
