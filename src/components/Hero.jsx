import React from 'react';
import {
  ArrowDownRight,
  CarFront,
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
  const popularModels = models.slice(0, 8);
  const formattedDate = formatThaiDate(updatedAt);

  return (
    <section className="relative overflow-hidden bg-zinc-950 text-white">
      {/* Background gradients & subtle automotive carbon grid */}
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-lime-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-zinc-400/15 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-zinc-950 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
        <div className="mx-auto max-w-3xl text-center">
          {/* Eyebrow Badge */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3.5 py-1.5 text-xs font-medium text-lime-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-lime-400" />
            <span>AutoSelect TH · คัดของแต่งรถยนต์ตรงรุ่น หาง่าย กดดูราคาได้ทันที</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            โชว์รูมของแต่งรถ{' '}
            <span className="text-lime-400">
              แยกตามรุ่นชัดเจน
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:mt-4 sm:text-base">
            เลือกรุ่นรถของคุณเพื่อดูอุปกรณ์เสริมที่ใช้งานได้ตรงรุ่นทันที ไม่ต้องไล่หาให้เสียเวลา
            อัปเดตลิงก์ร้านค้าชั้นนำครบจบในที่เดียว
          </p>

          {/* Prominent Hero Search */}
          <div className="mx-auto mt-6 max-w-xl sm:mt-8">
            <div className="group relative flex items-center rounded-2xl border border-zinc-700/90 bg-zinc-900/90 p-1.5 shadow-2xl shadow-black/50 backdrop-blur transition focus-within:border-lime-400 focus-within:ring-2 focus-within:ring-lime-400/25">
              <Search className="ml-3 h-5 w-5 shrink-0 text-zinc-400 transition group-focus-within:text-lime-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="พิมพ์ชื่อรุ่นรถ หรือสินค้าที่ต้องการ เช่น BYD Sealion, พรม, กล้อง..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-zinc-400 focus:outline-none sm:text-base"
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
                  className="hidden shrink-0 items-center gap-1 rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-lime-400/20 transition hover:bg-lime-300 sm:inline-flex"
                >
                  <span>ดูรุ่นรถ</span>
                  <ArrowDownRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Popular Car Model Quick Chips */}
          {popularModels.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-zinc-400">รุ่นยอดนิยม:</span>
              {popularModels.map((model) => (
                <button
                  key={model.slug}
                  type="button"
                  onClick={() => onSelectModel(model.slug)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-lime-400/70 hover:bg-lime-400/10 hover:text-lime-200"
                >
                  <span>{model.name}</span>
                  <span className="rounded-full bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">
                    {model.productCount}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Stats Row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-xs text-zinc-300 sm:text-sm">
              <CarFront className="h-4 w-4 text-lime-400" />
              <span>
                <strong className="font-semibold text-white">{models.length}</strong> รุ่นรถ
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-xs text-zinc-300 sm:text-sm">
              <Sparkles className="h-4 w-4 text-zinc-200" />
              <span>
                <strong className="font-semibold text-white">
                  {totalProducts.toLocaleString('th-TH')}
                </strong>{' '}
                รายการสินค้า
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-xs text-zinc-300 sm:text-sm">
              <ShieldCheck className="h-4 w-4 text-lime-400" />
              <span>
                {formattedDate ? `อัปเดตล่าสุด ${formattedDate}` : 'ลิงก์ตรงร้านค้าทางการ'}
              </span>
            </div>
          </div>

          {/* Mobile Social Buttons (centered under stats on small screens) */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:hidden">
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
        </div>

        {/* Desktop Left-Side Docked Neon Rainbow Social Buttons */}
        <div className="hidden lg:flex lg:flex-col lg:items-start lg:gap-3 lg:absolute lg:bottom-8 lg:left-6 xl:left-8">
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
      </div>
    </section>
  );
}
