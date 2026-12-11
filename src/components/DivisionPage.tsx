import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { BrandInfo, BrandId, PageId, Product } from '../data/catalog';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

interface DivisionPageProps {
  divisionId: BrandId;
  brands: BrandInfo[];
  freeShippingThreshold: number;
  products: Product[];
  wishlistIds: string[];
  searchQuery: string;
  onClearSearch: () => void;
  onNavigatePage: (page: PageId) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const DivisionPage: React.FC<DivisionPageProps> = ({
  divisionId,
  brands,
  freeShippingThreshold,
  products,
  wishlistIds,
  searchQuery,
  onClearSearch,
  onNavigatePage,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
}) => {
  const brand = brands.find((b) => b.id === divisionId) || brands[0];

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    setSelectedCategory('all');
    setSortBy('featured');
  }, [divisionId]);

  const divisionProducts = useMemo(
    () => products.filter((p) => p.brand === divisionId),
    [products, divisionId]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(divisionProducts.map((p) => p.category)));
    return unique;
  }, [divisionProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = divisionProducts.filter((p) => {
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [divisionProducts, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-4 pt-3 sm:pt-5 pb-8 sm:pb-12">
      {/* Top Breadcrumb + Back to Home */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="font-semibold text-[#0052CC] hover:underline cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-[#0A2259]">{brand.navLabel}</span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigatePage('home')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D0DFF4] hover:border-[#89ADE6] text-xs font-semibold text-[#0A2259] hover:text-[#0052CC] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Dedicated Division Hero Banner */}
      <section
        aria-label={brand.navLabel}
        className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${brand.heroGradient} text-white border border-[#C9D9F0] shadow-[0_12px_30px_-10px_rgba(10,34,89,0.22)] p-4 sm:p-7 lg:p-8`}
      >
        <div className="grid grid-cols-12 items-center gap-4 sm:gap-6 relative z-10">
          <div className="col-span-8 sm:col-span-8 lg:col-span-8">
            <span className="inline-block px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] sm:text-xs font-bold tracking-wide uppercase">
              {brand.name}
            </span>
            <h1 className="font-display font-extrabold text-xl sm:text-3xl lg:text-4xl leading-tight mt-2">
              {brand.navLabel}
            </h1>
            <p className="text-xs sm:text-base font-semibold text-white/95 mt-1">
              {brand.tagline}
            </p>
            <p className="hidden sm:block text-xs sm:text-sm text-white/80 mt-2 max-w-2xl leading-relaxed">
              {brand.description}
            </p>

            <div className="mt-3 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-4 text-[10.5px] sm:text-xs font-semibold text-white/90">
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>100% Authentic</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg">
                <Truck className="w-3.5 h-3.5 shrink-0" />
                <span>Free Delivery &gt; ৳{freeShippingThreshold}</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg">
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>7-Day Easy Return</span>
              </span>
            </div>
          </div>

          <div className="col-span-4 flex justify-end">
            <div className="w-full max-w-[130px] sm:max-w-[190px] lg:max-w-[210px] aspect-[520/588] rounded-2xl overflow-hidden border border-white/30 bg-white shadow-lg">
              <img
                src={brand.image}
                alt={brand.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.02]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sort Toolbar */}
      <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-xl border border-[#D0DFF4] p-3">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#0A2259] text-white'
                : 'bg-[#F4F7FC] text-[#0A2259] hover:bg-[#EBF2FF]'
            }`}
          >
            All ({divisionProducts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0052CC] text-white'
                  : 'bg-[#F4F7FC] text-[#0A2259] hover:bg-[#EBF2FF]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#0A2259] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear Search</span>
            </button>
          )}
          <label htmlFor="division-sort" className="text-xs font-semibold text-slate-500">
            Sort:
          </label>
          <select
            id="division-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="text-xs font-semibold text-[#0A2259] bg-[#F4F7FC] border border-[#D0DFF4] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#0052CC] cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Division Product Grid */}
      <div className="mt-4 sm:mt-5">
        {filteredProducts.length === 0 ? (
          divisionProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#D0DFF4] p-8 text-center">
              <p className="font-display font-bold text-base sm:text-lg text-[#0A2259]">
                No products in {brand.navLabel} yet
              </p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Products assigned to {brand.navLabel} from the Admin Panel will appear here.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#D0DFF4] p-8 text-center">
              <p className="font-display font-bold text-base sm:text-lg text-[#0A2259]">
                No products matched{searchQuery.trim() ? ` "${searchQuery}"` : ''} in {brand.navLabel}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Try clearing your search or selecting All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  setSelectedCategory('all');
                }}
                className="mt-4 px-5 py-2 rounded-lg bg-[#0052CC] text-white text-xs sm:text-sm font-semibold hover:bg-[#0044BB] transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          )
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWished={wishlistIds.includes(product.id)}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
