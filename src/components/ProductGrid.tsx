import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { BrandInfo, BrandId, Product } from '../data/catalog';
import { ProductCard } from './ProductCard';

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
      className="max-w-[1280px] mx-auto px-2.5 sm:px-4 pt-5 sm:pt-8 pb-4 sm:pb-6 scroll-mt-20 md:scroll-mt-36"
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
                ? 'Show Featured Picks'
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
          {products.map((product) => (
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
    </section>
  );
};
