/**
 * Privacy-minimized silent outbound click tracker.
 * - Sends canonical productId, modelSlug, shop, timestamp, and optional UTM campaign tags.
 * - Suppresses accidental rapid duplicate clicks within 1.5s.
 * - Never blocks navigation to Shopee or throws on pure static hosting (e.g., GitHub Pages).
 * - Outbound clicks are NOT confirmed orders.
 */
const DEDUPE_WINDOW_MS = 1500;
const lastClickByProduct = new Map();

function readCampaignParams() {
  if (typeof window === 'undefined') return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const out = {};
    const utmSource = params.get('utm_source');
    const utmMedium = params.get('utm_medium');
    const utmCampaign = params.get('utm_campaign');
    if (utmSource) out.utmSource = utmSource.trim().slice(0, 64);
    if (utmMedium) out.utmMedium = utmMedium.trim().slice(0, 64);
    if (utmCampaign) out.utmCampaign = utmCampaign.trim().slice(0, 64);
    return out;
  } catch {
    return {};
  }
}

export function trackAffiliateClick(product) {
  if (!product || !product.id) return;

  const now = Date.now();
  const prev = lastClickByProduct.get(product.id) || 0;
  if (now - prev < DEDUPE_WINDOW_MS) return;
  lastClickByProduct.set(product.id, now);

  const eventId = `${product.id}-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const payload = JSON.stringify({
    eventId,
    productId: product.id,
    modelSlug: product.modelSlug || 'unknown',
    shop: product.shop || '',
    timestamp: new Date(now).toISOString(),
    ...readCampaignParams(),
  });

  try {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      const sent = navigator.sendBeacon('/api/click', blob);
      if (sent) return;
    }
  } catch {
    // Graceful no-op
  }

  try {
    fetch('/api/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Graceful no-op
  }
}
