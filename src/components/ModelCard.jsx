import React, { useState } from 'react';
import { ArrowRight, CarFront } from 'lucide-react';

export default function ModelCard({ model, isActive, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(model.image) && !imgError;

  return (
    <button
      type="button"
      onClick={() => onSelect(model.slug)}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-lime-400/50 ${
        isActive
          ? 'border-lime-500 shadow-glow ring-1 ring-lime-500/40'
          : 'border-slate-200/90 shadow-soft hover:-translate-y-1 hover:border-zinc-400 hover:shadow-card'
      }`}
    >
      {/* Cover Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950">
        {showImage ? (
          <img
            src={model.image}
            alt={model.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 p-4 text-center">
            <CarFront className="h-10 w-10 text-lime-400/80 transition-transform duration-300 group-hover:scale-110" />
            <span className="mt-2 font-display text-sm font-semibold text-white/90">
              {model.name}
            </span>
          </div>
        )}

        {/* Top gradient for badges */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/50 to-transparent" />

        {/* Brand pill */}
        {model.brand && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
            {model.brand}
          </span>
        )}

        {/* Product count badge */}
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-sm backdrop-blur-sm">
          {model.productCount} รายการ
        </span>
      </div>

      {/* Info Footer */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 transition-colors group-hover:text-zinc-700 sm:text-base">
            {model.name}
          </h3>
          {model.category && (
            <p className="mt-0.5 text-xs text-slate-500">{model.category}</p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs font-bold text-zinc-900 transition-colors group-hover:text-lime-700">
          <span>ดูของแต่งรุ่นนี้</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </div>
      </div>
    </button>
  );
}
