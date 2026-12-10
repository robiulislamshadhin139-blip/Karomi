import React from 'react';
import { ArrowRight, Heart, Package, ShoppingCart, Star, RotateCcw } from 'lucide-react';
import { BrandInfo, BrandId, Product } from '../data/catalog';

interface ProductGridProps {
  brands: BrandInfo[];
  products: Product[];
  totalCatalogCount?: number;
  selectedBrand: BrandId | 'all';
  showAllProducts: boolean;
  searchQuery: string;
  wishlistIds: string[];
  onSelectBrand: (brand: BrandId | 'all') => void;
  onToggleShowAll: () => void;
  onClearSearch: () => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  brands,
  products,
  totalCatalogCount,
  selectedBrand,
  showAllProducts,
  searchQuery,
  wishlistIds,
  onSelectBrand,
  onToggleShowAll,
  onClearSearch,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
}) => {
  const activeBrandObj = brands.find((b) => b.id === selectedBrand);
  const isFiltered = selectedBrand !== 'all' || searchQuery.trim().length > 0 || showAllProducts;

  const headingTitle = searchQuery.trim()
    ? `Search Results for "${searchQuery}"`
    : activeBrandObj
    ? activeBrandObj.name
    : showAllProducts
    ? 'All Karomi Products'
    : 'Featured Products';

  const headingSub = searchQuery.trim()
    ? `${products.length} matching item${products.length === 1 ? '' : 's'} found`
    : activeBrandObj
    ? activeBrandObj.categoryLabel
    : showAllProducts
    ? 'Complete collection across all 5 Karomi brands'
    : 'Top Picks for You';

  return (
    <section
      id="featured-products"
      aria-label={headingTitle}
      className="max-w-[1280px] mx-auto px-3 sm:px-4 pt-6 sm:pt-9 pb-5 sm:pb-6 scroll-mt-20 md:scroll-mt-36"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center sm:items-end justify-between gap-2 sm:gap-4 mb-3.5 sm:mb-5">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span
            className="hidden sm:block w-1.5 h-9 rounded-full bg-gradient-to-b from-[#0A2259] to-[#0052CC] shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display font-extrabold text-[#0A2259] text-lg sm:text-2xl leading-tight">
              {headingTitle}
            </h2>
            <p className="hidden sm:block text-sm text-slate-600">{headingSub}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#0A2259] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleShowAll}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0044BB] hover:text-[#FF6B00] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="sm:hidden">
              {showAllProducts || selectedBrand !== 'all' ? 'Top Picks' : 'View All'}
            </span>
            <span className="hidden sm:inline">
              {showAllProducts || selectedBrand !== 'all'
                ? 'Show Top 6 Picks'
                : 'View All Products'}
            </span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Brand Filter Bar */}
      {isFiltered && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-2">
          <button
            type="button"
            onClick={() => onSelectBrand('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedBrand === 'all'
                ? 'bg-[#0A2259] text-white shadow-sm'
                : 'bg-white border border-slate-200 text-[#0A2259] hover:bg-slate-50'
            }`}
          >
            All Brands
          </button>
          {brands.filter((b) => b.visible !== false).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBrand(b.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedBrand === b.id
                  ? 'bg-[#0052CC] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-[#0A2259] hover:bg-slate-50'
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      )}

      {/* Product Grid: 3-column mobile matching mockup, 6-column xl desktop */}
      {products.length === 0 ? (
        totalCatalogCount === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center">
            <p className="font-display font-bold text-base sm:text-lg text-[#0A2259]">
              No products added yet
            </p>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Products added in the Admin Panel will appear here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center">
            <p className="font-display font-bold text-base sm:text-lg text-[#0A2259]">
              No products matched your current filter
            </p>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Try clearing your search or switching back to all Karomi brands.
            </p>
            <button
              type="button"
              onClick={() => {
                onClearSearch();
                onSelectBrand('all');
              }}
              className="mt-4 px-5 py-2 rounded-lg bg-[#0052CC] text-white text-xs sm:text-sm font-semibold hover:bg-[#0044BB] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )
      ) : (
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 lg:gap-3.5">
          {products.map((product) => {
            const isWished = wishlistIds.includes(product.id);
            return (
              <article
                key={product.id}
                className="bg-white rounded-xl border border-[#DCE6F2] hover:border-[#B4C9E8] transition-colors p-2 sm:p-2.5 flex flex-col"
              >
                {/* Clean Image Box with Minimal Top Badges */}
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

                {/* Simple Product Info & Price */}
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
    </section>
  );
};
