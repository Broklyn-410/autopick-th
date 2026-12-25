import React from 'react';
import { CarFront, LayoutGrid, Search, X } from 'lucide-react';

export default function Header({
  searchQuery,
  onSearchChange,
  onResetHome,
  onOpenShowroom,
  hasActiveFilter,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={onResetHome}
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          aria-label="กลับหน้าแรก AutoPick TH"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25 transition-transform duration-200 group-hover:scale-105">
            <CarFront className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              Auto<span className="text-blue-400">Pick</span>{' '}
              <span className="text-xs font-semibold text-orange-400">TH</span>
            </div>
            <div className="hidden text-[11px] font-normal text-slate-400 sm:block">
              โชว์รูมของแต่งรถยนต์แยกตามรุ่น
            </div>
          </div>
        </button>

        {/* Desktop Search */}
        <div className="relative hidden flex-1 max-w-md md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหารุ่นรถ ชื่อสินค้า หรือหมวดหมู่..."
            className="w-full rounded-full border border-slate-700/80 bg-slate-900/90 py-2 pl-10 pr-9 text-sm text-white placeholder-slate-400 transition focus:border-blue-500 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              aria-label="ล้างคำค้นหา"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Quick Navigation Button */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenShowroom}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
              hasActiveFilter
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 hover:bg-blue-500'
                : 'border border-slate-700 bg-slate-800/80 text-slate-100 hover:border-blue-500/70 hover:bg-slate-800'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>เลือกรุ่นรถ</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-slate-800/70 px-4 py-2 md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหารุ่นรถ เช่น BYD, Deepal, พรม..."
            className="w-full rounded-full border border-slate-700/80 bg-slate-900/90 py-2 pl-10 pr-9 text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-white"
              aria-label="ล้างคำค้นหา"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
