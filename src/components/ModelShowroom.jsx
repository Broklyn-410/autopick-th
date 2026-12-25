import React, { useMemo, useState } from 'react';
import { CarFront } from 'lucide-react';
import ModelCard from './ModelCard';

export default function ModelShowroom({
  models,
  activeModelSlug,
  onSelectModel,
  sectionRef,
}) {
  const [selectedBrand, setSelectedBrand] = useState('ALL');

  const brands = useMemo(() => {
    const map = new Map();
    for (const m of models) {
      const b = m.brand || 'อื่นๆ';
      map.set(b, (map.get(b) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [models]);

  const filteredModels = useMemo(() => {
    if (selectedBrand === 'ALL') return models;
    return models.filter((m) => (m.brand || 'อื่นๆ') === selectedBrand);
  }, [models, selectedBrand]);

  return (
    <section
      ref={sectionRef}
      id="models"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <CarFront className="h-4 w-4" />
            <span>Step 1 · เลือกรุ่นรถของคุณ</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            โชว์รูมรถทั้งหมด
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            กดที่การ์ดรุ่นรถเพื่อดูสินค้าตรงรุ่นทันที ไม่มีหลงทาง
          </p>
        </div>

        <div className="text-xs font-medium text-slate-500 sm:text-sm">
          แสดง <strong className="text-slate-900">{filteredModels.length}</strong> จาก{' '}
          {models.length} รุ่น
        </div>
      </div>

      {/* Brand Quick Filter Chips */}
      {brands.length > 2 && (
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedBrand('ALL')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedBrand === 'ALL'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            ทุกยี่ห้อ ({models.length})
          </button>
          {brands.map(([brand, count]) => (
            <button
              key={brand}
              type="button"
              onClick={() => setSelectedBrand(brand)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedBrand === brand
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              {brand} ({count})
            </button>
          ))}
        </div>
      )}

      {/* Showroom Grid */}
      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {filteredModels.map((model) => (
          <ModelCard
            key={model.slug}
            model={model}
            isActive={activeModelSlug === model.slug}
            onSelect={onSelectModel}
          />
        ))}
      </div>
    </section>
  );
}
