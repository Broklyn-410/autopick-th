import React from 'react';
import { ChevronRight, Layers } from 'lucide-react';
import { STORE_MODULES } from '../data/modules';

export default function CategorySidebar({
  activeModuleId,
  onSelectModule,
  countsByModule,
}) {
  return (
    <>
      {/* Desktop Sticky Sidebar with Lime-Green Gradient Border */}
      <aside
        aria-label="หมวดหมู่สินค้า AutoSelect TH"
        className="hidden w-72 shrink-0 lg:block"
      >
        <div className="sticky top-[76px] lime-gradient-frame">
          <div className="rounded-[22px] bg-zinc-950 p-3.5 text-white">
            {/* Header */}
            <div className="mb-3 flex items-center gap-2 border-b border-zinc-800/90 px-2 pb-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400 ring-1 ring-lime-400/30">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-bold leading-tight text-white">
                  หมวดหมู่สินค้า
                </div>
                <div className="text-[11px] text-zinc-400">AutoSelect TH Modules</div>
              </div>
            </div>

            {/* Module Items */}
            <nav className="flex flex-col gap-1">
              {STORE_MODULES.map((mod) => {
                const isActive = activeModuleId === mod.id;
                const count = countsByModule?.[mod.id] ?? 0;

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-lime-400/20 via-lime-400/10 to-transparent text-white ring-1 ring-lime-400/50 shadow-sm shadow-lime-400/10'
                        : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base transition ${
                        isActive
                          ? 'bg-lime-400/20 ring-1 ring-lime-400/40'
                          : 'bg-zinc-900 group-hover:bg-zinc-800'
                      }`}
                    >
                      {mod.emoji}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate font-display text-xs font-bold leading-tight ${
                          isActive ? 'text-lime-300' : 'text-zinc-100'
                        }`}
                      >
                        {mod.title}
                      </div>
                      <div className="truncate text-[10px] text-zinc-400">
                        {mod.subtitle}
                      </div>
                    </div>

                    {count > 0 ? (
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-lime-400 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-300 group-hover:bg-zinc-700'
                        }`}
                      >
                        {count}
                      </span>
                    ) : (
                      <ChevronRight
                        className={`h-3.5 w-3.5 shrink-0 transition ${
                          isActive
                            ? 'translate-x-0.5 text-lime-400'
                            : 'text-zinc-600 group-hover:text-zinc-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Horizontal Scrollable Module Bar */}
      <div className="mb-4 lg:hidden">
        <div className="lime-gradient-frame-mobile">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto rounded-2xl bg-zinc-950 p-2">
            {STORE_MODULES.map((mod) => {
              const isActive = activeModuleId === mod.id;
              const count = countsByModule?.[mod.id] ?? 0;

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectModule(mod.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-lime-400 text-zinc-950 shadow-sm'
                      : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <span>{mod.emoji}</span>
                  <span>{mod.title}</span>
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive ? 'bg-zinc-950/20 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
