import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  LayoutGrid,
  RefreshCw,
  SearchX,
  Sparkles,
} from 'lucide-react';
import { loadCatalog } from './lib/data';
import {
  STORE_MODULES,
  modelMatchesModule,
  productMatchesModule,
} from './data/modules';
import Header from './components/Header';
import Hero from './components/Hero';
import CategorySidebar from './components/CategorySidebar';
import CategoryShowcase from './components/CategoryShowcase';
import ModelShowroom from './components/ModelShowroom';
import ActiveModelBar from './components/ActiveModelBar';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import SocialShowcase from './components/SocialShowcase';
import Footer from './components/Footer';

const PAGE_SIZE = 24;

function readModelFromHash() {
  if (typeof window === 'undefined') return '';
  const match = window.location.hash.match(/model=([^&]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

function writeModelToHash(slug) {
  if (typeof window === 'undefined') return;
  if (slug) {
    const next = `#model=${encodeURIComponent(slug)}`;
    if (window.location.hash !== next) {
      window.history.pushState(null, '', next);
    }
  } else if (window.location.hash) {
    window.history.pushState(null, '', window.location.pathname + window.location.search);
  }
}

export default function App() {
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeModuleId, setActiveModuleId] = useState('automotive');
  const [activeModelSlug, setActiveModelSlug] = useState(() => readModelFromHash());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [modalProduct, setModalProduct] = useState(null);

  const showroomRef = useRef(null);
  const productsRef = useRef(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await loadCatalog();
      setCatalog(data);
    } catch (err) {
      setError('ไม่สามารถโหลดรายการสินค้าได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
      console.error('Failed to load catalog:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Sync browser Back/Forward with URL hash
  useEffect(() => {
    const onPopState = () => {
      setActiveModelSlug(readModelFromHash());
      setSelectedCategory('ALL');
      setVisibleCount(PAGE_SIZE);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const models = catalog?.models || [];
  const allProducts = catalog?.products || [];

  const modelBySlug = useMemo(() => {
    const map = new Map();
    for (const m of models) map.set(m.slug, m);
    return map;
  }, [models]);

  const activeModule = useMemo(
    () => STORE_MODULES.find((m) => m.id === activeModuleId) || STORE_MODULES[0],
    [activeModuleId]
  );

  const countsByModule = useMemo(() => {
    const counts = {};
    for (const mod of STORE_MODULES) {
      counts[mod.id] = allProducts.filter((p) =>
        productMatchesModule(p, modelBySlug, mod)
      ).length;
    }
    return counts;
  }, [allProducts, modelBySlug]);

  const visibleModels = useMemo(
    () => models.filter((m) => modelMatchesModule(m, activeModule)),
    [models, activeModule]
  );

  const activeModel = useMemo(
    () => models.find((m) => m.slug === activeModelSlug) || null,
    [models, activeModelSlug]
  );

  // Categories available in current scope (model or full catalog)
  const availableCategories = useMemo(() => {
    const scopeProducts = activeModelSlug
      ? allProducts.filter((p) => p.modelSlug === activeModelSlug)
      : allProducts.filter((p) => productMatchesModule(p, modelBySlug, activeModule));
    const countMap = new Map();
    for (const p of scopeProducts) {
      const label = p.categoryLabel || p.category;
      if (label) {
        countMap.set(label, (countMap.get(label) || 0) + 1);
      }
    }
    return Array.from(countMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [allProducts, activeModelSlug, activeModule, modelBySlug]);

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = allProducts;

    if (activeModelSlug) {
      list = list.filter((p) => p.modelSlug === activeModelSlug);
    } else if (activeModule.id !== 'automotive') {
      list = list.filter((p) => productMatchesModule(p, modelBySlug, activeModule));
    }

    if (selectedCategory !== 'ALL') {
      list = list.filter(
        (p) => (p.categoryLabel || p.category) === selectedCategory
      );
    }

    if (q) {
      list = list.filter((p) => {
        const hay = [
          p.title,
          p.modelName,
          p.modelSlug,
          p.category,
          p.categoryLabel,
          p.shop,
          ...(p.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => {
        const pa = a.price ?? Number.MAX_SAFE_INTEGER;
        const pb = b.price ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => {
        const pa = a.price ?? -1;
        const pb = b.price ?? -1;
        return pb - pa;
      });
    } else {
      // Featured first, then items with images and prices
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        const scoreA = (a.displayImage ? 2 : 0) + (a.price ? 1 : 0);
        const scoreB = (b.displayImage ? 2 : 0) + (b.price ? 1 : 0);
        return scoreB - scoreA;
      });
    }

    return sorted;
  }, [allProducts, activeModelSlug, activeModule, modelBySlug, selectedCategory, searchQuery, sortBy]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const hasActiveFilter = Boolean(activeModelSlug || searchQuery.trim());

  const handleSelectModel = useCallback((slug) => {
    setActiveModelSlug(slug);
    setSelectedCategory('ALL');
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
    writeModelToHash(slug);
    requestAnimationFrame(() => {
      productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const handleSelectModule = useCallback((moduleId) => {
    setActiveModuleId(moduleId);
    setActiveModelSlug('');
    setSelectedCategory('ALL');
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
    writeModelToHash('');
    requestAnimationFrame(() => {
      showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const handleBackToAll = useCallback(() => {
    setActiveModuleId('automotive');
    setActiveModelSlug('');
    setSelectedCategory('ALL');
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
    writeModelToHash('');
    requestAnimationFrame(() => {
      showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const handleResetHome = useCallback(() => {
    setActiveModuleId('automotive');
    setActiveModelSlug('');
    setSelectedCategory('ALL');
    setSearchQuery('');
    setSortBy('featured');
    setVisibleCount(PAGE_SIZE);
    writeModelToHash('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleOpenShowroom = useCallback(() => {
    if (activeModelSlug || searchQuery) {
      setActiveModelSlug('');
      setSelectedCategory('ALL');
      setSearchQuery('');
      writeModelToHash('');
    }
    requestAnimationFrame(() => {
      showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [activeModelSlug, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onResetHome={handleResetHome}
        onOpenShowroom={handleOpenShowroom}
        hasActiveFilter={hasActiveFilter}
      />

      <main className="flex-1">
        {/* Hero Section (compact/hidden when actively inside a model page so users focus on products immediately) */}
        {!activeModelSlug && (
          <Hero
            models={models}
            totalProducts={allProducts.length}
            updatedAt={catalog?.updatedAt}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            onSelectModel={handleSelectModel}
            onSelectModule={handleSelectModule}
            onScrollToShowroom={() =>
              showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          />
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="mb-6 h-7 w-48 animate-pulse rounded-lg bg-slate-200" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="aspect-[16/10] animate-pulse bg-slate-200" />
                  <div className="space-y-2 p-4">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mx-auto max-w-xl px-4 py-16 text-center">
            <div className="rounded-3xl border border-red-100 bg-white p-8 shadow-soft">
              <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />
              <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                เกิดข้อผิดพลาดในการโหลดข้อมูล
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">{error}</p>
              <button
                type="button"
                onClick={fetchData}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <RefreshCw className="h-4 w-4" />
                <span>ลองใหม่อีกครั้ง</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Content with Left Lime-Green Module Sidebar */}
        {!loading && !error && catalog && (
          <div className="mx-auto flex w-full max-w-[1440px] flex-col px-4 py-6 sm:px-6 lg:flex-row lg:items-start lg:gap-6">
            <CategorySidebar
              activeModuleId={activeModuleId}
              onSelectModule={handleSelectModule}
              countsByModule={countsByModule}
            />

            <div className="min-w-0 flex-1">
              {/* All 11 Modules Visual Showcase (so visitors immediately see all categories on arrival) */}
              {!activeModelSlug && !searchQuery.trim() && activeModule.id === 'automotive' && (
                <CategoryShowcase
                  products={allProducts}
                  modelBySlug={modelBySlug}
                  countsByModule={countsByModule}
                  onSelectModule={handleSelectModule}
                />
              )}

              {/* Car Model Showroom Grid (shown when browsing home with no active model/search) */}
              {!activeModelSlug && !searchQuery.trim() && visibleModels.length > 0 && (
                <ModelShowroom
                  models={visibleModels}
                  activeModelSlug={activeModelSlug}
                  onSelectModel={handleSelectModel}
                  sectionRef={showroomRef}
                />
              )}

              {/* Products Section */}
              <section
                ref={productsRef}
                id="products"
                className={`scroll-mt-24 ${
                  activeModelSlug || searchQuery.trim() ? 'py-2 sm:py-4' : 'pb-12 pt-4'
                }`}
              >
                {/* Active Module Banner when non-automotive module selected */}
                {!activeModelSlug && !searchQuery.trim() && activeModule.id !== 'automotive' && (
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime-400/40 bg-zinc-950 px-5 py-4 text-white shadow-soft">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-400/15 text-2xl ring-1 ring-lime-400/40">
                        {activeModule.emoji}
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-bold text-lime-300 sm:text-xl">
                          {activeModule.title}
                        </h2>
                        <p className="text-xs text-zinc-300 sm:text-sm">
                          {activeModule.subtitle} · พบ {filteredProducts.length} รายการ
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectModule('automotive')}
                      className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-lime-400 hover:text-lime-300"
                    >
                      ดูหมวด Automotive ทั้งหมด
                    </button>
                  </div>
                )}

                {/* Active Model / Search Header & Filters */}
                {activeModelSlug || searchQuery.trim() ? (
                  <div className="animate-fade-in">
                    <ActiveModelBar
                      models={models}
                      activeModel={activeModel}
                      searchQuery={searchQuery}
                      categories={availableCategories}
                      selectedCategory={selectedCategory}
                      sortBy={sortBy}
                      resultCount={filteredProducts.length}
                      onBackToAll={handleBackToAll}
                      onSelectModel={handleSelectModel}
                      onSelectCategory={(cat) => {
                        setSelectedCategory(cat);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      onSortChange={setSortBy}
                      onClearSearch={() => setSearchQuery('')}
                    />
                  </div>
                ) : (
                  <div className="mb-6 flex flex-col gap-3 border-t border-slate-200 pt-8 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime-700">
                        <Sparkles className="h-4 w-4" />
                        <span>Step 2 · สินค้าแนะนำทั้งหมด</span>
                      </div>
                      <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        {activeModule.id === 'automotive'
                          ? 'ของแต่งยอดนิยมทุกรุ่น'
                          : `สินค้าหมวด ${activeModule.title}`}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        หรือกดที่ป้ายชื่อรุ่นรถบนการ์ดเพื่อกรองเฉพาะรุ่นนั้นได้ทันที
                      </p>
                    </div>

                    {/* Quick sort on home */}
                    <div className="flex items-center gap-2">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="เรียงลำดับสินค้า"
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:border-lime-500 focus:outline-none sm:text-sm"
                      >
                        <option value="featured">เรียงตาม: แนะนำ</option>
                        <option value="price-asc">ราคาน้อย → มาก</option>
                        <option value="price-desc">ราคามาก → น้อย</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Product Grid */}
                {visibleProducts.length > 0 ? (
                  <>
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
                      {visibleProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onOpenDetail={setModalProduct}
                          onSelectModel={activeModelSlug ? null : handleSelectModel}
                        />
                      ))}
                    </div>

                    {/* Load More Button */}
                    {filteredProducts.length > visibleCount && (
                      <div className="mt-10 flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-lime-500 hover:bg-lime-50 hover:text-zinc-950"
                        >
                          <ChevronDown className="h-4 w-4" />
                          <span>
                            ดูสินค้าเพิ่มเติม (เหลืออีก{' '}
                            {filteredProducts.length - visibleCount} รายการ)
                          </span>
                        </button>
                        <span className="text-xs text-slate-400">
                          แสดง {visibleProducts.length} จาก {filteredProducts.length} รายการ
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="mt-8 rounded-3xl border border-dashed border-lime-400/50 bg-white px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-950 text-3xl ring-1 ring-lime-400/40">
                      {activeModule.id !== 'automotive' && !searchQuery.trim() ? (
                        <span>{activeModule.emoji}</span>
                      ) : (
                        <SearchX className="h-7 w-7 text-slate-400" />
                      )}
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                      {activeModule.id !== 'automotive' && !searchQuery.trim()
                        ? `หมวด ${activeModule.title} กำลังคัดสรรสินค้าเร็วๆ นี้`
                        : 'ไม่พบสินค้าที่ตรงกับเงื่อนไข'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {activeModule.id !== 'automotive' && !searchQuery.trim()
                        ? `${activeModule.subtitle} — เลือกดูของแต่งรุ่นรถทั้งหมดในหมวด Automotive ก่อนได้ครับ`
                        : 'ลองเปลี่ยนคำค้นหา หรือกลับไปเลือกรุ่นรถอื่นดูนะครับ'}
                    </p>
                    <button
                      type="button"
                      onClick={handleBackToAll}
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-lime-300 shadow-sm transition hover:bg-lime-400 hover:text-zinc-950"
                    >
                      <LayoutGrid className="h-4 w-4" />
                      <span>ดูรถทุกรุ่น (Automotive)</span>
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      <SocialShowcase />

      <Footer
        totalModels={models.length}
        totalProducts={allProducts.length}
        updatedAt={catalog?.updatedAt}
        onResetHome={handleResetHome}
      />

      {/* Product Detail Modal */}
      {modalProduct && (
        <ProductModal
          product={modalProduct}
          onClose={() => setModalProduct(null)}
          onSelectModel={handleSelectModel}
        />
      )}
    </div>
  );
}
