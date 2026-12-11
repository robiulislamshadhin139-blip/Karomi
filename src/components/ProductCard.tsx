import React from 'react';
import { Heart, Package, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../data/catalog';

interface ProductCardProps {
  product: Product;
  isWished: boolean;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWished,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
}) => {
  const hasDiscount = product.originalPrice > product.price;
  const computedDiscount =
    product.discountPercent > 0
      ? product.discountPercent
      : hasDiscount
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;
  const isNew = Boolean(product.featured);
  const filledStars = Math.max(0, Math.min(5, Math.round(product.rating || 0)));

  return (
    <article className="bg-white rounded-lg border border-slate-200/80 overflow-hidden flex flex-col min-w-0">
      {/* Full-Width Tall Image Area so Product Appears Large */}
      <div className="relative w-full aspect-[4/3.6] bg-white overflow-hidden">
        {/* Top-left stacked leaf badges: NEW (green) & -XX% (yellow) */}
        {(isNew || computedDiscount > 0) && (
          <div className="absolute top-1.5 left-1.5 z-10 flex flex-col items-start gap-1 pointer-events-none select-none">
            {isNew && (
              <span className="bg-[#6AB023] text-white text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-tl-md rounded-br-md rounded-tr-[2px] rounded-bl-[2px] leading-tight shadow-2xs">
                NEW
              </span>
            )}
            {computedDiscount > 0 && (
              <span className="bg-[#F7DC18] text-[#111827] text-[9px] font-bold px-1.5 py-0.5 rounded-tl-md rounded-br-md rounded-tr-[2px] rounded-bl-[2px] leading-tight tabular-nums shadow-2xs">
                -{computedDiscount}%
              </span>
            )}
          </div>
        )}

        {/* Top-right subtle wishlist toggle */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
          }
          className={`absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer ${
            isWished
              ? 'text-rose-500'
              : 'text-slate-300 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-rose-500' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="w-full h-full flex items-center justify-center p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0052CC]"
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-contain scale-[1.06]"
            />
          ) : (
            <Package className="w-8 h-8 text-slate-300" />
          )}
        </button>
      </div>

      {/* Compact Product Details */}
      <div className="px-2 pb-2 pt-1.5 sm:px-2.5 sm:pb-2.5 sm:pt-1.5 flex-1 flex flex-col min-w-0">
        <span className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400 truncate">
          {product.brandLabel || product.category}
        </span>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="mt-0.5 text-left text-[11.5px] sm:text-[12px] font-normal text-[#222222] hover:text-[#0052CC] leading-tight line-clamp-2 min-h-[1.85rem] sm:min-h-[2rem] cursor-pointer"
          title={product.name}
        >
          {product.name}
        </button>

        {/* 5-Star Rating Row */}
        <div
          className="mt-1 flex items-center gap-0.5"
          aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}
        >
          {[0, 1, 2, 3, 4].map((idx) => {
            const isFilled = idx < filledStars;
            return (
              <Star
                key={idx}
                className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                  isFilled
                    ? 'text-[#F5B915] fill-[#F5B915]'
                    : 'text-slate-400 fill-transparent'
                }`}
              />
            );
          })}
        </div>

        {/* Price + Quick Add to Cart */}
        <div className="mt-auto pt-1.5 sm:pt-2 flex items-center justify-between gap-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0 min-w-0">
            <span
              className={`font-bold text-[12.5px] sm:text-[13px] leading-tight tabular-nums ${
                computedDiscount > 0 || hasDiscount ? 'text-[#E6492D]' : 'text-[#111827]'
              }`}
            >
              ৳{product.price}
            </span>
            {hasDiscount && (
              <span className="text-[10px] sm:text-[10.5px] text-slate-500 line-through leading-tight tabular-nums">
                ৳{product.originalPrice}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={!product.inStock}
            aria-label={`Add ${product.name} to cart`}
            title={product.inStock ? 'Add to cart' : 'Out of stock'}
            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-[#0A2259] text-slate-600 hover:text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-3 h-3" />
          </button>
        </div>
      </div>
    </article>
  );
};
