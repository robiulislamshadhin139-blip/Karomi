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
} from 'lucide-react';
import {
  Product,
  CartItem,
  OrderRecord,
  PromoCodeRule,
  SiteSettings,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_PROMO_CODES,
} from '../data/catalog';
import { InfoModalTopic } from './Header';
import { KaromiLogo } from './KaromiLogo';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden animate-fade-slide relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A2259] flex items-center justify-center transition-colors z-10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Image */}
          <div className="md:col-span-5 bg-[#F6F9FE] p-6 flex flex-col items-center justify-center relative">
            {product.discountPercent > 0 && (
              <span className="absolute top-3.5 left-3.5 px-2.5 py-0.5 rounded-full bg-[#0052CC] text-white text-xs font-bold tabular-nums">
                -{product.discountPercent}% OFF
              </span>
            )}
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full max-h-60 object-contain"
            />
          </div>

          {/* Right Purchase Module */}
          <div className="md:col-span-7 p-6 flex flex-col">
            <div className="text-xs font-bold uppercase tracking-wider text-[#0052CC]">
              {product.brandLabel} · {product.category}
            </div>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#0A2259] mt-1">
              {product.name}
            </h3>

            <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-600">
              <span className="flex items-center gap-1 font-bold text-[#0A2259]">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewsLabel} verified reviews)</span>
              <span>·</span>
              <span className="text-emerald-700 font-semibold">In Stock</span>
            </div>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="font-display font-extrabold text-2xl text-[#F97316] tabular-nums">
                ৳{product.price}
              </span>
              <span className="text-sm text-slate-400 line-through tabular-nums">
                ৳{product.originalPrice}
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                Save ৳{product.originalPrice - product.price}
              </span>
            </div>

            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              {product.description}
            </p>

            <ul className="mt-3 space-y-1 text-xs text-slate-600">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0052CC] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            {/* Variant Picker */}
            <div className="mt-4">
              <p className="text-xs font-bold text-[#0A2259] mb-1.5">Select Option:</p>
              <div className="flex flex-wrap gap-1.5">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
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

            {/* Quantity + Actions */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
              <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#0A2259] hover:bg-slate-200/70 rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-bold tabular-nums text-[#0A2259]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-2 text-[#0A2259] hover:bg-slate-200/70 rounded-r-lg cursor-pointer"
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
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#EBF2FF] hover:bg-[#0052CC] text-[#0052CC] hover:text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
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
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 object-contain rounded-lg bg-[#F8FAFD] p-1 shrink-0"
                />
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
                placeholder="Promo code (e.g. KAROMI10)"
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

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white font-display font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              Proceed to Checkout · ৳{afterDiscount}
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
  onClose,
  onPlaceOrder,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState<'dhaka' | 'outside'>('dhaka');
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
  const shipping =
    afterDiscount >= freeThreshold
      ? 0
      : area === 'dhaka'
      ? siteSettings.dhakaShippingFee
      : siteSettings.outsideDhakaShippingFee;
  const total = afterDiscount + shipping;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Please complete your full name, phone number, and delivery address.');
      return;
    }

    const newOrder: OrderRecord = {
      id: `KR-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      customerName: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      area,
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
      status: 'Confirmed — Preparing Shipment',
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
            <KaromiLogo variant="header" className="h-9 w-auto mx-auto mb-3" />
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-display font-extrabold text-xl text-[#0A2259]">
              Order #{confirmedOrder.id} Confirmed
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {confirmedOrder.status}. Thank you for shopping with Karomi Group!
            </p>

            <div className="mt-5 bg-[#F6F9FE] border border-[#DCE6F5] rounded-xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Customer</span>
                <span className="font-bold text-[#0A2259]">{confirmedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone</span>
                <span className="font-semibold text-[#0A2259] tabular-nums">{confirmedOrder.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Delivery Address</span>
                <span className="font-semibold text-[#0A2259] text-right max-w-[60%]">
                  {confirmedOrder.address}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-extrabold text-[#F97316]">
                <span>Total Paid ({confirmedOrder.paymentMethod.toUpperCase()})</span>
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
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <h3 className="font-display font-extrabold text-xl text-[#0A2259]">
                Express Checkout
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Fast Cash on Delivery &amp; digital checkout across Bangladesh.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0A2259] mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tanvir Rahman"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0A2259] mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0A2259] mb-1">Delivery Zone</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setArea('dhaka')}
                  className={`px-3 py-2 rounded-lg text-xs font-bold border text-left cursor-pointer ${
                    area === 'dhaka'
                      ? 'border-[#0052CC] bg-[#EBF2FF] text-[#0052CC]'
                      : 'border-slate-200 text-[#0A2259]'
                  }`}
                >
                  Inside Dhaka ({afterDiscount >= freeThreshold ? 'Free' : `৳${siteSettings.dhakaShippingFee}`})
                </button>
                <button
                  type="button"
                  onClick={() => setArea('outside')}
                  className={`px-3 py-2 rounded-lg text-xs font-bold border text-left cursor-pointer ${
                    area === 'outside'
                      ? 'border-[#0052CC] bg-[#EBF2FF] text-[#0052CC]'
                      : 'border-slate-200 text-[#0A2259]'
                  }`}
                >
                  Outside Dhaka ({afterDiscount >= freeThreshold ? 'Free' : `৳${siteSettings.outsideDhakaShippingFee}`})
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0A2259] mb-1">Full Address</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, District..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
              />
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
                <span>Delivery Fee</span>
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
                <img
                  src={p.image}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain rounded-lg bg-[#F8FAFD] p-1 shrink-0"
                />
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
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, orders, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account and Orders"
    >
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade-slide relative">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#0052CC]" />
            <h3 className="font-display font-extrabold text-lg text-[#0A2259]">
              My Account &amp; Orders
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

        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-8">
              <ShieldCheck className="w-10 h-10 text-[#0052CC] mx-auto mb-2 opacity-75" />
              <p className="font-display font-bold text-[#0A2259]">No orders placed yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Once you complete a checkout, your order receipt and tracking status will appear here.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="border border-[#DCE6F5] rounded-xl p-4 bg-[#F8FAFE] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-extrabold text-[#0A2259]">
                    Order #{order.id}
                  </span>
                  <span className="text-slate-500">{order.createdAt}</span>
                </div>
                <p className="text-xs font-semibold text-emerald-700">{order.status}</p>
                <div className="text-xs text-slate-600 space-y-1">
                  {order.items.map((item) => (
                    <div key={`${item.productId}-${item.variant}`} className="flex justify-between">
                      <span>
                        {item.name} ({item.variant}) × {item.quantity}
                      </span>
                      <span className="font-semibold tabular-nums">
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
            ))
          )}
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
      'Promotional codes such as KAROMI10 apply to eligible cart items at checkout prior to order confirmation.',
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
