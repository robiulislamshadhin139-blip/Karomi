import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  RotateCcw,
  Sparkles,
  Package,
} from 'lucide-react';
import { BrandInfo, PageId, Product, PromoBannerConfig } from '../data/catalog';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

interface PromoPageProps {
  promoBanner: PromoBannerConfig;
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

export const PromoPage: React.FC<PromoPageProps> = ({
  promoBanner,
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
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Filter products with discount >= 15% (or all products if desired, but default to discounted)
  const discountProducts = useMemo(() => {
    let list = products.filter((p) => p.discountPercent >= 15 || p.originalPrice > p.price);
    if (list.length === 0) list = products; // Fallback if none flagged
    return list;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = discountProducts.filter((p) => {
      const matchBrand = selectedBrandFilter === 'all' || p.brand === selectedBrandFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brandLabel.toLowerCase().includes(q);
      return matchBrand && matchSearch;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [discountProducts, selectedBrandFilter, searchQuery, sortBy]);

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
          <span className="font-bold text-[#0A2259]">
            {promoBanner.headline || 'Special Discount Offers'}
          </span>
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

      {/* Dedicated Promo Page Hero Banner */}
      <section
        aria-label="Promotional Campaign Banner"
        className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#071D52] via-[#0D46B8] to-[#1E3A8A] text-white border border-[#C9D9F0] shadow-[0_12px_30px_-10px_rgba(10,34,89,0.22)] p-5 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-12 items-center gap-4 sm:gap-6 relative z-10">
          <div className="col-span-8 sm:col-span-8">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FACC15]/20 border border-[#FACC15]/40 text-[#FACC15] text-[10.5px] sm:text-xs font-extrabold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{promoBanner.kicker || 'Special Offer'}</span>
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl leading-tight mt-2 text-[#FACC15]">
              {promoBanner.headline || 'Up to 50% OFF'}
            </h1>
            <p className="text-xs sm:text-lg font-semibold text-white/95 mt-1">
              {promoBanner.subtitle || 'Exclusive Discounted Collection Across All Karomi Brands'}
            </p>

            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2 sm:gap-4 text-[10.5px] sm:text-xs font-semibold text-white/90">
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                <span>100% Authentic Quality</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <Truck className="w-3.5 h-3.5 shrink-0 text-sky-300" />
                <span>Free Delivery &gt; ৳{freeShippingThreshold}</span>
              </span>
            </div>
          </div>

          <div className="col-span-4 flex justify-end">
            <div className="w-full max-w-[120px] sm:max-w-[180px] lg:max-w-[220px] object-contain">
              <img
                src={promoBanner.image || '/assets/karomi/promo-cart-gifts.png'}
                alt="Promo Campaign"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain drop-shadow-lg"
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
            onClick={() => setSelectedBrandFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedBrandFilter === 'all'
                ? 'bg-[#0A2259] text-white'
                : 'bg-[#F4F7FC] text-[#0A2259] hover:bg-[#EBF2FF]'
            }`}
          >
            All Discount Items ({discountProducts.length})
          </button>
          {brands.filter((b) => b.visible !== false).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedBrandFilter(b.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedBrandFilter === b.id
                  ? 'bg-[#0052CC] text-white'
                  : 'bg-[#F4F7FC] text-[#0A2259] hover:bg-[#EBF2FF]'
              }`}
            >
              {b.navLabel}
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
          <label htmlFor="promo-sort" className="text-xs font-semibold text-slate-500">
            Sort:
          </label>
          <select
            id="promo-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="text-xs font-semibold text-[#0A2259] bg-[#F4F7FC] border border-[#D0DFF4] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#0052CC] cursor-pointer"
          >
            <option value="featured">Featured / Top Discounts</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Promo Products Grid (6-column xl desktop matching home page) */}
      <div className="mt-4 sm:mt-5">
        {filteredProducts.length === 0 ? (
          discountProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#D0DFF4] p-8 text-center">
              <p className="font-display font-bold text-base sm:text-lg text-[#0A2259]">
                No promotional products added yet
              </p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Discounted products added from the Admin Panel will appear here.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#D0DFF4] p-8 text-center">
              <p className="font-display font-bold text-base sm:text-lg text-[#0A2259]">
                No discount products matched your current filter
              </p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Try clearing your search or switching to all brands.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  setSelectedBrandFilter('all');
                }}
                className="mt-4 px-5 py-2 rounded-lg bg-[#0052CC] text-white text-xs sm:text-sm font-semibold hover:bg-[#0044BB] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )
        ) : (
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 lg:gap-3.5">
            {filteredProducts.map((product) => {
              const isWished = wishlistIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="bg-white rounded-xl border border-[#DCE6F2] hover:border-[#B4C9E8] transition-colors p-2 sm:p-2.5 flex flex-col"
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
                      <span className="absolute top-0.5 right-0.5 z-10 px-1.5 py-0.5 rounded bg-[#0052CC] text-white text-[9px] sm:text-[10px] font-bold tabular-nums">
                        -{product.discountPercent}%
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="w-full h-full flex items-center justify-center p-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0052CC]"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Package className="w-8 h-8 text-slate-300" />
                      )}
                    </button>
                  </div>

                  <div className="mt-auto flex flex-col">
                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="text-left font-semibold text-[11px] sm:text-[13px] text-[#0A2259] hover:text-[#0052CC] transition-colors truncate cursor-pointer"
                      title={product.name}
                    >
                      {product.name}
                    </button>

                    <div className="mt-0.5 flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                      <span className="font-medium text-slate-700 tabular-nums">
                        {product.rating.toFixed(1)}
                      </span>
                      <span className="hidden sm:inline tabular-nums text-slate-400">
                        ({product.reviewsLabel})
                      </span>
                    </div>

                    <div className="mt-1.5 sm:mt-2 flex items-center justify-between gap-1">
                      <div className="flex items-baseline gap-1 min-w-0">
                        <span className="font-bold text-xs sm:text-sm text-[#F97316] tabular-nums">
                          ৳{product.price}
                        </span>
                        <span className="text-[9.5px] sm:text-[11px] text-slate-400 line-through tabular-nums">
                          ৳{product.originalPrice}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        aria-label={`Add ${product.name} to cart`}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#F0F5FF] hover:bg-[#0052CC] text-[#0052CC] hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
