import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_SHEET_ID = '1s-GiGsnQmNeZxXgJoMptqOS1X3C7K62bjL_d5A1nGCU';
const DEFAULT_SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/export?format=csv`;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const FETCH_TIMEOUT_MS = 4500;

let memoryCache = {
  data: null,
  source: null,
  expiresAt: 0,
};

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0E00-\u0E7F]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'other';
}

function parsePrice(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const cleaned = String(value).replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseBool(value) {
  const s = String(value || '').trim().toLowerCase();
  return s === 'true' || s === '1' || s === 'yes' || s === 'y' || s === 'ใช่' || s === 'โพสต์แล้ว';
}

function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => String(cell).trim() !== ''));
}

function pick(obj, keys) {
  for (const key of keys) {
    if (obj[key] !== undefined && String(obj[key]).trim() !== '') {
      return String(obj[key]).trim();
    }
  }
  return '';
}

function normalizeSheetRows(rows) {
  if (!rows || rows.length < 2) return null;

  const headers = rows[0].map((h) => String(h || '').trim().toLowerCase());
  const hasKnownHeader = headers.some((h) =>
    [
      'title',
      'product',
      'name',
      'ชื่อสินค้า',
      'สินค้า',
      'affiliateurl',
      'affiliate_url',
      'link',
      'url',
      'ลิงก์',
      'model',
      'modelname',
      'modelslug',
      'รุ่นรถ',
      'รุ่น',
    ].some((k) => h.includes(k))
  );

  if (!hasKnownHeader) return null;

  const products = [];
  const modelMap = new Map();
  const categoryMap = new Map();

  for (let i = 1; i < rows.length; i += 1) {
    const r = rows[i];
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = r[idx] !== undefined ? String(r[idx]).trim() : '';
    });

    const title = pick(obj, ['title', 'productname', 'product_name', 'product', 'ชื่อสินค้า', 'สินค้า', 'name']);
    const affiliateUrl = pick(obj, [
      'affiliateurl',
      'affiliate_url',
      'affiliatelink',
      'affiliate_link',
      'link',
      'url',
      'ลิงก์',
      'ลิงก์สินค้า',
    ]);
    const modelName = pick(obj, ['modelname', 'model_name', 'model', 'car', 'carmodel', 'รุ่นรถ', 'รุ่น']) || 'อื่นๆ';

    if (!title && !affiliateUrl) continue;

    const modelSlug = pick(obj, ['modelslug', 'model_slug']) || slugify(modelName);
    const category = pick(obj, ['category', 'หมวดหมู่', 'หมวด', 'type']) || 'อุปกรณ์เสริม';
    const shop = pick(obj, ['shop', 'platform', 'store', 'ร้าน', 'ร้านค้า', 'ช่องทาง']) || 'Shopee';
    const price = parsePrice(pick(obj, ['price', 'saleprice', 'sale_price', 'ราคา']));
    const originalPrice = parsePrice(pick(obj, ['originalprice', 'original_price', 'ราคาปกติ', 'ราคาเต็ม']));
    const discount = pick(obj, ['discount', 'ส่วนลด']) || '';
    const imageUrl = pick(obj, ['imageurl', 'image_url', 'image', 'img', 'รูป', 'ลิงก์รูป']);
    const localImage = pick(obj, ['localimage', 'local_image']) || '';
    const brand = pick(obj, ['brand', 'ยี่ห้อ']) || modelName.split(/\s+/)[0] || modelName;
    const rawTags = pick(obj, ['tags', 'แท็ก', 'keywords']);
    const tags = rawTags ? rawTags.split(/[,|]/).map((t) => t.trim()).filter(Boolean) : [modelName, category];

    const id = pick(obj, ['id', 'productid', 'product_id']) || `${modelSlug}-${i}`;

    products.push({
      id,
      modelSlug,
      modelName,
      title: title || `${modelName} - ${category}`,
      price,
      originalPrice,
      discount: discount || null,
      category,
      shop,
      affiliateUrl,
      imageUrl: imageUrl || null,
      localImage: localImage || null,
      source: 'google-sheet-live',
      tags,
      featured: parseBool(pick(obj, ['featured', 'แนะนำ'])),
      posted: parseBool(pick(obj, ['posted', 'สถานะ', 'โพสต์แล้ว'])),
    });

    if (!modelMap.has(modelSlug)) {
      modelMap.set(modelSlug, {
        id: modelSlug,
        slug: modelSlug,
        name: modelName,
        brand,
        category: 'EV / Hybrid',
        image: localImage || imageUrl || null,
        productCount: 0,
      });
    }
    modelMap.get(modelSlug).productCount += 1;

    const catId = slugify(category);
    if (!categoryMap.has(catId)) {
      categoryMap.set(catId, {
        id: catId,
        name: category,
        icon: 'Package',
      });
    }
  }

  if (products.length === 0) return null;

  return {
    updatedAt: new Date().toISOString(),
    models: Array.from(modelMap.values()),
    categories: Array.from(categoryMap.values()),
    products,
  };
}

async function fetchLiveSheet(csvUrl) {
  if (!csvUrl) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(csvUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.1',
      },
    });

    if (!res.ok) return null;

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html')) return null;

    const text = await res.text();
    const trimmed = text.trimStart();
    if (!trimmed || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
      return null;
    }

    const rows = parseCsv(text);
    return normalizeSheetRows(rows);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function readBundledFallback(req) {
  const candidates = [
    path.resolve(process.cwd(), 'public', 'data', 'products.json'),
    path.resolve(process.cwd(), 'dist', 'data', 'products.json'),
  ];

  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      return JSON.parse(raw);
    } catch {
      // Try next candidate
    }
  }

  // Final fallback: fetch from same deployment host
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host;
  if (host) {
    const proto = req.headers?.['x-forwarded-proto'] || 'https';
    try {
      const res = await fetch(`${proto}://${host}/data/products.json`);
      if (res.ok) return await res.json();
    } catch {
      // Ignore
    }
  }

  return null;
}

export default async function handler(req, res) {
  setCors(res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const bypassCache = req.query?.refresh === '1';
  const now = Date.now();

  if (!bypassCache && memoryCache.data && memoryCache.expiresAt > now) {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    res.setHeader('X-Data-Source', memoryCache.source || 'cache');
    res.setHeader('X-Cache', 'HIT');
    res.status(200).json(memoryCache.data);
    return;
  }

  const configuredCsvUrl = process.env.SHEET_CSV_URL || null;
  let payload = null;
  let source = 'static-fallback';

  if (configuredCsvUrl) {
    payload = await fetchLiveSheet(configuredCsvUrl);
    if (payload) source = 'google-sheet-live';
  } else if (process.env.ENABLE_DEFAULT_SHEET_CSV !== 'false') {
    payload = await fetchLiveSheet(DEFAULT_SHEET_CSV_URL);
    if (payload) source = 'google-sheet-live';
  }

  if (!payload) {
    payload = await readBundledFallback(req);
    source = 'static-fallback';
  }

  if (!payload) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({
      updatedAt: new Date().toISOString(),
      models: [],
      categories: [],
      products: [],
      source: 'empty',
      error: 'Unable to load product catalog from live sheet or static fallback.',
    });
    return;
  }

  const enriched = {
    ...payload,
    meta: {
      ...(payload.meta || {}),
      source,
      servedBy: 'vercel-serverless',
      servedAt: new Date().toISOString(),
    },
  };

  memoryCache = {
    data: enriched,
    source,
    expiresAt: now + CACHE_TTL_MS,
  };

  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  res.setHeader('X-Data-Source', source);
  res.setHeader('X-Cache', 'MISS');
  res.status(200).json(enriched);
}
