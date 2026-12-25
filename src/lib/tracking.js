/**
 * Lightweight silent click tracker.
 * Calls POST /api/click without blocking navigation or throwing errors
 * when the site is hosted on pure static hosting (e.g., GitHub Pages).
 */
export function trackAffiliateClick(product) {
  if (!product) return;

  const payload = JSON.stringify({
    productId: product.id,
    modelSlug: product.modelSlug,
    shop: product.shop || '',
    timestamp: new Date().toISOString(),
  });

  try {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      const sent = navigator.sendBeacon('./api/click', blob);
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
