import React, { useEffect, useState } from 'react';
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

const HERO_SLIDES = [
  { id: 'brand', moduleId: null, src: './brand/hero-banner.jpg', alt: 'AutoSelect TH' },
  { id: 'automotive', moduleId: 'automotive', src: './brand/banners/01_automotive.jpg', alt: 'Automotive — เลือกสินค้าตามยี่ห้อและรุ่นรถ' },
  { id: 'ev-gadgets', moduleId: 'ev-gadgets', src: './brand/banners/02_ev_gadgets.jpg', alt: 'EV Gadgets — อุปกรณ์รถไฟฟ้า' },
  { id: 'camping', moduleId: 'camping', src: './brand/banners/03_camping_outdoor.jpg', alt: 'Camping & Outdoor — อุปกรณ์แคมปิ้ง' },
  { id: 'car-care', moduleId: 'car-care', src: './brand/banners/04_car_care_detailing.jpg', alt: 'Car Care & Detailing — ดูแลและทำความสะอาดรถ' },
  { id: 'smart-car', moduleId: 'smart-car', src: './brand/banners/05_smart_car.jpg', alt: 'Smart Car — เทคโนโลยีและแกดเจ็ต' },
  { id: 'road-trip', moduleId: 'road-trip', src: './brand/banners/06_road_trip_emergency.jpg', alt: 'Road Trip & Emergency — เดินทางและอุปกรณ์ฉุกเฉิน' },
  { id: 'pickup-4x4', moduleId: 'pickup-4x4', src: './brand/banners/07_pickup_4x4.jpg', alt: 'Pickup & 4x4 — อุปกรณ์กระบะและออฟโรด' },
  { id: 'diy-garage', moduleId: 'diy-garage', src: './brand/banners/08_diy_garage.jpg', alt: 'DIY & Garage — เครื่องมือช่าง' },
  { id: 'pet-travel', moduleId: 'pet-travel', src: './brand/banners/09_pet_travel.jpg', alt: 'Pet Travel — เดินทางกับสัตว์เลี้ยง' },
  { id: 'family-kids', moduleId: 'family-kids', src: './brand/banners/10_family_kids.jpg', alt: 'Family & Kids — แม่และเด็ก คาร์ซีท' },
  { id: 'car-lifestyle', moduleId: 'car-lifestyle', src: './brand/banners/11_car_lifestyle.jpg', alt: 'Car Lifestyle — ของใช้และจัดระเบียบรถ' },
];

export default function Hero({
  models,
  totalProducts,
  updatedAt,
  searchQuery,
  onSearchChange,
  onSelectModule,
  onScrollToShowroom,
}) {
  const formattedDate = formatThaiDate(updatedAt);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [paused]);

  const activeSlide = HERO_SLIDES[slideIdx];

  const handlePrev = (e) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleBannerClick = () => {
    if (activeSlide.moduleId && onSelectModule) {
      onSelectModule(activeSlide.moduleId);
    } else if (onScrollToShowroom) {
      onScrollToShowroom();
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-zinc-800/80 bg-black text-white">
      {/* Auto-Sliding Hero Banner Carousel */}
      <div
        className="relative mx-auto w-full max-w-7xl overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={handleBannerClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleBannerClick();
          }}
          aria-label={activeSlide.alt}
          className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-black sm:aspect-[21/9] lg:max-h-[430px]"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.id}
              src={slide.src}
              alt={slide.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out ${
                idx === slideIdx
                  ? 'opacity-100 scale-100'
                  : 'pointer-events-none opacity-0 scale-[1.03]'
              }`}
            />
          ))}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/60 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black/60 to-transparent" />

          {/* Prev / Next Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="แบนเนอร์ก่อนหน้า"
            className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/70 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-lime-400 hover:text-zinc-950 sm:left-4 sm:h-10 sm:w-10"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="แบนเนอร์ถัดไป"
            className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/70 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-lime-400 hover:text-zinc-950 sm:right-4 sm:h-10 sm:w-10"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Indicator Dots */}
          <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1.5 px-4">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIdx(idx);
                }}
                aria-label={`ไปแบนเนอร์ ${slide.alt}`}
                className={`h-1.5 rounded-full transition-all sm:h-2 ${
                  idx === slideIdx
                    ? 'w-7 bg-lime-400 shadow-[0_0_8px_rgba(190,242,0,0.8)]'
                    : 'w-1.5 bg-white/40 hover:bg-white/75 sm:w-2'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Neon Rainbow Social Buttons (Left) + Search & Stats (Center) */}
      <div className="relative border-t border-zinc-900 bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-5">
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
      </div>
    </section>
  );
}
