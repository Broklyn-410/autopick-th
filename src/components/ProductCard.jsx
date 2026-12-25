import React, { useState } from 'react';
import { ExternalLink, PackageOpen } from 'lucide-react';
import { formatDiscount, formatPrice, getShopStyle } from '../lib/format';
import { trackAffiliateClick } from '../lib/tracking';

export default function ProductCard({ product, onOpenDetail, onSelectModel }) {
  const [imgSrc, setImgSrc] = useState(product.displayImage || '');
  const [imgFailed, setImgFailed] = useState(!product.displayImage);

  const formattedPrice = formatPrice(product.price);
  const formattedOriginal = formatPrice(product.originalPrice);
  const discountLabel = formatDiscount(
    product.discount,
    product.price,
    product.originalPrice
  );
  const shopStyle = getShopStyle(product.shop);

  const handleImageError = () => {
    if (imgSrc === product.localImage && product.imageUrl && product.imageUrl !== product.localImage) {
      setImgSrc(product.imageUrl);
      return;
    }
    setImgFailed(true);
  };

  const handleAffiliateClick = () => {
    trackAffiliateClick(product);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-card">
      {/* Product Image */}
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        className="relative aspect-square w-full overflow-hidden bg-slate-100 text-left focus:outline-none"
        aria-label={`ดูรายละเอียด ${product.title}`}
      >
        {!imgFailed && imgSrc ? (
          <img
            src={imgSrc}
            alt={product.title}
            loading="lazy"
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/80 p-4 text-center text-slate-400">
            <PackageOpen className="h-10 w-10 stroke-[1.5]" />
            <span className="mt-2 line-clamp-2 text-[11px] font-medium text-slate-500">
              {product.modelName}
            </span>
          </div>
        )}

        {/* Top Badges */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          {discountLabel ? (
            <span className="rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {discountLabel}
            </span>
          ) : (
            <span />
          )}

          {product.shop && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-sm backdrop-blur-sm ${shopStyle.bg}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${shopStyle.dot}`} />
              {shopStyle.label}
            </span>
          )}
        </div>
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {/* Model & Category Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          {onSelectModel ? (
            <button
              type="button"
              onClick={() => onSelectModel(product.modelSlug)}
              className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white transition hover:bg-blue-600"
            >
              {product.modelName}
            </button>
          ) : (
            <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white">
              {product.modelName}
            </span>
          )}

          {product.categoryLabel && (
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
              {product.categoryLabel}
            </span>
          )}
        </div>

        {/* Title */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="mt-2 line-clamp-2 flex-1 text-left text-xs font-medium leading-snug text-slate-800 transition group-hover:text-blue-700 sm:text-sm"
        >
          {product.title}
        </button>

        {/* Price Row */}
        <div className="mt-3 flex items-baseline gap-2">
          {formattedPrice ? (
            <>
              <span className="font-display text-base font-bold text-orange-600 sm:text-lg">
                ฿{formattedPrice}
              </span>
              {formattedOriginal && product.originalPrice > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  ฿{formattedOriginal}
                </span>
              )}
            </>
          ) : (
            <span className="text-xs font-medium text-slate-500">
              กดดูราคาล่าสุดที่ร้านค้า
            </span>
          )}
        </div>

        {/* Affiliate CTA */}
        {product.affiliateUrl ? (
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleAffiliateClick}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition hover:from-orange-600 hover:to-amber-600 hover:shadow-md active:scale-[0.98] sm:text-sm"
          >
            <span>ดูราคา / สั่งซื้อ</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 sm:text-sm"
          >
            <span>ดูรายละเอียด</span>
          </button>
        )}
      </div>
    </article>
  );
}
