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
    <section className="relative overflow-hidden bg-slate-950 text-white">
      {/* Background gradients & subtle automotive grid */}
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
        <div className="mx-auto max-w-3xl text-center">
          {/* Eyebrow Badge */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-orange-400" />
            <span>คัดของแต่งรถยนต์ตรงรุ่น หาง่าย กดดูราคาได้ทันที</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            โชว์รูมของแต่งรถ{' '}
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-orange-300 bg-clip-text text-transparent">
              แยกตามรุ่นชัดเจน
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:mt-4 sm:text-base">
            เลือกรุ่นรถของคุณเพื่อดูอุปกรณ์เสริมที่ใช้งานได้ตรงรุ่นทันที ไม่ต้องไล่หาให้เสียเวลา
            อัปเดตลิงก์ร้านค้าชั้นนำครบจบในที่เดียว
          </p>

          {/* Prominent Hero Search */}
          <div className="mx-auto mt-6 max-w-xl sm:mt-8">
            <div className="group relative flex items-center rounded-2xl border border-slate-700/90 bg-slate-900/90 p-1.5 shadow-2xl shadow-black/40 backdrop-blur transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30">
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400 transition group-focus-within:text-blue-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="พิมพ์ชื่อรุ่นรถ หรือสินค้าที่ต้องการ เช่น BYD Sealion, พรม, กล้อง..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none sm:text-base"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="mr-1 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                  aria-label="ล้างคำค้นหา"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onScrollToShowroom}
                  className="hidden shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 sm:inline-flex"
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
              <span className="text-xs font-medium text-slate-400">รุ่นยอดนิยม:</span>
              {popularModels.map((model) => (
                <button
                  key={model.slug}
                  type="button"
                  onClick={() => onSelectModel(model.slug)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400/70 hover:bg-blue-600/20 hover:text-white"
                >
                  <span>{model.name}</span>
                  <span className="rounded-full bg-slate-700/80 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {model.productCount}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Stats Row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs text-slate-300 sm:text-sm">
              <CarFront className="h-4 w-4 text-blue-400" />
              <span>
                <strong className="font-semibold text-white">{models.length}</strong> รุ่นรถ
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs text-slate-300 sm:text-sm">
              <Sparkles className="h-4 w-4 text-orange-400" />
              <span>
                <strong className="font-semibold text-white">
                  {totalProducts.toLocaleString('th-TH')}
                </strong>{' '}
                รายการสินค้า
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs text-slate-300 sm:text-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>
                {formattedDate ? `อัปเดตล่าสุด ${formattedDate}` : 'ลิงก์ตรงร้านค้าทางการ'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
