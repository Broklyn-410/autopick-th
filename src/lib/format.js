export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(String(value).replace(/[^\d.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return null;
  return new Intl.NumberFormat('th-TH', {
    maximumFractionDigits: 0,
  }).format(num);
}

export function parsePriceNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(String(value).replace(/[^\d.]/g, ''));
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function formatDiscount(discount, price, originalPrice) {
  if (discount && String(discount).trim()) {
    const clean = String(discount).trim();
    return clean.startsWith('-') || clean.includes('%') ? clean : `-${clean}%`;
  }
  const p = parsePriceNumber(price);
  const op = parsePriceNumber(originalPrice);
  if (p && op && op > p) {
    const pct = Math.round(((op - p) / op) * 100);
    if (pct >= 1 && pct <= 95) return `-${pct}%`;
  }
  return null;
}

export function formatThaiDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return d.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function getShopStyle(shop) {
  const s = (shop || '').toLowerCase();
  if (s.includes('shopee')) {
    return {
      label: 'Shopee',
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
      dot: 'bg-orange-500',
    };
  }
  if (s.includes('lazada')) {
    return {
      label: 'Lazada',
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dot: 'bg-indigo-600',
    };
  }
  if (s.includes('tiktok')) {
    return {
      label: 'TikTok Shop',
      bg: 'bg-slate-900 text-white border-slate-800',
      dot: 'bg-pink-400',
    };
  }
  return {
    label: shop || 'ร้านค้าแนะนำ',
    bg: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
  };
}
