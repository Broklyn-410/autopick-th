import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  CarFront,
  ChevronRight,
  Home,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';

export default function ActiveModelBar({
  models,
  activeModel,
  searchQuery,
  categories,
  selectedCategory,
  sortBy,
  resultCount,
  onBackToAll,
  onSelectModel,
  onSelectCategory,
  onSortChange,
  onClearSearch,
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="space-y-4">
      {/* Breadcrumb + Back button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 sm:text-sm">
          <button
            type="button"
            onClick={onBackToAll}
            className="inline-flex items-center gap-1 font-medium text-slate-600 transition hover:text-blue-600"
          >
            <Home className="h-3.5 w-3.5" />
            <span>หน้าแรก</span>
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <button
            type="button"
            onClick={onBackToAll}
            className="font-medium text-slate-600 transition hover:text-blue-600"
          >
            รถทุกรุ่น
          </button>
          {activeModel && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-semibold text-slate-900">{activeModel.name}</span>
            </>
          )}
          {!activeModel && searchQuery && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-semibold text-slate-900">
                ผลการค้นหา “{searchQuery}”
              </span>
            </>
          )}
        </nav>

        <button
          type="button"
          onClick={onBackToAll}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>ดูรถทุกรุ่น</span>
        </button>
      </div>

      {/* Active Model Hero Banner */}
      {activeModel ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950 text-white shadow-card">
          <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-800 sm:h-24 sm:w-36">
                {activeModel.image && !imgError ? (
                  <img
                    src={activeModel.image}
                    alt={activeModel.name}
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-800">
                    <CarFront className="h-8 w-8 text-blue-400" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeModel.brand && (
                    <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-blue-300 ring-1 ring-blue-400/30">
                      {activeModel.brand}
                    </span>
                  )}
                  <span className="rounded-full bg-orange-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300">
                    {resultCount} รายการ
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-xl font-bold text-white sm:text-2xl">
                  ของแต่งและอุปกรณ์ {activeModel.name}
                </h2>
                <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                  คัดสินค้าตรงรุ่นสำหรับ {activeModel.name} กดดูรายละเอียดหรือสั่งซื้อได้ทันที
                </p>
              </div>
            </div>

            {/* Quick Model Switcher Dropdown */}
            <div className="sm:w-64">
              <label
                htmlFor="model-switcher"
                className="mb-1 block text-[11px] font-medium text-slate-400"
              >
                สลับไปดูรุ่นอื่นทันที
              </label>
              <select
                id="model-switcher"
                value={activeModel.slug}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__ALL__') {
                    onBackToAll();
                  } else {
                    onSelectModel(val);
                  }
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/90 px-3 py-2.5 text-sm font-medium text-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="__ALL__">← แสดงรถทุกรุ่น</option>
                {models.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name} ({m.productCount})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Horizontal Quick Switcher Chips */}
          <div className="border-t border-white/10 bg-black/20 px-4 py-2.5 sm:px-6">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
              <span className="shrink-0 text-[11px] font-medium text-slate-400">
                รุ่นอื่นๆ:
              </span>
              {models.map((m) => {
                const isCurrent = m.slug === activeModel.slug;
                return (
                  <button
                    key={m.slug}
                    type="button"
                    onClick={() => onSelectModel(m.slug)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                      isCurrent
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        searchQuery && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Search className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-bold text-slate-900 sm:text-base">
                  ผลการค้นหา “{searchQuery}”
                </div>
                <div className="text-xs text-slate-600">
                  พบ <strong className="text-blue-700">{resultCount}</strong> รายการจากทุกหมวดหมู่
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              <span>ล้างคำค้นหา</span>
            </button>
          </div>
        )
      )}

      {/* Filter & Sort Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-4">
        {/* Category Pills */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <SlidersHorizontal className="hidden h-4 w-4 shrink-0 text-slate-400 sm:block" />
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => onSelectCategory('ALL')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              ทั้งหมด
            </button>
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => onSelectCategory(cat.name)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.name
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Sort Selector */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-100 pt-2.5 sm:border-t-0 sm:pt-0">
          <span className="text-xs text-slate-500 sm:hidden">
            {resultCount} รายการ
          </span>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="เรียงลำดับสินค้า"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="featured">แนะนำ</option>
              <option value="price-asc">ราคาน้อย → มาก</option>
              <option value="price-desc">ราคามาก → น้อย</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
