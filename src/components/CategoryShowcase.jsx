import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { STORE_MODULES, productMatchesModule } from '../data/modules';

const BANNER_BY_MODULE = {
  automotive: './brand/banners/01_automotive.jpg',
  'ev-gadgets': './brand/banners/02_ev_gadgets.jpg',
  camping: './brand/banners/03_camping_outdoor.jpg',
  'car-care': './brand/banners/04_car_care_detailing.jpg',
  'smart-car': './brand/banners/05_smart_car.jpg',
  'road-trip': './brand/banners/06_road_trip_emergency.jpg',
  'pickup-4x4': './brand/banners/07_pickup_4x4.jpg',
  'diy-garage': './brand/banners/08_diy_garage.jpg',
  'pet-travel': './brand/banners/09_pet_travel.jpg',
  'family-kids': './brand/banners/10_family_kids.jpg',
  'car-lifestyle': './brand/banners/11_car_lifestyle.jpg',
};

export default function CategoryShowcase({
  products = [],
  modelBySlug,
  countsByModule,
  onSelectModule,
}) {
  // Build pool of images (banner + real product images) per module
  const imagePools = useMemo(() => {
    const pools = {};
    for (const mod of STORE_MODULES) {
      const seen = new Set();
      const imgs = [];
      const banner = BANNER_BY_MODULE[mod.id];
      if (banner) {
        imgs.push(banner);
        seen.add(banner);
      }
      for (const p of products) {
        if (!productMatchesModule(p, modelBySlug, mod)) continue;
        const img = p.localImage || p.displayImage;
        if (img && !seen.has(img)) {
          seen.add(img);
          imgs.push(img);
        }
        if (imgs.length >= 8) break;
      }
      pools[mod.id] = imgs;
    }
    return pools;
  }, [products, modelBySlug]);

  // Independent random tick so cards cycle smoothly at staggered intervals
  const [indices, setIndices] = useState(() => {
    const init = {};
    for (const mod of STORE_MODULES) init[mod.id] = 0;
    return init;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setIndices((prev) => {
        const next = { ...prev };
        // Randomly pick 2-3 modules each tick to swap to a random image in their pool
        const picks = 3;
        for (let k = 0; k < picks; k += 1) {
          const mod = STORE_MODULES[Math.floor(Math.random() * STORE_MODULES.length)];
          const pool = imagePools[mod.id] || [];
          if (pool.length <= 1) continue;
          let r = Math.floor(Math.random() * pool.length);
          if (r === prev[mod.id]) r = (r + 1) % pool.length;
          next[mod.id] = r;
        }
        return next;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [imagePools]);

  return (
    <section className="mb-10">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-700">
            <LayoutGrid className="h-4 w-4" />
            <span>Explore Categories</span>
          </div>
          <h2 className="mt-0.5 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            สินค้าทุกหมวดหมู่ ({STORE_MODULES.length} หมวด)
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-500">
          กดเลือกดูสินค้าแต่ละหมวดได้ทันที
        </span>
      </div>

      {/* Compact Visual Card Grid (Randomly Cycles Real Product Photos per Module) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {STORE_MODULES.map((mod) => {
          const count = countsByModule?.[mod.id] ?? 0;
          const pool = imagePools[mod.id] || [];
          const activeImg = pool[indices[mod.id] % Math.max(pool.length, 1)] || BANNER_BY_MODULE[mod.id];

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule(mod.id)}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-zinc-950 text-left shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-lime-400 hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-lime-400/50"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
                {activeImg && (
                  <img
                    key={activeImg}
                    src={activeImg}
                    alt={mod.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent" />

                {/* Count Pill */}
                <span className="absolute right-2 top-2 rounded-full bg-zinc-950/85 px-2 py-0.5 text-[10px] font-bold text-lime-300 ring-1 ring-lime-400/40 backdrop-blur-sm">
                  {count} ชิ้น
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">{mod.emoji}</span>
                  <span className="truncate font-display text-xs font-bold text-white group-hover:text-lime-300">
                    {mod.title}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-400">
                  <span className="truncate">{mod.subtitle}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-lime-400 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
