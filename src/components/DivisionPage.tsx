import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Heart,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { BrandInfo, BrandId, PageId, Product } from '../data/catalog';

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
  const otherBrands = brands.filter((b) => b.id !== divisionId && b.visible !== false);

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
    <div className="max-w-[1280px] mx-auto px-3 sm:px-4 pt-3 sm:pt-5 pb-8 sm:pb-12">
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
          <div className="bg-white rounded-2xl border border-[#D0DFF4] p-8 text-center">
            <p className="font-display font-bold text-base sm:text-lg text-[#0A2259]">
              No products matched "{searchQuery}" in {brand.navLabel}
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
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {filteredProducts.map((product) => {
              const isWished = wishlistIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="bg-white rounded-xl border border-[#DCE6F2] hover:border-[#B4C9E8] transition-colors p-2.5 sm:p-3 flex flex-col"
                >
                  <div className="relative w-full aspect-[4/3] bg-white rounded-lg overflow-hidden mb-2">
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={
                        isWished
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      className={`absolute top-0.5 left-0.5 z-10 p-1 rounded-full transition-colors cursor-pointer ${
                        isWished
                          ? 'text-rose-500'
                          : 'text-slate-300 hover:text-rose-500'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-rose-500' : ''}`} />
                    </button>

                    {product.discountPercent > 0 && (
                      <span className="absolute top-0.5 right-0.5 z-10 px-1.5 py-0.5 rounded bg-[#0052CC] text-white text-[10px] font-bold tabular-nums">
                        -{product.discountPercent}%
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="w-full h-full flex items-center justify-center p-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0052CC]"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-contain"
                      />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-col">
                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="text-left font-semibold text-xs sm:text-sm text-[#0A2259] hover:text-[#0052CC] transition-colors truncate cursor-pointer"
                      title={product.name}
                    >
                      {product.name}
                    </button>

                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                      <span className="font-medium text-slate-700 tabular-nums">
                        {product.rating.toFixed(1)}
                      </span>
                      <span className="tabular-nums text-slate-400">({product.reviewsLabel})</span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="font-bold text-sm sm:text-base text-[#F97316] tabular-nums">
                          ৳{product.price}
                        </span>
                        <span className="text-[11px] text-slate-400 line-through tabular-nums">
                          ৳{product.originalPrice}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        aria-label={`Add ${product.name} to cart`}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F0F5FF] hover:bg-[#0052CC] text-[#0052CC] hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Explore Other Separate Division Pages */}
      <section aria-label="Explore Other Karomi Pages" className="mt-8 sm:mt-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-extrabold text-[#0A2259] text-base sm:text-lg">
            Explore Other Divisions
          </h2>
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="text-xs font-bold text-[#0052CC] hover:text-[#FF6B00] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>All on Home</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {otherBrands.map((other) => (
            <button
              key={other.id}
              type="button"
              onClick={() => onNavigatePage(other.id)}
              className="group bg-white rounded-xl border border-[#D0DFF4] hover:border-[#89ADE6] p-2.5 sm:p-3 flex items-center gap-3 text-left shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <div className="w-12 h-14 rounded-lg overflow-hidden border border-[#E2ECFA] shrink-0">
                <img
                  src={other.image}
                  alt={other.navLabel}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.03]"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-xs sm:text-sm text-[#0A2259] group-hover:text-[#0052CC] truncate">
                  {other.navLabel}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{other.categoryLabel}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0052CC] shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
