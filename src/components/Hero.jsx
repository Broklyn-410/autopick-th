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
  onScrollToShowroom,
}) {
  const formattedDate = formatThaiDate(updatedAt);

  return (
    <section className="relative overflow-hidden bg-zinc-950 text-white border-b border-zinc-800/80">
      {/* Background gradients & subtle automotive carbon grid */}
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-lime-400/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-zinc-400/12 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        {/* Desktop Left-Side Docked Neon Rainbow Social Buttons + Center Search & Stats */}
        <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          {/* Neon Rainbow Social Buttons (Left on Desktop, Bottom Row on Mobile) */}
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

          {/* Search Bar + Stats Row (Directly stacked, compact & clean) */}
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

            {/* Compact Stats Row right below Search */}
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

          {/* Right spacer on desktop so search stays optically centered */}
          <div className="hidden lg:order-3 lg:block lg:w-[228px] lg:shrink-0" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
