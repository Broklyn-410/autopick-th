import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  PackageOpen,
  Tag,
  X,
} from 'lucide-react';
import { formatDiscount, formatPrice, getShopStyle } from '../lib/format';
import { trackAffiliateClick } from '../lib/tracking';

export default function ProductModal({ product, onClose, onSelectModel }) {
  const [imgSrc, setImgSrc] = useState(product?.displayImage || '');
  const [imgFailed, setImgFailed] = useState(!product?.displayImage);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setImgSrc(product?.displayImage || '');
    setImgFailed(!product?.displayImage);
    setCopied(false);
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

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

  const handleCopy = async () => {
    const linkToCopy = product.affiliateUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(linkToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="relative grid w-full max-w-3xl animate-modal-in overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-md backdrop-blur transition hover:bg-slate-900 hover:text-white"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image Column */}
        <div className="relative aspect-square bg-slate-100 md:aspect-auto md:min-h-[380px]">
          {!imgFailed && imgSrc ? (
            <img
              src={imgSrc}
              alt={product.title}
              onError={handleImageError}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
              <PackageOpen className="h-14 w-14 stroke-[1.5]" />
              <span className="mt-2 text-sm font-medium text-slate-500">
                ไม่มีรูปภาพตัวอย่าง
              </span>
            </div>
          )}

          {discountLabel && (
            <span className="absolute left-3.5 top-3.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-3 py-1 text-xs font-bold text-white shadow-md">
              {discountLabel}
            </span>
          )}
        </div>

        {/* Details Column */}
        <div className="flex flex-col p-5 sm:p-6">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <button
              type="button"
              onClick={() => {
                onSelectModel(product.modelSlug);
                onClose();
              }}
              className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white transition hover:bg-blue-600"
            >
              {product.modelName}
            </button>
            {product.categoryLabel && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {product.categoryLabel}
              </span>
            )}
            {product.shop && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${shopStyle.bg}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${shopStyle.dot}`} />
                {shopStyle.label}
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            id="modal-product-title"
            className="mt-4 font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl"
          >
            {product.title}
          </h3>

          {/* Price Box */}
          <div className="mt-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
            <div className="text-[11px] font-medium text-orange-700/80">
              ราคาประมาณการ (ตรวจสอบราคาล่าสุดได้ที่ร้านค้า)
            </div>
            {formattedPrice ? (
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-extrabold text-orange-600 sm:text-3xl">
                  ฿{formattedPrice}
                </span>
                {formattedOriginal && product.originalPrice > product.price && (
                  <span className="text-sm text-slate-400 line-through">
                    ฿{formattedOriginal}
                  </span>
                )}
              </div>
            ) : (
              <div className="mt-1 text-sm font-semibold text-slate-700">
                คลิกปุ่มด้านล่างเพื่อตรวจสอบราคาและโปรโมชั่นล่าสุด
              </div>
            )}
          </div>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-slate-400" />
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="mt-auto space-y-2.5 pt-6">
            {product.affiliateUrl && (
              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAffiliateClick(product)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-600 hover:to-amber-600 active:scale-[0.99]"
              >
                <span>ไปหน้าร้านค้า / สั่งซื้อเลย</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:text-sm"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">คัดลอกลิงก์แล้ว!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>คัดลอกลิงก์สินค้า</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
