import { parsePriceNumber } from './format';

/**
 * Resolve asset paths cleanly for both root hosting (Vercel/Cloudflare)
 * and subpath hosting (GitHub Pages with base: './').
 */
export function resolveAssetUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const normalized = trimmed.replace(/\\/g, '/');
  if (normalized.startsWith('./')) return normalized;
  if (normalized.startsWith('/')) return `.${normalized}`;
  return `./${normalized}`;
}

export function normalizeCatalog(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const rawModels = Array.isArray(safe.models) ? safe.models : [];
  const rawCategories = Array.isArray(safe.categories) ? safe.categories : [];
  const rawProducts = Array.isArray(safe.products) ? safe.products : [];

  // Build category id -> Thai display name map first
  const categoryMap = new Map();
  const categoryNameById = new Map();
  for (const c of rawCategories) {
    if (c && (c.id || c.name)) {
      const id = String(c.id || c.name).trim();
      const name = String(c.name || c.id).trim();
      categoryMap.set(id, {
        id,
        name,
        icon: String(c.icon || ''),
      });
      categoryNameById.set(id, name);
      categoryNameById.set(name, name);
    }
  }

  const products = rawProducts
    .filter((p) => p && typeof p === 'object')
    .map((p, idx) => {
      const priceNum = parsePriceNumber(p.price);
      const originalPriceNum = parsePriceNumber(p.originalPrice);
      const localImg = resolveAssetUrl(p.localImage);
      const remoteImg = resolveAssetUrl(p.imageUrl);
      const modelSlug = String(p.modelSlug || p.model || 'other').trim();
      const modelName = String(p.modelName || modelSlug).trim();
      const rawCat = String(p.category || 'accessories').trim();
      const categoryLabel = categoryNameById.get(rawCat) || rawCat;
      return {
        id: String(p.id || `prod-${idx + 1}`),
        modelSlug,
        modelName,
        title: String(p.title || 'สินค้าแนะนำ').trim(),
        price: priceNum,
        originalPrice: originalPriceNum,
        discount: p.discount ? String(p.discount).trim() : '',
        category: rawCat,
        categoryLabel,
        shop: String(p.shop || '').trim(),
        affiliateUrl: String(p.affiliateUrl || '').trim(),
        imageUrl: remoteImg,
        localImage: localImg,
        displayImage: localImg || remoteImg || '',
        source: String(p.source || '').trim(),
        tags: Array.isArray(p.tags)
          ? p.tags.map((t) => String(t).trim()).filter(Boolean)
          : [],
        module: String(p.module || 'automotive').trim(),
        featured: Boolean(p.featured),
        posted: Boolean(p.posted),
      };
    });

  // Compute live product counts per model in case API omits them
  const countsBySlug = new Map();
  for (const prod of products) {
    countsBySlug.set(prod.modelSlug, (countsBySlug.get(prod.modelSlug) || 0) + 1);
  }

  const models = rawModels
    .filter((m) => m && typeof m === 'object' && m.slug)
    .map((m) => ({
      id: String(m.id || m.slug),
      slug: String(m.slug).trim(),
      name: String(m.name || m.slug).trim(),
      brand: String(m.brand || '').trim(),
      category: String(m.category || '').trim(),
      image: resolveAssetUrl(m.image),
      module: String(m.module || 'automotive').trim(),
      productCount:
        typeof m.productCount === 'number' && m.productCount >= 0
          ? m.productCount
          : countsBySlug.get(String(m.slug).trim()) || 0,
    }))
    .sort((a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name));

  // Derive categories if missing
  if (categoryMap.size === 0) {
    for (const prod of products) {
      if (prod.categoryLabel && !categoryMap.has(prod.category)) {
        categoryMap.set(prod.category, {
          id: prod.category,
          name: prod.categoryLabel,
          icon: '',
        });
      }
    }
  }

  return {
    updatedAt: safe.updatedAt || null,
    models,
    categories: Array.from(categoryMap.values()),
    products,
  };
}

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('json')) {
      // Static hosts may return index.html for unknown /api routes
      const text = await res.text();
      return JSON.parse(text);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Loads live catalog from /api/products first, automatically falling back
 * to bundled ./data/products.json for pure static hosting reliability.
 */
export async function loadCatalog() {
  try {
    const liveData = await fetchJsonWithTimeout('/api/products', 4000);
    if (liveData && Array.isArray(liveData.products) && liveData.products.length > 0) {
      return {
        ...normalizeCatalog(liveData),
        dataSource: liveData.source || 'live-api',
      };
    }
  } catch {
    // Fall back silently to static bundled JSON
  }

  const staticData = await fetchJsonWithTimeout('./data/products.json', 8000);
  return {
    ...normalizeCatalog(staticData),
    dataSource: 'static',
  };
}
