import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { OccasionTag, PriceBand, Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface CollectionExplorerProps {
  products: Product[];
  allProducts: Product[];
  loading: boolean;
  error: string | null;
  activeCategory: string;
  activeSubCategory: string;
  activeCollection: string;
  activeOccasion: OccasionTag | 'all';
  activePriceBand: PriceBand;
  saleOnly: boolean;
  searchQuery: string;
  sortBy: string;
  counts: Record<string, number>;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onChangeCategory: (category: string) => void;
  onChangeCollection: (collection: string) => void;
  onChangeOccasion: (occasion: OccasionTag | 'all') => void;
  onChangePriceBand: (band: PriceBand) => void;
  onToggleSaleOnly: () => void;
  onChangeSearch: (q: string) => void;
  onChangeSort: (sort: string) => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size?: string) => void;
}

const CATEGORY_TABS = [
  { id: 'all', label: 'All Dresses' },
  { id: 'anarkali-dresses', label: 'Anarkali Dresses' },
  { id: 'midi-maxi', label: 'Midi & Maxi' },
  { id: 'kalamkari-suits', label: 'Kalamkari Suits' },
  { id: 'kurta-sets', label: 'Kurta Sets' },
  { id: 'lehenga-dresses', label: 'Festive Lehengas' },
  { id: 'dress-materials', label: 'Dress Materials' },
];

const SPOTLIGHT_CATEGORIES = [
  {
    id: 'anarkali-dresses',
    title: 'Anarkali & Gowns',
    subtitle: 'Flowing Chanderi & hand-block flared silhouettes',
    image: '/src/assets/images/product_anarkali_dress_ivory_1796715715588.jpg',
  },
  {
    id: 'midi-maxi',
    title: 'Midi & Maxi Dresses',
    subtitle: 'Tailored Pedana Kalamkari & airy slub cottons',
    image: '/src/assets/images/product_kalamkari_midi_dress_1796715714315.jpg',
  },
  {
    id: 'kurta-sets',
    title: 'Kurta & Palazzo Sets',
    subtitle: 'Hand-printed 2-piece & 3-piece breathable sets',
    image: '/src/assets/images/product_kurti_cotton_maroon_1796715407242.jpg',
  },
  {
    id: 'lehenga-dresses',
    title: 'Festive Lehengas',
    subtitle: 'Embroidered raw silk shararas & lehenga dresses',
    image: '/src/assets/images/product_festive_sharara_dress_1796715715276.jpg',
  },
];

const PRICE_BANDS: Array<{ id: PriceBand; label: string }> = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-499', label: 'Under ₹499' },
  { id: 'under-999', label: 'Under ₹999' },
  { id: 'under-1999', label: 'Under ₹1,999' },
  { id: '2000-plus', label: '₹2,000+' },
];

export const CollectionExplorer: React.FC<CollectionExplorerProps> = ({
  products,
  allProducts,
  loading,
  error,
  activeCategory,
  activeSubCategory,
  activeCollection,
  activeOccasion,
  activePriceBand,
  saleOnly,
  searchQuery,
  sortBy,
  counts,
  wishlistIds,
  onToggleWishlist,
  onChangeCategory,
  onChangeCollection,
  onChangeOccasion,
  onChangePriceBand,
  onToggleSaleOnly,
  onChangeSearch,
  onChangeSort,
  onResetFilters,
  onRetry,
  onSelectProduct,
  onAddToCart,
}) => {
  const newArrivals = allProducts.filter((p) => p.collections.includes('new-arrivals')).slice(0, 4);

  const hasActiveFilters =
    activeCategory !== 'all' ||
    Boolean(activeSubCategory) ||
    activeCollection !== 'all' ||
    activeOccasion !== 'all' ||
    activePriceBand !== 'all' ||
    saleOnly ||
    searchQuery.trim().length > 0;

  return (
    <>
      {/* 1. Explore the Dress Collection — 4-Column Spotlight */}
      <section
        id="explore-collections"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16 scroll-mt-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#88663D] font-medium">
              Curated Silhouettes
            </p>
            <h2 className="mt-1 font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-medium">
              Explore the dress collection
            </h2>
          </div>
          <p className="text-sm text-[#6B6257] max-w-md">
            Thoughtfully tailored Indian dresses and Pedana Kalamkari suit sets crafted for ease,
            breathability, and quiet elegance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {SPOTLIGHT_CATEGORIES.map((cat, idx) => (
            <motion.button
              key={cat.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              type="button"
              onClick={() => {
                onChangeCategory(cat.id);
                document.getElementById('collection-explorer')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group text-left bg-[#FFFFFF] border border-[#E2DACA] rounded-sm overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(13,13,13,0.08)] cursor-pointer"
            >
              <div className="aspect-[3/4] w-full bg-[#EDE6D6] overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                />
              </div>
              <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif-display text-xl font-medium text-[#0D0D0D] group-hover:text-[#88663D] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#6B6257] leading-relaxed">{cat.subtitle}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#88663D] shrink-0 transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* 2. New Arrivals Curated Row */}
      {newArrivals.length > 0 && (
        <section
          id="new-arrivals"
          className="max-w-7xl mx-auto px-5 sm:px-8 pb-14 sm:pb-16 scroll-mt-16"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-medium">
                New Arrivals
              </h2>
              <p className="mt-1 text-sm text-[#6B6257]">
                Freshly tailored Anarkalis, Kalamkari midi dresses, and cotton kurta sets.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onChangeCollection('new-arrivals');
                document.getElementById('collection-explorer')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#88663D] hover:text-[#0D0D0D] cursor-pointer whitespace-nowrap"
            >
              <span>View all new arrivals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {newArrivals.map((product) => (
              <ProductCard
                key={`new-${product.id}`}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Full Interactive Dress Catalog & Filter Bar */}
      <section
        id="collection-explorer"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16 scroll-mt-16"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2DACA]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#88663D] font-medium">
              Shop by Style & Price
            </p>
            <h2 className="mt-1 font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-medium">
              {saleOnly
                ? 'Seasonal Dress Sale'
                : activeCollection === 'new-arrivals'
                ? 'New Arrivals Dress Catalog'
                : activeCollection === 'best-sellers'
                ? 'Best Selling Dresses'
                : activeCollection === 'trending'
                ? 'Trending Now'
                : 'Complete Dress Catalog'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EDE6D6] rounded-sm w-fit">
              {[
                { id: 'all', label: 'All Edit' },
                { id: 'new-arrivals', label: 'New Arrivals' },
                { id: 'best-sellers', label: 'Best Sellers' },
                { id: 'trending', label: 'Trending' },
              ].map((tab) => {
                const isActive = activeCollection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeCollection(tab.id)}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive ? 'text-[#0D0D0D]' : 'text-[#6B6257] hover:text-[#0D0D0D]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="catalog-collection-tab"
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 bg-[#FFFFFF] rounded-sm shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Tabs + Search + Sort + Price Strip */}
        <div className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORY_TABS.map((cat) => {
                const count = counts[cat.id];
                const isActive = activeCategory === cat.id && !saleOnly;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onChangeCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#0D0D0D] text-[#F5F2EA] border-[#0D0D0D]'
                        : 'bg-[#FFFFFF] text-[#6B6257] border-[#E2DACA] hover:border-[#88663D] hover:text-[#0D0D0D]'
                    }`}
                  >
                    {cat.label}
                    {typeof count === 'number' && (
                      <span className="ml-1.5 opacity-70 tabular-nums">({count})</span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onToggleSaleOnly}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  saleOnly
                    ? 'bg-[#BE2817] text-[#FFFFFF] border-[#BE2817]'
                    : 'bg-[#FFFFFF] text-[#BE2817] border-[#BE2817]/35 hover:bg-[#BE2817]/5'
                }`}
              >
                On Sale
              </button>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-[#6B6257] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onChangeSearch(e.target.value)}
                  placeholder="Search Anarkali, kurta, midi..."
                  aria-label="Search dresses"
                  className="w-full pl-9 pr-3 py-2 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-xs text-[#0D0D0D] placeholder:text-[#6B6257] focus:outline-none focus:border-[#88663D]"
                />
              </div>

              <div className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm px-3 py-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#6B6257]" />
                <select
                  value={sortBy}
                  onChange={(e) => onChangeSort(e.target.value)}
                  aria-label="Sort dresses"
                  className="text-xs text-[#0D0D0D] bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#6B6257] mr-1">Shop by price:</span>
              {PRICE_BANDS.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => onChangePriceBand(band.id)}
                  className={`px-3 py-1 text-xs rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activePriceBand === band.id
                      ? 'bg-[#88663D] text-[#FFFFFF]'
                      : 'bg-[#EDE6D6]/80 text-[#0D0D0D] hover:bg-[#DDD3BE]'
                  }`}
                >
                  {band.label}
                </button>
              ))}
              {activeSubCategory && (
                <span className="px-3 py-1 text-xs bg-[#0D0D0D] text-[#CBA361] rounded-sm">
                  {activeSubCategory}
                </span>
              )}
              {activeOccasion !== 'all' && (
                <button
                  type="button"
                  onClick={() => onChangeOccasion('all')}
                  className="px-3 py-1 text-xs bg-[#0D0D0D] text-[#CBA361] rounded-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  Occasion: {activeOccasion} ×
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#88663D] hover:text-[#0D0D0D] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-[#FFFFFF] border border-[#E2DACA] rounded-sm overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-[#EDE6D6]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/2 bg-[#EDE6D6] rounded" />
                  <div className="h-4 w-5/6 bg-[#EDE6D6] rounded" />
                  <div className="h-4 w-1/3 bg-[#EDE6D6] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 p-8 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-center max-w-lg mx-auto">
            <p className="text-sm text-[#BE2817] font-medium">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 px-5 py-2.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="mt-10 p-10 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-center max-w-lg mx-auto">
            <h3 className="font-serif-display text-xl text-[#0D0D0D]">No matching dresses found</h3>
            <p className="mt-2 text-sm text-[#6B6257]">
              Adjust your category, price band, or search keyword to view the full dress catalog.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 px-5 py-2.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer"
            >
              Show All Dresses
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeCategory}-${activeCollection}-${activePriceBand}-${activeOccasion}-${sortBy}-${saleOnly}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
            >
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </section>
    </>
  );
};
