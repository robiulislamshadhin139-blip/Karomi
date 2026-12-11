import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Heart,
  Star,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Package,
  CreditCard,
  Banknote,
  Smartphone,
  LogOut,
  Loader2,
  Mail,
  Pencil,
  User,
  Briefcase,
  Home,
  MapPin,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import {
  Product,
  CartItem,
  CustomerProfile,
  OrderRecord,
  PromoCodeRule,
  SiteSettings,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_PROMO_CODES,
} from '../data/catalog';
import {
  PROVINCE_NAMES,
  getCitiesForProvince,
  getZonesForCity,
  deriveShippingArea,
  getMissingDeliveryFields,
  isDeliveryProfileComplete,
} from '../data/bdLocations';
import { InfoModalTopic } from './Header';
import { KaromiLogo } from './KaromiLogo';

function getOrderStatusMeta(status: string): {
  label: string;
  badgeClass: string;
  stepIndex: number;
  isCancelled: boolean;
} {
  const normalized = (status || 'Pending').toLowerCase();
  if (normalized.includes('cancel')) {
    return {
      label: status || 'Cancelled',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      stepIndex: -1,
      isCancelled: true,
    };
  }
  if (normalized.includes('deliver')) {
    return {
      label: status,
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      stepIndex: 3,
      isCancelled: false,
    };
  }
  if (normalized.includes('ship') || normalized.includes('out for')) {
    return {
      label: status,
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      stepIndex: 2,
      isCancelled: false,
    };
  }
  if (normalized.includes('confirm') || normalized.includes('prepar')) {
    return {
      label: status,
      badgeClass: 'bg-sky-50 text-[#0052CC] border-sky-200',
      stepIndex: 1,
      isCancelled: false,
    };
  }
  return {
    label: status || 'Pending',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    stepIndex: 0,
    isCancelled: false,
  };
}

const GoogleSignInButton: React.FC<{
  loading?: boolean;
  label?: string;
  onClick: () => void;
}> = ({ loading = false, label = 'Continue with Gmail', onClick }) => (
  <button
    type="button"
    disabled={loading}
    onClick={onClick}
    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-[#F8FAFF] border border-[#CFE0F5] hover:border-[#0052CC] text-[#0A2259] font-display font-bold text-sm shadow-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
  >
    {loading ? (
      <Loader2 className="w-4 h-4 animate-spin text-[#0052CC]" />
    ) : (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
        />
      </svg>
    )}
    <span>{loading ? 'Signing in with Gmail...' : label}</span>
  </button>
);

/* -------------------------------------------------------------------------- */
/* 1. Product Quick View Modal                                                */
/* -------------------------------------------------------------------------- */
interface QuickViewProps {
  product: Product | null;
  isWished: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onBuyNow: (product: Product, variant: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductQuickViewModal: React.FC<QuickViewProps> = ({
  product,
  isWished,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}) => {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'Standard');
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const activeVariant = selectedVariant || product.variants[0] || 'Standard';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-2.5 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden animate-fade-slide relative my-auto max-h-[92vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A2259] flex items-center justify-center transition-colors z-20 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="overflow-y-auto no-scrollbar flex-1 p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left Image */}
          <div className="md:col-span-5 bg-[#F6F9FE] rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center relative shrink-0">
            {product.discountPercent > 0 && (
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#0052CC] text-white text-[10px] sm:text-xs font-bold tabular-nums">
                -{product.discountPercent}% OFF
              </span>
            )}
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-40 sm:h-52 object-contain"
              />
            ) : (
              <div className="w-full h-40 sm:h-52 flex items-center justify-center text-slate-300">
                <Package className="w-12 h-12" />
              </div>
            )}
          </div>

          {/* Right Purchase Module */}
          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0052CC]">
                {product.brandLabel} · {product.category}
              </div>
              <h3 className="font-display font-extrabold text-lg sm:text-2xl text-[#0A2259] mt-0.5 leading-tight">
                {product.name}
              </h3>

              <div className="flex items-center gap-2 mt-1 text-[11px] sm:text-xs text-slate-600">
                <span className="flex items-center gap-1 font-bold text-[#0A2259]">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewsLabel} reviews)</span>
                <span>·</span>
                <span className="text-emerald-700 font-semibold">In Stock</span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display font-extrabold text-xl sm:text-2xl text-[#F97316] tabular-nums">
                  ৳{product.price}
                </span>
                <span className="text-xs sm:text-sm text-slate-400 line-through tabular-nums">
                  ৳{product.originalPrice}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-emerald-700">
                  Save ৳{product.originalPrice - product.price}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                {product.description}
              </p>

              <ul className="mt-2.5 space-y-1 text-[11px] sm:text-xs text-slate-600">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0052CC] shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              {/* Variant Picker */}
              <div className="mt-3.5">
                <p className="text-[11px] sm:text-xs font-bold text-[#0A2259] mb-1.5">Select Option:</p>
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        activeVariant === variant
                          ? 'bg-[#0A2259] text-white border-[#0A2259]'
                          : 'bg-white text-[#0A2259] border-slate-200 hover:border-[#0052CC]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-1.5 sm:p-2 text-[#0A2259] hover:bg-slate-200/70 rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2.5 sm:px-3 text-xs sm:text-sm font-bold tabular-nums text-[#0A2259]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-1.5 sm:p-2 text-[#0A2259] hover:bg-slate-200/70 rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, activeVariant, quantity);
                  onClose();
                }}
                className="flex-1 px-3 py-2 sm:py-2.5 rounded-lg bg-[#EBF2FF] hover:bg-[#0052CC] text-[#0052CC] hover:text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(product, activeVariant, quantity)}
                className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${
                  isWished
                    ? 'border-rose-200 bg-rose-50 text-rose-500'
                    : 'border-slate-200 text-slate-400 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWished ? 'fill-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Slide-Over Cart Drawer                                                  */
/* -------------------------------------------------------------------------- */
interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  promoCode: string;
  promoCodes?: PromoCodeRule[];
  siteSettings?: SiteSettings;
  currentUser?: CustomerProfile | null;
  onPromoChange: (code: string) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  products,
  promoCode,
  promoCodes = DEFAULT_PROMO_CODES,
  siteSettings = DEFAULT_SITE_SETTINGS,
  currentUser,
  onPromoChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState('');

  if (!isOpen) return null;

  const resolvedItems = items
    .map((ci) => ({
      ...ci,
      product: products.find((p) => p.id === ci.productId),
    }))
    .filter((ci): ci is CartItem & { product: Product } => Boolean(ci.product));

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const cleanCode = promoCode.trim().toUpperCase();
  const activePromo = promoCodes.find((r) => r.active && r.code.toUpperCase() === cleanCode);
  const discount = activePromo ? Math.round(subtotal * (activePromo.discountPercent / 100)) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const freeThreshold = siteSettings.freeShippingThreshold;
  const freeShippingRemaining = Math.max(0, freeThreshold - afterDiscount);
  const progressPct =
    freeThreshold > 0
      ? Math.min(100, Math.round((afterDiscount / freeThreshold) * 100))
      : 100;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoInput.trim().toUpperCase();
    const matched = promoCodes.find((r) => r.active && r.code.toUpperCase() === clean);
    if (matched) {
      onPromoChange(matched.code);
      setPromoMsg(`${matched.discountPercent}% discount applied!`);
    } else if (!clean) {
      onPromoChange('');
      setPromoMsg('');
    } else {
      const firstActive = promoCodes.find((r) => r.active);
      setPromoMsg(
        firstActive
          ? `Invalid or paused code. Try ${firstActive.code} for ${firstActive.discountPercent}% off.`
          : 'Promo code is invalid or inactive.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-fade-slide">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#0052CC]" />
            <h2 className="font-display font-extrabold text-lg text-[#0A2259]">
              Your Cart ({resolvedItems.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-5 py-3 bg-[#F3F7FF] border-b border-[#E3ECFA]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0A2259]">
            <Truck className="w-4 h-4 text-[#0052CC] shrink-0" />
            {freeShippingRemaining === 0 && afterDiscount > 0 ? (
              <span className="text-emerald-700">
                Unlocked! Your order qualifies for Free Shipping.
              </span>
            ) : (
              <span>
                Add <strong className="text-[#F97316] tabular-nums">৳{freeShippingRemaining}</strong>{' '}
                more for Free Shipping over ৳{freeThreshold}
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0052CC] to-[#F97316] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F0F6FF] text-[#0052CC] flex items-center justify-center mb-3">
                <ShoppingCart className="w-7 h-7" />
              </div>
              <p className="font-display font-bold text-base text-[#0A2259]">
                Your cart is currently empty
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
                Explore Karomi Tech, Fashion, Beauty, Care, and Home picks to fill your bag.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-5 py-2 rounded-lg bg-[#0052CC] text-white text-xs font-bold hover:bg-[#0044BB] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            resolvedItems.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex gap-3 p-3 rounded-xl border border-slate-100 bg-white shadow-xs"
              >
                {item.product.image ? (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain rounded-lg bg-[#F8FAFD] p-1 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-[#F8FAFD] flex items-center justify-center text-slate-300 shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-[#0A2259] truncate">
                      {item.product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.variant)}
                      aria-label={`Remove ${item.product.name}`}
                      className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{item.variant}</p>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-display font-extrabold text-sm text-[#F97316] tabular-nums">
                      ৳{item.product.price * item.quantity}
                    </span>

                    <div className="flex items-center border border-slate-200 rounded-md bg-slate-50">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.variant, -1)}
                        aria-label="Decrease"
                        className="px-2 py-1 text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold tabular-nums text-[#0A2259]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.variant, 1)}
                        aria-label="Increase"
                        className="px-2 py-1 text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {resolvedItems.length > 0 && (
          <div className="border-t border-slate-200 p-5 bg-[#FAFBFD] space-y-3">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Enter promo code"
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-[#0A2259] text-white text-xs font-bold hover:bg-[#0052CC] transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>
            {promoMsg && (
              <p className={`text-[11px] font-semibold ${activePromo ? 'text-emerald-700' : 'text-amber-700'}`}>
                {promoMsg}
              </p>
            )}

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-[#0A2259] tabular-nums">৳{subtotal}</span>
              </div>
              {discount > 0 && activePromo && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo Discount ({activePromo.discountPercent}%)</span>
                  <span className="tabular-nums">-৳{discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Delivery</span>
                <span className="font-semibold text-[#0A2259]">
                  {freeShippingRemaining === 0
                    ? 'Free'
                    : `৳${siteSettings.dhakaShippingFee} – ৳${siteSettings.outsideDhakaShippingFee}`}
                </span>
              </div>
            </div>

            {!currentUser && (
              <p className="text-[11px] font-semibold text-[#0052CC] bg-[#EBF2FF] border border-[#CFE0F5] rounded-lg px-3 py-1.5 text-center">
                Gmail sign-in is required at checkout to place your order.
              </p>
            )}

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white font-display font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {currentUser
                ? `Proceed to Checkout · ৳${afterDiscount}`
                : `Sign in & Checkout · ৳${afterDiscount}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Checkout & Order Receipt Modal                                          */
/* -------------------------------------------------------------------------- */
interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  promoCode: string;
  promoCodes?: PromoCodeRule[];
  siteSettings?: SiteSettings;
  currentUser: CustomerProfile | null;
  authLoading?: boolean;
  authError?: string | null;
  onGoogleLogin: () => Promise<void>;
  onOpenDeliveryProfile?: () => void;
  onClose: () => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  products,
  promoCode,
  promoCodes = DEFAULT_PROMO_CODES,
  siteSettings = DEFAULT_SITE_SETTINGS,
  currentUser,
  authLoading = false,
  authError = null,
  onGoogleLogin,
  onOpenDeliveryProfile,
  onClose,
  onPlaceOrder,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'card'>('cod');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmedOrder(null);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const resolvedItems = items
    .map((ci) => ({
      ...ci,
      product: products.find((p) => p.id === ci.productId),
    }))
    .filter((ci): ci is CartItem & { product: Product } => Boolean(ci.product));

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const cleanCode = promoCode.trim().toUpperCase();
  const activePromo = promoCodes.find((r) => r.active && r.code.toUpperCase() === cleanCode);
  const discount = activePromo ? Math.round(subtotal * (activePromo.discountPercent / 100)) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const freeThreshold = siteSettings.freeShippingThreshold;

  const profileComplete = isDeliveryProfileComplete(currentUser);
  const missingFields = getMissingDeliveryFields(currentUser);
  const derivedArea: 'dhaka' | 'outside' = currentUser
    ? deriveShippingArea(currentUser.province, currentUser.city)
    : 'dhaka';

  const shipping =
    afterDiscount >= freeThreshold
      ? 0
      : derivedArea === 'dhaka'
      ? siteSettings.dhakaShippingFee
      : siteSettings.outsideDhakaShippingFee;
  const total = afterDiscount + shipping;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setError('Please sign in with Gmail before placing an order.');
      return;
    }
    if (!isDeliveryProfileComplete(currentUser)) {
      setError(
        'Please update and save all required (*) delivery details in your Account Profile before placing an order.'
      );
      return;
    }
    if (resolvedItems.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    const newOrder: OrderRecord = {
      id: `KR-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser.uid,
      customerEmail: currentUser.email,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      customerName: currentUser.displayName.trim(),
      phone: (currentUser.phone || '').trim(),
      province: (currentUser.province || '').trim(),
      city: (currentUser.city || '').trim(),
      zone: (currentUser.zone || '').trim(),
      landmark: (currentUser.landmark || '').trim(),
      deliveryLabel: currentUser.deliveryLabel || 'HOME',
      address: (currentUser.address || '').trim(),
      area: derivedArea,
      paymentMethod,
      items: resolvedItems.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        variant: i.variant,
        price: i.product.price,
        quantity: i.quantity,
        image: i.product.image,
      })),
      subtotal,
      discount,
      shipping,
      total,
      status: 'Pending',
    };

    onPlaceOrder(newOrder);
    setConfirmedOrder(newOrder);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden animate-fade-slide relative my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A2259] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {confirmedOrder ? (
          <div className="p-7 text-center">
            <KaromiLogo variant="header" src={siteSettings.logoUrl} alt={siteSettings.storeName} className="h-9 w-auto mx-auto mb-3" />
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-display font-extrabold text-xl text-[#0A2259]">
              Order #{confirmedOrder.id} Placed
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Status: <span className="font-bold text-amber-700">{confirmedOrder.status}</span> — Track live updates in your Profile drawer.
            </p>

            <div className="mt-5 bg-[#F6F9FE] border border-[#DCE6F5] rounded-xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-slate-500">Customer</span>
                <div className="flex items-center gap-1.5">
                  {confirmedOrder.deliveryLabel && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                        confirmedOrder.deliveryLabel === 'OFFICE'
                          ? 'bg-sky-100 text-[#0052CC]'
                          : 'bg-orange-100 text-[#F97316]'
                      }`}
                    >
                      {confirmedOrder.deliveryLabel}
                    </span>
                  )}
                  <span className="font-bold text-[#0A2259]">{confirmedOrder.customerName}</span>
                </div>
              </div>
              {confirmedOrder.customerEmail && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Account Email</span>
                  <span className="font-semibold text-[#0A2259]">{confirmedOrder.customerEmail}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Phone</span>
                <span className="font-semibold text-[#0A2259] tabular-nums">{confirmedOrder.phone}</span>
              </div>
              {(confirmedOrder.province || confirmedOrder.city || confirmedOrder.zone) && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Region / City / Zone</span>
                  <span className="font-semibold text-[#0A2259] text-right">
                    {[confirmedOrder.province, confirmedOrder.city, confirmedOrder.zone]
                      .filter(Boolean)
                      .join(' → ')}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Delivery Address</span>
                <span className="font-semibold text-[#0A2259] text-right max-w-[60%]">
                  {confirmedOrder.address}
                </span>
              </div>
              {confirmedOrder.landmark && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Landmark</span>
                  <span className="font-medium text-slate-700 text-right max-w-[60%]">
                    {confirmedOrder.landmark}
                  </span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-extrabold text-[#F97316]">
                <span>Total ({confirmedOrder.paymentMethod.toUpperCase()})</span>
                <span className="tabular-nums">৳{confirmedOrder.total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 px-6 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0044BB] text-white text-sm font-bold cursor-pointer"
            >
              Back to Storefront
            </button>
          </div>
        ) : !currentUser ? (
          <div className="p-6 sm:p-7 space-y-4">
            <div className="text-center space-y-2">
              <KaromiLogo variant="header" src={siteSettings.logoUrl} alt={siteSettings.storeName} className="h-9 w-auto mx-auto" />
              <h3 className="font-display font-extrabold text-xl text-[#0A2259]">
                Sign in with Gmail to Order
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                Sign in using your Gmail account to save your delivery details and complete your order.
              </p>
            </div>

            <div className="bg-[#F6F9FE] border border-[#DCE6F5] rounded-xl p-4 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Cart Items</span>
                <span className="font-bold text-[#0A2259]">
                  {resolvedItems.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                </span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#0A2259]">
                <span>Order Total (incl. est. delivery)</span>
                <span className="text-[#F97316] tabular-nums">৳{total}</span>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {authError}
              </div>
            )}

            <GoogleSignInButton
              loading={authLoading}
              label="Continue with Gmail to Order"
              onClick={() => void onGoogleLogin()}
            />

            <p className="text-[11px] text-center text-slate-500">
              Your account is created instantly upon Gmail login — no extra password needed.
            </p>
          </div>
        ) : !profileComplete ? (
          <div className="p-6 sm:p-7 space-y-4">
            <div className="flex items-start gap-3 pr-8">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-lg text-[#0A2259]">
                  Saved Delivery Details Required
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  You must complete and save all required (<span className="text-rose-500 font-bold">*</span>) delivery details in your Profile drawer before placing any order.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2">
              <p className="text-[11px] font-extrabold text-amber-900 uppercase tracking-wide">
                Missing Required Fields ({missingFields.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missingFields.map((field) => (
                  <span
                    key={field}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-amber-200 text-[11px] font-bold text-[#0A2259]"
                  >
                    {field}
                    <span className="text-rose-500">*</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-[#F6F9FE] border border-[#DCE6F5] rounded-xl p-3.5 text-xs space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Cart Items</span>
                <span className="font-bold text-[#0A2259]">
                  {resolvedItems.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                </span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#0A2259]">
                <span>Items Total</span>
                <span className="text-[#F97316] tabular-nums">৳{afterDiscount}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (onOpenDeliveryProfile) {
                    onOpenDeliveryProfile();
                  } else {
                    onClose();
                  }
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#0052CC] to-[#0B3C9D] hover:brightness-110 text-white font-display font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>Update Saved Delivery Details</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
              <div>
                <h3 className="font-display font-extrabold text-xl text-[#0A2259]">
                  Express Checkout
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fast Cash on Delivery &amp; digital checkout across Bangladesh.
                </p>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#F4F8FF] border border-[#DCE6F5]">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName}
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <Mail className="w-3.5 h-3.5 text-[#0052CC]" />
                )}
                <span className="text-[11px] font-semibold text-[#0A2259] max-w-[160px] truncate">
                  {currentUser.email}
                </span>
              </div>
            </div>

            {/* Verified Saved Delivery Address */}
            <div className="rounded-xl border border-[#CFE0F5] bg-[#F6F9FE] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0052CC]" />
                  <span className="text-xs font-extrabold text-[#0A2259]">
                    Saved Delivery Details
                  </span>
                  {currentUser.deliveryLabel && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                        currentUser.deliveryLabel === 'OFFICE'
                          ? 'bg-sky-100 text-[#0052CC]'
                          : 'bg-orange-100 text-[#F97316]'
                      }`}
                    >
                      {currentUser.deliveryLabel === 'OFFICE' ? (
                        <Briefcase className="w-2.5 h-2.5" />
                      ) : (
                        <Home className="w-2.5 h-2.5" />
                      )}
                      {currentUser.deliveryLabel}
                    </span>
                  )}
                </div>
                {onOpenDeliveryProfile && (
                  <button
                    type="button"
                    onClick={onOpenDeliveryProfile}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0052CC] hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit in Profile</span>
                  </button>
                )}
              </div>

              <div className="text-xs text-slate-700 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#0A2259]">{currentUser.displayName}</span>
                  <span className="font-semibold text-[#0A2259] tabular-nums">
                    {currentUser.phone}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#0052CC]">
                  {[currentUser.province, currentUser.city, currentUser.zone]
                    .filter(Boolean)
                    .join(' → ')}
                  <span className="text-slate-500 font-medium">
                    {' '}
                    ({derivedArea === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})
                  </span>
                </p>
                <p className="text-xs text-slate-700 leading-snug">{currentUser.address}</p>
                {currentUser.landmark && (
                  <p className="text-[11px] text-slate-500">
                    Landmark: <span className="font-medium text-slate-700">{currentUser.landmark}</span>
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0A2259] mb-1.5">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#0052CC] bg-[#EBF2FF] text-[#0052CC]'
                      : 'border-slate-200 text-[#0A2259]'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Cash on Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bkash')}
                  className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    paymentMethod === 'bkash'
                      ? 'border-[#0052CC] bg-[#EBF2FF] text-[#0052CC]'
                      : 'border-slate-200 text-[#0A2259]'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>bKash / Nagad</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-[#0052CC] bg-[#EBF2FF] text-[#0052CC]'
                      : 'border-slate-200 text-[#0A2259]'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Card</span>
                </button>
              </div>
            </div>

            <div className="bg-[#F6F9FE] rounded-xl p-3.5 text-xs space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-bold text-[#0A2259] tabular-nums">৳{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo Discount</span>
                  <span className="tabular-nums">-৳{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>
                  Delivery Fee ({derivedArea === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})
                </span>
                <span className="font-bold text-[#0A2259] tabular-nums">
                  {shipping === 0 ? 'Free' : `৳${shipping}`}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-1.5 flex justify-between text-sm font-extrabold text-[#0A2259]">
                <span>Total Payable</span>
                <span className="text-[#F97316] tabular-nums">৳{total}</span>
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white font-display font-bold text-sm shadow-md cursor-pointer"
            >
              Confirm Order · ৳{total}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Wishlist Drawer                                                         */
/* -------------------------------------------------------------------------- */
interface WishlistDrawerProps {
  isOpen: boolean;
  wishlistIds: string[];
  products: Product[];
  onClose: () => void;
  onMoveToCart: (product: Product) => void;
  onRemove: (id: string) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  wishlistIds,
  products,
  onClose,
  onMoveToCart,
  onRemove,
}) => {
  if (!isOpen) return null;
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-fade-slide">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            <h2 className="font-display font-extrabold text-lg text-[#0A2259]">
              Wishlist ({saved.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {saved.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-10 h-10 text-slate-300 mb-3" />
              <p className="font-display font-bold text-base text-[#0A2259]">
                No saved favorites yet
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
                Tap the heart icon on any Karomi product to save it here for later.
              </p>
            </div>
          ) : (
            saved.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-white shadow-xs"
              >
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 object-contain rounded-lg bg-[#F8FAFD] p-1 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-[#F8FAFD] flex items-center justify-center text-slate-300 shrink-0">
                    <Package className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-sm text-[#0A2259] truncate">
                    {p.name}
                  </h3>
                  <p className="font-bold text-xs text-[#F97316] tabular-nums">৳{p.price}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onMoveToCart(p)}
                  className="px-3 py-1.5 rounded-lg bg-[#0052CC] hover:bg-[#0044BB] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(p.id)}
                  aria-label="Remove from wishlist"
                  className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Account & Orders Modal                                                  */
/* -------------------------------------------------------------------------- */
interface AccountModalProps {
  isOpen: boolean;
  orders: OrderRecord[];
  currentUser: CustomerProfile | null;
  authLoading?: boolean;
  authError?: string | null;
  siteSettings?: SiteSettings;
  startInEditProfile?: boolean;
  onGoogleLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onSaveProfile?: (patch: {
    displayName: string;
    phone: string;
    province: string;
    city: string;
    zone: string;
    landmark: string;
    deliveryLabel: 'OFFICE' | 'HOME';
    address: string;
    area: 'dhaka' | 'outside';
  }) => Promise<void>;
  onClose: () => void;
}

const ORDER_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'] as const;

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  orders,
  currentUser,
  authLoading = false,
  authError = null,
  siteSettings = DEFAULT_SITE_SETTINGS,
  startInEditProfile = false,
  onGoogleLogin,
  onLogout,
  onSaveProfile,
  onClose,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileProvince, setProfileProvince] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profileZoneSelect, setProfileZoneSelect] = useState('');
  const [profileCustomZone, setProfileCustomZone] = useState('');
  const [profileLandmark, setProfileLandmark] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileLabel, setProfileLabel] = useState<'OFFICE' | 'HOME' | ''>('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (isOpen && currentUser) {
      const prov = currentUser.province || '';
      const cit = currentUser.city || '';
      const zn = currentUser.zone || '';
      const availableZones = prov && cit ? getZonesForCity(prov, cit) : [];

      setProfileName(currentUser.displayName || '');
      setProfilePhone(currentUser.phone || '');
      setProfileProvince(prov);
      setProfileCity(cit);

      if (!zn) {
        setProfileZoneSelect('');
        setProfileCustomZone('');
      } else if (availableZones.includes(zn)) {
        setProfileZoneSelect(zn);
        setProfileCustomZone('');
      } else {
        setProfileZoneSelect('__OTHER__');
        setProfileCustomZone(zn);
      }

      setProfileLandmark(currentUser.landmark || '');
      setProfileAddress(currentUser.address || '');
      setProfileLabel(currentUser.deliveryLabel || '');
      setProfileError('');
      setEditingProfile(Boolean(startInEditProfile) || !isDeliveryProfileComplete(currentUser));
    }
  }, [isOpen, currentUser, startInEditProfile]);

  if (!isOpen) return null;

  const availableCities = profileProvince ? getCitiesForProvince(profileProvince) : [];
  const availableZones =
    profileProvince && profileCity ? getZonesForCity(profileProvince, profileCity) : [];
  const profileComplete = isDeliveryProfileComplete(currentUser);
  const missingFields = getMissingDeliveryFields(currentUser);

  const handleSaveProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveProfile) return;

    const cleanName = profileName.trim();
    const cleanPhone = profilePhone.trim();
    const cleanProvince = profileProvince.trim();
    const cleanCity = profileCity.trim();
    const cleanZone =
      profileZoneSelect === '__OTHER__'
        ? profileCustomZone.trim()
        : profileZoneSelect.trim();
    const cleanLandmark = profileLandmark.trim();
    const cleanAddress = profileAddress.trim();

    const errors: string[] = [];
    if (cleanName.length < 2) errors.push('Full Name');
    if (cleanPhone.replace(/\D/g, '').length < 6) errors.push('Phone Number (min 6 digits)');
    if (!cleanProvince) errors.push('Province / Region');
    if (!cleanCity) errors.push('City');
    if (!cleanZone) errors.push('Zone');
    if (cleanAddress.length < 4) errors.push('Address (min 4 characters)');
    if (profileLabel !== 'OFFICE' && profileLabel !== 'HOME') {
      errors.push('Delivery Label (OFFICE or HOME)');
    }

    if (errors.length > 0) {
      setProfileError(`Please fill all required (*) fields: ${errors.join(', ')}.`);
      return;
    }

    setProfileError('');
    setSavingProfile(true);
    try {
      await onSaveProfile({
        displayName: cleanName,
        phone: cleanPhone,
        province: cleanProvince,
        city: cleanCity,
        zone: cleanZone,
        landmark: cleanLandmark,
        deliveryLabel: profileLabel as 'OFFICE' | 'HOME',
        address: cleanAddress,
        area: deriveShippingArea(cleanProvince, cleanCity),
      });
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  if (!currentUser) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Sign in to Karomi"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-fade-slide relative">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#0052CC]" />
              <h3 className="font-display font-extrabold text-lg text-[#0A2259]">
                Sign in to Karomi
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account modal"
              className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4 text-center">
            <KaromiLogo
              variant="header"
              src={siteSettings.logoUrl}
              alt={siteSettings.storeName}
              className="h-9 w-auto mx-auto"
            />
            <div>
              <h4 className="font-display font-extrabold text-lg text-[#0A2259]">
                Login with your Gmail Account
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
                Anyone can sign in with Gmail. Your Karomi customer account is created automatically so you can save delivery details, place orders, and track statuses.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold text-[#0A2259] bg-[#F6F9FE] border border-[#DCE6F5] rounded-xl p-3">
              <div className="space-y-0.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                <p>Instant Account</p>
              </div>
              <div className="space-y-0.5">
                <ShoppingCart className="w-4 h-4 text-[#0052CC] mx-auto" />
                <p>Fast Checkout</p>
              </div>
              <div className="space-y-0.5">
                <Truck className="w-4 h-4 text-[#F97316] mx-auto" />
                <p>Order Tracking</p>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700 text-left">
                {authError}
              </div>
            )}

            <GoogleSignInButton
              loading={authLoading}
              label="Continue with Gmail (Google)"
              onClick={() => void onGoogleLogin()}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account and Orders"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl animate-fade-slide">
        {/* Drawer Header (matches CartDrawer) */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#0052CC]" />
            <h2 className="font-display font-extrabold text-lg text-[#0A2259]">
              My Account &amp; Orders ({orders.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account drawer"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Summary Banner */}
        <div className="px-5 py-3.5 bg-[#F3F7FF] border-b border-[#E3ECFA] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {currentUser.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={currentUser.displayName}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-[#0052CC] text-white font-display font-extrabold text-base flex items-center justify-center shrink-0">
                {(currentUser.displayName || currentUser.email || 'U')
                  .charAt(0)
                  .toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-display font-extrabold text-sm text-[#0A2259] truncate">
                {currentUser.displayName}
              </p>
              <p className="text-xs text-slate-600 truncate">{currentUser.email}</p>
              <p className="text-[10px] font-bold text-emerald-700 mt-0.5">
                Verified Gmail Account
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void onLogout()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-xs font-bold text-slate-700 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Saved Delivery Details */}
          <div
            className={`rounded-xl border p-4 space-y-3 shadow-xs ${
              profileComplete
                ? 'border-[#DCE6F5] bg-white'
                : 'border-amber-300 bg-amber-50/35'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <MapPin className="w-4 h-4 text-[#0052CC]" />
                <p className="text-xs font-extrabold text-[#0A2259]">Saved Delivery Details</p>
                {profileComplete ? (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                    Ready to Order
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-200 text-[10px] font-bold text-amber-800">
                    Required *
                  </span>
                )}
              </div>
              {onSaveProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileError('');
                    setEditingProfile((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0052CC] hover:underline cursor-pointer shrink-0"
                >
                  <Pencil className="w-3 h-3" />
                  <span>{editingProfile ? 'Cancel' : 'Edit'}</span>
                </button>
              )}
            </div>

            {editingProfile ? (
              <form onSubmit={handleSaveProfileSubmit} className="space-y-3 pt-1">
                {!profileComplete && (
                  <p className="text-[11px] font-semibold text-amber-900 bg-amber-100/70 border border-amber-200 rounded-lg px-2.5 py-2">
                    Please complete all required (<span className="text-rose-600 font-bold">*</span>) delivery details below to enable ordering.
                  </p>
                )}

                {/* Row 1: Full Name * | Province / Region * */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-2.5 py-2 pr-7 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                      />
                      {profileName && (
                        <button
                          type="button"
                          onClick={() => setProfileName('')}
                          aria-label="Clear full name"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Province / Region <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={profileProvince}
                      onChange={(e) => {
                        setProfileProvince(e.target.value);
                        setProfileCity('');
                        setProfileZoneSelect('');
                        setProfileCustomZone('');
                      }}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                    >
                      <option value="">Please choose your province</option>
                      {PROVINCE_NAMES.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Row 2: Phone Number * | City * */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-2.5 py-2 pr-7 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] tabular-nums focus:outline-none focus:border-[#0052CC]"
                      />
                      {profilePhone && (
                        <button
                          type="button"
                          onClick={() => setProfilePhone('')}
                          aria-label="Clear phone number"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      City <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={profileCity}
                      disabled={!profileProvince}
                      onChange={(e) => {
                        setProfileCity(e.target.value);
                        setProfileZoneSelect('');
                        setProfileCustomZone('');
                      }}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC] disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="">
                        {profileProvince ? 'Please choose your city' : 'Select Province first'}
                      </option>
                      {availableCities.map((cit) => (
                        <option key={cit} value={cit}>
                          {cit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Row 3: Landmark (Optional) | Zone * */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={profileLandmark}
                      onChange={(e) => setProfileLandmark(e.target.value)}
                      placeholder="E.g. beside train station"
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Zone <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={profileZoneSelect}
                      disabled={!profileCity}
                      onChange={(e) => {
                        setProfileZoneSelect(e.target.value);
                        if (e.target.value !== '__OTHER__') {
                          setProfileCustomZone('');
                        }
                      }}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC] disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="">
                        {profileCity ? 'Please choose your zone' : 'Select City first'}
                      </option>
                      {availableZones.map((zn) => (
                        <option key={zn} value={zn}>
                          {zn}
                        </option>
                      ))}
                      {profileCity && <option value="__OTHER__">Other (Enter manually)</option>}
                    </select>
                  </div>
                </div>

                {profileZoneSelect === '__OTHER__' && (
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Enter Your Zone / Upazila <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={profileCustomZone}
                      onChange={(e) => setProfileCustomZone(e.target.value)}
                      placeholder="Type your local zone / upazila"
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                    />
                  </div>
                )}

                {/* Row 4: Address * */}
                <div>
                  <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                    Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <textarea
                      rows={2}
                      value={profileAddress}
                      onChange={(e) => setProfileAddress(e.target.value)}
                      placeholder="House, Road, Village / Area, Bazar..."
                      className="w-full px-2.5 py-2 pr-7 rounded-lg border border-slate-200 bg-white text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                    />
                    {profileAddress && (
                      <button
                        type="button"
                        onClick={() => setProfileAddress('')}
                        aria-label="Clear address"
                        className="absolute right-2 top-2.5 text-slate-300 hover:text-slate-500 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Row 5: Select a label for effective delivery * */}
                <div>
                  <label className="block text-[11px] font-bold text-[#0A2259] mb-1.5">
                    Select a label for effective delivery: <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setProfileLabel('OFFICE')}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        profileLabel === 'OFFICE'
                          ? 'border-[#0EA5E9] bg-sky-50/70 text-[#0A2259] ring-1 ring-[#0EA5E9]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Briefcase
                        className={`w-4 h-4 ${
                          profileLabel === 'OFFICE' ? 'text-[#0EA5E9]' : 'text-slate-400'
                        }`}
                      />
                      <span>OFFICE</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProfileLabel('HOME')}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        profileLabel === 'HOME'
                          ? 'border-[#F97316] bg-orange-50/70 text-[#0A2259] ring-1 ring-[#F97316]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Home
                        className={`w-4 h-4 ${
                          profileLabel === 'HOME' ? 'text-[#F97316]' : 'text-slate-400'
                        }`}
                      />
                      <span>HOME</span>
                    </button>
                  </div>
                </div>

                {profileError && (
                  <p className="text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-2">
                    {profileError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0052CC] hover:bg-[#0044BB] text-white text-xs font-bold cursor-pointer disabled:opacity-60 shadow-xs"
                >
                  {savingProfile ? 'Saving Delivery Details...' : 'Save Delivery Details'}
                </button>
              </form>
            ) : (
              <div className="text-xs text-slate-600 space-y-1.5">
                {!profileComplete && (
                  <div className="rounded-lg bg-amber-100/80 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 space-y-1 mb-2">
                    <p className="font-bold">
                      Orders cannot be placed until you update: {missingFields.join(', ')}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(true)}
                      className="font-extrabold text-[#0052CC] hover:underline cursor-pointer"
                    >
                      Update Saved Delivery Details now →
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <p>
                    <span className="text-slate-400">Name:</span>{' '}
                    <span className="font-semibold text-[#0A2259]">
                      {currentUser.displayName || 'Not set'}
                    </span>
                  </p>
                  {currentUser.deliveryLabel && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        currentUser.deliveryLabel === 'OFFICE'
                          ? 'bg-sky-100 text-[#0052CC]'
                          : 'bg-orange-100 text-[#F97316]'
                      }`}
                    >
                      {currentUser.deliveryLabel === 'OFFICE' ? (
                        <Briefcase className="w-2.5 h-2.5" />
                      ) : (
                        <Home className="w-2.5 h-2.5" />
                      )}
                      {currentUser.deliveryLabel}
                    </span>
                  )}
                </div>
                <p>
                  <span className="text-slate-400">Phone:</span>{' '}
                  <span className="font-semibold text-[#0A2259] tabular-nums">
                    {currentUser.phone || 'Not added yet *'}
                  </span>
                </p>
                <p>
                  <span className="text-slate-400">Region / City / Zone:</span>{' '}
                  <span className="font-semibold text-[#0A2259]">
                    {currentUser.province && currentUser.city && currentUser.zone
                      ? `${currentUser.province} → ${currentUser.city} → ${currentUser.zone}`
                      : 'Not selected yet *'}
                  </span>
                </p>
                <p>
                  <span className="text-slate-400">Address:</span>{' '}
                  <span className="font-semibold text-[#0A2259]">
                    {currentUser.address || 'Not added yet *'}
                  </span>
                </p>
                {currentUser.landmark && (
                  <p>
                    <span className="text-slate-400">Landmark:</span>{' '}
                    <span className="font-medium text-slate-700">{currentUser.landmark}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Order History & Live Status Tracking */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#0052CC]" />
              <p className="text-xs font-extrabold text-[#0A2259]">
                My Orders ({orders.length})
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-8 bg-[#F8FAFE] border border-[#DCE6F5] rounded-xl">
                <ShieldCheck className="w-9 h-9 text-[#0052CC] mx-auto mb-1.5 opacity-75" />
                <p className="font-display font-bold text-sm text-[#0A2259]">
                  No orders placed yet
                </p>
                <p className="text-xs text-slate-500 mt-1 px-4">
                  Save your required delivery details above, then checkout to track live order status updates here.
                </p>
              </div>
            ) : (
              orders.map((order) => {
                const statusMeta = getOrderStatusMeta(order.status);
                return (
                  <div
                    key={order.id}
                    className="border border-[#DCE6F5] rounded-xl p-4 bg-[#F8FAFE] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-display font-extrabold text-[#0A2259]">
                          Order #{order.id}
                        </span>
                        <span className="text-slate-500 ml-2">{order.createdAt}</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${statusMeta.badgeClass}`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>{statusMeta.label}</span>
                      </span>
                    </div>

                    {/* Fulfillment Progress Steps */}
                    {!statusMeta.isCancelled && (
                      <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                        {ORDER_STEPS.map((stepLabel, idx) => {
                          const reached = idx <= statusMeta.stepIndex;
                          return (
                            <div key={stepLabel} className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full transition-colors ${
                                  reached ? 'bg-[#0052CC]' : 'bg-slate-200'
                                }`}
                              />
                              <p
                                className={`text-[10px] font-bold text-center ${
                                  reached ? 'text-[#0A2259]' : 'text-slate-400'
                                }`}
                              >
                                {stepLabel}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Delivery Snapshot */}
                    <div className="rounded-lg bg-white border border-slate-100 p-2.5 text-[11px] text-slate-600 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0A2259]">
                          {order.customerName} · {order.phone}
                        </span>
                        {order.deliveryLabel && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[#0A2259] text-[10px] font-extrabold">
                            {order.deliveryLabel}
                          </span>
                        )}
                      </div>
                      {(order.province || order.city || order.zone) && (
                        <p className="text-[#0052CC] font-semibold">
                          {[order.province, order.city, order.zone].filter(Boolean).join(' → ')}
                        </p>
                      )}
                      <p className="text-slate-600">{order.address}</p>
                      {order.landmark && (
                        <p className="text-slate-400">Landmark: {order.landmark}</p>
                      )}
                    </div>

                    {/* Ordered Items */}
                    <div className="text-xs text-slate-600 space-y-1">
                      {order.items.map((item) => (
                        <div
                          key={`${item.productId}-${item.variant}`}
                          className="flex justify-between gap-2"
                        >
                          <span className="truncate">
                            {item.name} ({item.variant}) × {item.quantity}
                          </span>
                          <span className="font-semibold tabular-nums shrink-0">
                            ৳{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-slate-200 pt-2 flex justify-between text-xs font-extrabold text-[#0A2259]">
                      <span>Total ({order.paymentMethod.toUpperCase()})</span>
                      <span className="text-[#F97316] tabular-nums">৳{order.total}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Sticky Drawer Footer */}
        <div className="border-t border-slate-200 p-5 bg-[#FAFBFD]">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0052CC] to-[#0B3C9D] hover:brightness-110 text-white font-display font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Navigation / Customer Care Info Modal                                   */
/* -------------------------------------------------------------------------- */
const INFO_CONTENT: Record<InfoModalTopic, { title: string; subtitle: string; body: string[] }> = {
  about: {
    title: 'About Karomi Group',
    subtitle: 'One Brand, Many Solutions — Trusted Since 2025',
    body: [
      'Karomi Group brings together five specialized consumer divisions — Karomi Tech, Karomi Fashion, Karomi Beauty, Karomi Care, and Karomi Home — under one unified promise of genuine quality and everyday value.',
      'Headquartered in Dhaka, Bangladesh, we deliver directly to customers nationwide with rigorous quality inspection and responsive after-sales support.',
    ],
  },
  gallery: {
    title: 'Karomi Showcase Gallery',
    subtitle: 'Highlights across Tech, Fashion, Beauty, Care & Home',
    body: [
      'Explore studio product highlights from our latest seasonal launches across mobile accessories, signature fragrances, botanical skincare, and stainless cookware.',
      'Follow @karomigroup across Facebook, YouTube, TikTok, and Instagram for weekly unboxing guides and styling lookbooks.',
    ],
  },
  blog: {
    title: 'Karomi Journal & Guides',
    subtitle: 'Smarter Choices, Better Life',
    body: [
      'How to Choose a 33W Fast Charger Safely: Look for GaN thermal control and multi-layer surge protection — standard in every Karomi Tech adapter.',
      'Building a 3-Step Daily Skincare Routine: Pair gentle green tea cleansing with ceramide-rich hydration for humid climates.',
    ],
  },
  support: {
    title: 'Customer Support Center',
    subtitle: 'Dedicated Support · +880 1234 567890',
    body: [
      'Our Dhaka support desk operates Saturday through Thursday, 9:00 AM – 9:00 PM BST for order tracking, warranty claims, and product guidance.',
      'Call +880 1234 567890 or email info@karomi.com with your Order ID (#KR-XXXX) for priority assistance.',
    ],
  },
  contact: {
    title: 'Contact Karomi Group',
    subtitle: 'Dhaka, Bangladesh',
    body: [
      'Phone Hotline: +880 1234 567890',
      'Email: info@karomi.com',
      'Corporate Office: Gulshan-2, Dhaka 1212, Bangladesh.',
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Quick answers about shopping with Karomi',
    body: [
      'Are all Karomi products 100% genuine? Yes — every item ships directly from official Karomi Group inventory with warranty coverage.',
      'Do you offer Cash on Delivery? Yes, nationwide Cash on Delivery, bKash, Nagad, and Card payments are supported.',
      'How do I unlock Free Shipping? Orders of ৳1000 or more automatically receive Free Shipping anywhere in Bangladesh.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    subtitle: 'Fast Delivery Across Bangladesh',
    body: [
      'Free Shipping applies automatically on all orders over ৳1000.',
      'Inside Dhaka delivery takes 24–48 hours (৳60 flat rate below ৳1000). Outside Dhaka delivery takes 2–4 business days (৳120 flat rate below ৳1000).',
    ],
  },
  returns: {
    title: 'Easy Return Policy',
    subtitle: '7-Day Hassle-Free Replacement',
    body: [
      'If you receive a damaged, defective, or incorrect product, request an exchange or full refund within 7 days of delivery.',
      'Simply keep the original packaging intact and reach out to info@karomi.com or +880 1234 567890.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Your Data & Checkout Security',
    body: [
      'Karomi Group collects only the contact and shipping details required to fulfill and deliver your orders safely.',
      'We never sell or share customer phone numbers or email addresses with third-party marketers.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Karomi Group Storefront Terms',
    body: [
      'All prices are listed in Bangladeshi Taka (৳) inclusive of applicable retail taxes.',
      'Active promotional codes apply to eligible cart items at checkout prior to order confirmation.',
    ],
  },
};

interface InfoModalProps {
  topic: InfoModalTopic | null;
  siteSettings?: SiteSettings;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  topic,
  siteSettings = DEFAULT_SITE_SETTINGS,
  onClose,
}) => {
  if (!topic) return null;
  const base = INFO_CONTENT[topic];
  const content =
    topic === 'contact'
      ? {
          ...base,
          subtitle: siteSettings.address,
          body: [
            `Phone Hotline: ${siteSettings.phone}`,
            `Email: ${siteSettings.email}`,
            `Office Address: ${siteSettings.address}`,
          ],
        }
      : topic === 'support'
      ? {
          ...base,
          subtitle: `Dedicated Support · ${siteSettings.phone}`,
        }
      : topic === 'shipping'
      ? {
          ...base,
          body: [
            `Free Shipping applies automatically on all orders over ৳${siteSettings.freeShippingThreshold}.`,
            `Inside Dhaka delivery takes 24–48 hours (৳${siteSettings.dhakaShippingFee} flat rate below ৳${siteSettings.freeShippingThreshold}). Outside Dhaka delivery takes 2–4 business days (৳${siteSettings.outsideDhakaShippingFee} flat rate below ৳${siteSettings.freeShippingThreshold}).`,
          ],
        }
      : base;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade-slide relative">
        <div className="bg-gradient-to-r from-[#0A2259] to-[#0052CC] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-display font-extrabold text-lg">{content.title}</h3>
            <p className="text-xs text-sky-100">{content.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3 text-sm text-slate-700 leading-relaxed">
          {content.body.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>

        <div className="px-6 pb-5 flex items-center justify-between gap-4">
          <KaromiLogo
            variant="header"
            src={siteSettings.logoUrl}
            alt={siteSettings.storeName}
            className="h-7 w-auto"
          />
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#0A2259] hover:bg-[#0052CC] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Website Newsletter Popup Modal                                          */
/* -------------------------------------------------------------------------- */
interface NewsletterPopupProps {
  siteSettings: SiteSettings;
  disabled?: boolean;
  previewNonce?: number;
  onSubscribe: (email: string) => void;
}

export const NewsletterPopup: React.FC<NewsletterPopupProps> = ({
  siteSettings,
  disabled = false,
  previewNonce = 0,
  onSubscribe,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const popupVersion = siteSettings.popupVersion ?? 1;
  const frequency = siteSettings.popupFrequency ?? 'every-visit';
  const dismissKey = `karomi_popup_dismissed_v${popupVersion}`;

  useEffect(() => {
    setDismissedThisVisit(false);
  }, [popupVersion]);

  useEffect(() => {
    if (previewNonce > 0) {
      setSubmitted(false);
      setError('');
      setIsOpen(true);
    }
  }, [previewNonce]);

  useEffect(() => {
    if (disabled || siteSettings.popupEnabled === false) return;

    if (frequency === 'once') {
      let dismissed = false;
      try {
        dismissed = Boolean(window.localStorage.getItem(dismissKey));
      } catch {
        dismissed = false;
      }
      if (dismissed) return;
    } else if (dismissedThisVisit) {
      return;
    }

    const delayMs = Math.max(0, Math.min(30, siteSettings.popupDelaySeconds ?? 2)) * 1000;
    const t = window.setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => window.clearTimeout(t);
  }, [
    disabled,
    siteSettings.popupEnabled,
    siteSettings.popupDelaySeconds,
    frequency,
    dismissedThisVisit,
    dismissKey,
  ]);

  const handleDismiss = () => {
    setIsOpen(false);
    if (disabled) return;
    setDismissedThisVisit(true);
    if (frequency === 'once') {
      try {
        window.localStorage.setItem(dismissKey, 'true');
      } catch {
        // Ignore
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
    onSubscribe(trimmed);
    if (!disabled) {
      setDismissedThisVisit(true);
      if (frequency === 'once') {
        try {
          window.localStorage.setItem(dismissKey, 'true');
        } catch {
          // Ignore
        }
      }
    }
    window.setTimeout(() => {
      setIsOpen(false);
    }, 2400);
  };

  if (!isOpen) return null;
  if (!disabled && siteSettings.popupEnabled === false) return null;

  const backdropColor = siteSettings.popupBgColor || '#0A2259';
  const cardColor = siteSettings.popupCardColor || '#70201A';
  const imageFit = siteSettings.popupImageFit ?? 'contain';
  const badgeText = siteSettings.popupDiscountBadge ?? '';
  const headlineText = siteSettings.popupHeadline ?? '';
  const subtitleText = siteSettings.popupSubtitle ?? '';
  const ctaText = siteSettings.popupCtaLabel ?? 'SUBSCRIBE';
  const footerText = siteSettings.popupFooterText ?? '';
  const bannerImg = siteSettings.popupImage || '';
  const hasOverlayText = Boolean(badgeText.trim() || headlineText.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-sm overflow-y-auto"
      style={{ backgroundColor: `${backdropColor}CC` }}
      role="dialog"
      aria-modal="true"
      aria-label="Newsletter Subscription"
    >
      <div
        className="rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade-slide relative border border-white/20 my-auto"
        style={{ backgroundColor: cardColor }}
      >
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close popup"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#0A2259] flex items-center justify-center transition-colors z-30 cursor-pointer shadow-md"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Image Banner (only rendered when configured) */}
        {bannerImg ? (
          <div
            className={`relative w-full overflow-hidden ${
              imageFit === 'cover' ? 'h-[220px] sm:h-[260px] bg-slate-900' : 'bg-white'
            }`}
          >
            <img
              src={bannerImg}
              alt="Newsletter Banner"
              referrerPolicy="no-referrer"
              className={
                imageFit === 'cover'
                  ? 'w-full h-full object-cover object-center'
                  : 'w-full h-auto max-h-[300px] object-contain mx-auto block'
              }
            />
            {hasOverlayText && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-4 sm:p-5 pointer-events-none">
                <div>
                  {badgeText.trim() && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#0A2259] text-[10px] font-extrabold tracking-wider uppercase mb-1">
                      {badgeText}
                    </span>
                  )}
                  {headlineText.trim() && (
                    <h2 className="font-display font-black text-xl sm:text-2xl text-white tracking-wide uppercase drop-shadow-md leading-tight">
                      {headlineText}
                    </h2>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          hasOverlayText && (
            <div className="px-5 pt-6 pb-2 pr-12">
              {badgeText.trim() && (
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#0A2259] text-[10px] font-extrabold tracking-wider uppercase mb-1.5">
                  {badgeText}
                </span>
              )}
              {headlineText.trim() && (
                <h2 className="font-display font-black text-xl sm:text-2xl text-white tracking-wide uppercase leading-tight">
                  {headlineText}
                </h2>
              )}
            </div>
          )
        )}

        {/* Bottom Form Container */}
        <div className="p-5 sm:p-6 space-y-3.5" style={{ backgroundColor: cardColor }}>
          {subtitleText.trim() && (
            <p className="text-xs sm:text-sm font-bold text-white text-center leading-snug">
              {subtitleText}
            </p>
          )}

          {submitted ? (
            <div className="bg-emerald-950/80 border border-emerald-400/50 rounded-xl p-4 text-center space-y-1.5">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="font-display font-extrabold text-sm text-white">
                You're Subscribed Successfully!
              </p>
              <p className="text-xs text-emerald-200">
                Check your inbox for your welcome voucher code.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-8">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="ENTER YOUR EMAIL ID"
                    className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl bg-white text-xs sm:text-sm font-semibold text-[#0A2259] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <button
                    type="submit"
                    className="w-full h-full py-2.5 sm:py-3 px-4 rounded-xl bg-[#FACC15] hover:bg-[#FDE047] text-[#0A2259] text-xs sm:text-sm font-extrabold transition-all shadow-md cursor-pointer whitespace-nowrap"
                  >
                    {ctaText || 'SUBSCRIBE'}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-[11px] font-semibold text-amber-300 text-center">{error}</p>
              )}
            </form>
          )}

          {footerText.trim() && (
            <p className="text-[10px] sm:text-[11px] font-bold text-white/80 text-center uppercase tracking-wider">
              {footerText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
