import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { formatThaiDate } from '../lib/format';

export default function Hero({
  models,
  totalProducts,
  updatedAt,
  searchQuery,
  onSearchChange,
  onSelectModel,
  onScrollToShowroom,
}) {
  const formattedDate = formatThaiDate(updatedAt);

  // Use models that have real cover banners for the big hero carousel
  const bannerModels = useMemo(
    () => models.filter((m) => Boolean(m.image) && m.image.includes('cover.')).slice(0, 10),
    [models]
  );

  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (bannerModels.length <= 1) return undefined;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % bannerModels.length);
    }, 4500);
    return () => clearInterval(id);
  }, [bannerModels.length]);

  const activeBanner = bannerModels[slideIdx] || bannerModels[0] || null;

  const goPrev = (e) => {
    e.stopPropagation();
    if (bannerModels.length <= 1) return;
    setSlideIdx((prev) => (prev - 1 + bannerModels.length) % bannerModels.length);
  };

  const goNext = (e) => {
    e.stopPropagation();
    if (bannerModels.length <= 1) return;
    setSlideIdx((prev) => (prev + 1) % bannerModels.length);
  };

  return (
    <section className="relative overflow-hidden border-b border-zinc-800/80 bg-zinc-950 text-white">
      {/* Background gradients & subtle automotive carbon grid */}
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-lime-400/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-zinc-400/12 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-5">
        {/* Big Center Hero Banner Carousel */}
        {activeBanner && (
          <div className="relative mx-auto mb-5 max-w-5xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/60 sm:mb-6 sm:rounded-3xl">
            <button
              type="button"
              onClick={() => onSelectModel && onSelectModel(activeBanner.slug)}
              className="group relative block aspect-[16/9] w-full overflow-hidden text-left sm:aspect-[21/9]"
              aria-label={`ดูของแต่ง ${activeBanner.name}`}
            >
              <img
                key={activeBanner.slug}
                src={activeBanner.image}
                alt={activeBanner.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              {/* Bottom Model Pill */}
              <div className="absolute bottom-3 left-3 flex items-center gap-2 sm:bottom-4 sm:left-4">
                <span className="rounded-full bg-zinc-950/85 px-3 py-1 font-display text-xs font-bold text-white ring-1 ring-lime-400/40 backdrop-blur-sm sm:text-sm">
                  {activeBanner.name}
                </span>
                <span className="rounded-full bg-lime-400 px-2.5 py-1 text-[11px] font-bold text-zinc-950">
                  {activeBanner.productCount} รายการ
                </span>
              </div>
            </button>

            {/* Prev / Next Arrows */}
            {bannerModels.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="แบนเนอร์ก่อนหน้า"
                  className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/75 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-lime-400 hover:text-zinc-950 sm:left-3.5 sm:h-10 sm:w-10"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="แบนเนอร์ถัดไป"
                  className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/75 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-lime-400 hover:text-zinc-950 sm:right-3.5 sm:h-10 sm:w-10"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                {/* Indicator Dots */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 sm:bottom-4 sm:right-4">
                  {bannerModels.map((m, idx) => (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSlideIdx(idx);
                      }}
                      aria-label={`ไปแบนเนอร์ ${m.name}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === slideIdx
                          ? 'w-6 bg-lime-400'
                          : 'w-2 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Bottom Bar: Neon Rainbow Social Buttons (Left) + Search & Stats (Center) */}
        <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="order-2 flex flex-wrap items-center justify-center gap-2.5 lg:order-1 lg:flex-col lg:items-start lg:gap-2">
            <a
              href="https://www.facebook.com/AutoSelectTH"
              target="_blank"
              rel="noopener noreferrer"
              className="neon-rainbow-wrap"
            >
              <span className="neon-rainbow-inner">
                <svg className="h-4 w-4 shrink-0 fill-[#1877F2]" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.02 10.125 11.927v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.093 24 18.099 24 12.073Z" />
                </svg>
                <span>เพจ Facebook AutoSelect TH</span>
              </span>
            </a>
            <a
              href="https://www.youtube.com/@AutoSelectTH"
              target="_blank"
              rel="noopener noreferrer"
              className="neon-rainbow-wrap"
            >
              <span className="neon-rainbow-inner">
                <svg className="h-4 w-4 shrink-0 fill-[#FF0000]" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                </svg>
                <span>ช่อง YouTube @AutoSelectTH</span>
              </span>
            </a>
          </div>

          <div className="order-1 w-full max-w-2xl flex-1 lg:order-2 lg:mx-auto">
            <div className="group relative flex items-center rounded-2xl border border-zinc-700/90 bg-zinc-900/90 p-1.5 shadow-xl shadow-black/40 backdrop-blur transition focus-within:border-lime-400 focus-within:ring-2 focus-within:ring-lime-400/25">
              <Search className="ml-3 h-5 w-5 shrink-0 text-zinc-400 transition group-focus-within:text-lime-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="พิมพ์ชื่อรุ่นรถ หรือสินค้าที่ต้องการ เช่น Civic, BYD, พรม..."
                className="w-full bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-400 focus:outline-none sm:text-base"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="mr-1 rounded-xl p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                  aria-label="ล้างคำค้นหา"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onScrollToShowroom}
                  className="hidden shrink-0 items-center gap-1 rounded-xl bg-lime-400 px-4 py-2 text-sm font-bold text-zinc-950 shadow-lg shadow-lime-400/20 transition hover:bg-lime-300 sm:inline-flex"
                >
                  <span>ดูรุ่นรถ</span>
                  <ArrowDownRight className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/75 px-3 py-1.5 text-xs text-zinc-300">
                <CarFront className="h-3.5 w-3.5 text-lime-400" />
                <span>
                  <strong className="font-semibold text-white">{models.length}</strong> รุ่นรถ
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/75 px-3 py-1.5 text-xs text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 text-zinc-200" />
                <span>
                  <strong className="font-semibold text-white">
                    {totalProducts.toLocaleString('th-TH')}
                  </strong>{' '}
                  รายการสินค้า
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/75 px-3 py-1.5 text-xs text-zinc-300">
                <ShieldCheck className="h-3.5 w-3.5 text-lime-400" />
                <span>
                  {formattedDate ? `อัปเดตล่าสุด ${formattedDate}` : 'ลิงก์ตรงร้านค้าทางการ'}
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:order-3 lg:block lg:w-[228px] lg:shrink-0" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
