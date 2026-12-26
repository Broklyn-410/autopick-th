import React from 'react';
import { LayoutGrid, Search, X } from 'lucide-react';

export default function Header({
  searchQuery,
  onSearchChange,
  onResetHome,
  onOpenShowroom,
  hasActiveFilter,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/90 bg-zinc-950/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={onResetHome}
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          aria-label="กลับหน้าแรก AutoSelect TH"
        >
          <img
            src="./brand/logo_as.png"
            alt="AutoSelect TH"
            width={40}
            height={40}
            className="h-9 w-9 shrink-0 rounded-full object-contain ring-1 ring-lime-400/50 transition-transform duration-200 group-hover:scale-105 group-hover:ring-lime-300 sm:h-10 sm:w-10"
          />
          <div className="leading-tight">
            <div className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              Auto<span className="text-zinc-200">Select</span>{' '}
              <span className="text-xs font-extrabold text-lime-400">TH</span>
            </div>
            <div className="hidden text-[11px] font-normal text-zinc-400 sm:block">
              โชว์รูมของแต่งรถยนต์แยกตามรุ่น
            </div>
          </div>
        </button>

        {/* Desktop Search */}
        <div className="relative hidden flex-1 max-w-md md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหารุ่นรถ ชื่อสินค้า หรือหมวดหมู่..."
            className="w-full rounded-full border border-zinc-700/90 bg-zinc-900/90 py-2 pl-10 pr-9 text-sm text-white placeholder-zinc-400 transition focus:border-lime-400 focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-lime-400/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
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
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
              hasActiveFilter
                ? 'bg-lime-400 text-zinc-950 shadow-md shadow-lime-400/20 hover:bg-lime-300'
                : 'border border-zinc-700 bg-zinc-900/90 text-zinc-100 hover:border-lime-400/70 hover:text-lime-300'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>เลือกรุ่นรถ</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-zinc-800/80 px-4 py-2 md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหารุ่นรถ เช่น BYD, Deepal, พรม..."
            className="w-full rounded-full border border-zinc-700/90 bg-zinc-900/90 py-2 pl-10 pr-9 text-sm text-white placeholder-zinc-400 focus:border-lime-400 focus:outline-none focus:ring-2 focus:ring-lime-400/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:text-white"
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
