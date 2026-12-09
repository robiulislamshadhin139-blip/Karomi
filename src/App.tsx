import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  BRANDS as DEFAULT_BRANDS,
  PRODUCTS as DEFAULT_PRODUCTS,
  HERO_SLIDES,
  DEFAULT_PROMO_BANNER,
  DEFAULT_SECTION_VISIBILITY,
  DEFAULT_PROMO_CODES,
  DEFAULT_SITE_SETTINGS,
  BrandId,
  BrandInfo,
  HeroSlide,
  PageId,
  Product,
  CartItem,
  OrderRecord,
  PromoBannerConfig,
  PromoCodeRule,
  SectionVisibility,
  SiteSettings,
} from './data/catalog';
import { Header, InfoModalTopic } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { BrandsStrip } from './components/BrandsStrip';
import { ProductGrid } from './components/ProductGrid';
import { TrustAndCommunity } from './components/TrustAndCommunity';
import { DivisionPage } from './components/DivisionPage';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { MobileBottomNav, MobileTab } from './components/MobileBottomNav';
import {
  ProductQuickViewModal,
  CartDrawer,
  CheckoutModal,
  WishlistDrawer,
  AccountModal,
  InfoModal,
} from './components/DrawersAndModals';

const STORAGE_KEYS = {
  cart: 'karomi_cart_v1',
  wishlist: 'karomi_wishlist_v1',
  orders: 'karomi_orders_v1',
  products: 'karomi_cms_products_v1',
  brands: 'karomi_cms_brands_v1',
  hero: 'karomi_cms_hero_v1',
  promoBanner: 'karomi_cms_promo_banner_v1',
  visibility: 'karomi_cms_visibility_v1',
  promoCodes: 'karomi_cms_promo_codes_v1',
  siteSettings: 'karomi_cms_settings_v1',
  subscribers: 'karomi_cms_subscribers_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function getPageFromHash(brandsList: BrandInfo[]): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase().trim();
  if (hash === 'admin') return 'admin';
  const matched = brandsList.find((b) => b.slug === hash || b.id === hash);
  return matched ? matched.id : 'home';
}

function getHashForPage(page: PageId, brandsList: BrandInfo[]): string {
  if (page === 'home') return '#/';
  if (page === 'admin') return '#/admin';
  const brand = brandsList.find((b) => b.id === page);
  return brand ? `#/${brand.slug}` : '#/';
}

export default function App() {
  // CMS-controlled Storefront Data
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.products, DEFAULT_PRODUCTS)
  );
  const [brands, setBrands] = useState<BrandInfo[]>(() =>
    readStorage(STORAGE_KEYS.brands, DEFAULT_BRANDS)
  );
  const [heroConfig, setHeroConfig] = useState<HeroSlide>(() => ({
    ...HERO_SLIDES[0],
    ...readStorage<Partial<HeroSlide>>(STORAGE_KEYS.hero, {}),
  }));
  const [promoBanner, setPromoBanner] = useState<PromoBannerConfig>(() => ({
    ...DEFAULT_PROMO_BANNER,
    ...readStorage<Partial<PromoBannerConfig>>(STORAGE_KEYS.promoBanner, {}),
  }));
  const [sectionVisibility, setSectionVisibility] = useState<SectionVisibility>(() => ({
    ...DEFAULT_SECTION_VISIBILITY,
    ...readStorage<Partial<SectionVisibility>>(STORAGE_KEYS.visibility, {}),
  }));
  const [promoCodes, setPromoCodes] = useState<PromoCodeRule[]>(() =>
    readStorage(STORAGE_KEYS.promoCodes, DEFAULT_PROMO_CODES)
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => ({
    ...DEFAULT_SITE_SETTINGS,
    ...readStorage<Partial<SiteSettings>>(STORAGE_KEYS.siteSettings, {}),
  }));
  const [subscribers, setSubscribers] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.subscribers, [])
  );

  // Page & Shopping State
  const [activePage, setActivePage] = useState<PageId>(() =>
    getPageFromHash(readStorage(STORAGE_KEYS.brands, DEFAULT_BRANDS))
  );
  const [selectedBrand, setSelectedBrand] = useState<BrandId | 'all'>('all');
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.wishlist, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage(STORAGE_KEYS.orders, [])
  );
  const [promoCode, setPromoCode] = useState('');

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [infoTopic, setInfoTopic] = useState<InfoModalTopic | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');
  const [toast, setToast] = useState<string | null>(null);

  // Sync browser hash navigation (Back / Forward)
  useEffect(() => {
    const onHashChange = () => {
      const next = getPageFromHash(brands);
      setActivePage(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [brands]);

  // Update browser tab title per page
  useEffect(() => {
    if (activePage === 'admin') {
      document.title = `Admin Control Center — ${siteSettings.storeName}`;
    } else if (activePage === 'home') {
      document.title = `${siteSettings.storeName} — One Brand, Many Solutions`;
    } else {
      const brand = brands.find((b) => b.id === activePage);
      document.title = brand
        ? `${brand.navLabel} — ${siteSettings.storeName}`
        : siteSettings.storeName;
    }
  }, [activePage, brands, siteSettings.storeName]);

  // Persist all CMS + Shopper state
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.brands, brands), [brands]);
  useEffect(() => writeStorage(STORAGE_KEYS.hero, heroConfig), [heroConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.promoBanner, promoBanner), [promoBanner]);
  useEffect(() => writeStorage(STORAGE_KEYS.visibility, sectionVisibility), [sectionVisibility]);
  useEffect(() => writeStorage(STORAGE_KEYS.promoCodes, promoCodes), [promoCodes]);
  useEffect(() => writeStorage(STORAGE_KEYS.siteSettings, siteSettings), [siteSettings]);
  useEffect(() => writeStorage(STORAGE_KEYS.subscribers, subscribers), [subscribers]);

  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigateToPage = useCallback(
    (page: PageId, scrollTargetId?: string) => {
      setActivePage(page);
      setSelectedBrand('all');
      if (page === 'home') {
        setMobileTab('home');
      } else if (page !== 'admin') {
        setMobileTab('categories');
      }

      const targetHash = getHashForPage(page, brands);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }

      if (scrollTargetId) {
        window.setTimeout(() => {
          const el = document.getElementById(scrollTargetId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [brands]
  );

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brandLabel.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (selectedBrand !== 'all') {
      return products.filter((p) => p.brand === selectedBrand);
    }
    if (showAllProducts) {
      return products;
    }
    return products.filter((p) => p.featured);
  }, [products, searchQuery, selectedBrand, showAllProducts]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleOpenHotDeals = () => {
    setShowAllProducts(true);
    setSearchQuery('');
    navigateToPage('home', 'featured-products');
  };

  const handleExploreFromHero = (brand: BrandId | 'all') => {
    if (brand === 'all') {
      const el = document.getElementById('our-brands');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigateToPage(brand);
    }
  };

  const handleAddToCart = (product: Product, variant?: string, quantity = 1) => {
    if (!product.inStock) {
      showToast(`${product.name} is currently out of stock`);
      return;
    }
    const chosenVariant = variant || product.variants[0] || 'Standard';
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.variant === chosenVariant
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { productId: product.id, variant: chosenVariant, quantity }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const handleBuyNow = (product: Product, variant: string, quantity: number) => {
    if (!product.inStock) {
      showToast(`${product.name} is currently out of stock`);
      return;
    }
    handleAddToCart(product, variant, quantity);
    setQuickViewProduct(null);
    setCheckoutOpen(true);
  };

  const handleUpdateQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return next;
    });
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode('');
  };

  const handleSubscribeEmail = (email: string) => {
    setSubscribers((prev) => (prev.includes(email) ? prev : [email, ...prev]));
    showToast('Subscribed to Karomi newsletter');
  };

  const handleResetAllDefaults = () => {
    setProducts(DEFAULT_PRODUCTS);
    setBrands(DEFAULT_BRANDS);
    setHeroConfig(HERO_SLIDES[0]);
    setPromoBanner(DEFAULT_PROMO_BANNER);
    setSectionVisibility(DEFAULT_SECTION_VISIBILITY);
    setPromoCodes(DEFAULT_PROMO_CODES);
    setSiteSettings(DEFAULT_SITE_SETTINGS);
  };

  const handleImportAll = (payload: Record<string, unknown>): boolean => {
    try {
      if (Array.isArray(payload.products)) setProducts(payload.products as Product[]);
      if (Array.isArray(payload.brands)) setBrands(payload.brands as BrandInfo[]);
      if (payload.heroConfig && typeof payload.heroConfig === 'object') {
        setHeroConfig(payload.heroConfig as HeroSlide);
      }
      if (payload.promoBanner && typeof payload.promoBanner === 'object') {
        setPromoBanner(payload.promoBanner as PromoBannerConfig);
      }
      if (payload.sectionVisibility && typeof payload.sectionVisibility === 'object') {
        setSectionVisibility(payload.sectionVisibility as SectionVisibility);
      }
      if (Array.isArray(payload.promoCodes)) {
        setPromoCodes(payload.promoCodes as PromoCodeRule[]);
      }
      if (payload.siteSettings && typeof payload.siteSettings === 'object') {
        setSiteSettings(payload.siteSettings as SiteSettings);
      }
      if (Array.isArray(payload.orders)) setOrders(payload.orders as OrderRecord[]);
      if (Array.isArray(payload.subscribers)) {
        setSubscribers(payload.subscribers as string[]);
      }
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F9FE] text-[#0A2259]">
      <Header
        brands={brands}
        siteSettings={siteSettings}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => {
          if (activePage !== 'home') {
            navigateToPage('home', 'featured-products');
          } else {
            const el = document.getElementById('featured-products');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
        activePage={activePage}
        onNavigatePage={(page) => navigateToPage(page)}
        onOpenHotDeals={handleOpenHotDeals}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={(open) =>
          setMobileMenuOpen((prev) => (typeof open === 'boolean' ? open : !prev))
        }
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenInfoModal={setInfoTopic}
        onSelectProduct={(p) => setQuickViewProduct(p)}
        allProducts={products}
      />

      <main className="flex-1">
        {activePage === 'admin' ? (
          <AdminPanel
            products={products}
            brands={brands}
            heroConfig={heroConfig}
            promoBanner={promoBanner}
            sectionVisibility={sectionVisibility}
            promoCodes={promoCodes}
            siteSettings={siteSettings}
            orders={orders}
            subscribers={subscribers}
            onUpdateProducts={setProducts}
            onUpdateBrands={setBrands}
            onUpdateHero={setHeroConfig}
            onUpdatePromoBanner={setPromoBanner}
            onUpdateVisibility={setSectionVisibility}
            onUpdatePromoCodes={setPromoCodes}
            onUpdateSiteSettings={setSiteSettings}
            onUpdateOrders={setOrders}
            onResetAllDefaults={handleResetAllDefaults}
            onImportAll={handleImportAll}
            onExitAdmin={() => navigateToPage('home')}
            onNotify={showToast}
          />
        ) : activePage === 'home' ? (
          <>
            {sectionVisibility.hero && (
              <HeroSection hero={heroConfig} onExploreBrand={handleExploreFromHero} />
            )}

            {sectionVisibility.brands && (
              <BrandsStrip
                brands={brands}
                siteSettings={siteSettings}
                onOpenDivision={(brand) => navigateToPage(brand)}
                onExploreAllProducts={() => {
                  setShowAllProducts(true);
                  const el = document.getElementById('featured-products');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              />
            )}

            {sectionVisibility.featuredProducts && (
              <ProductGrid
                brands={brands}
                products={visibleProducts}
                selectedBrand={selectedBrand}
                showAllProducts={showAllProducts}
                searchQuery={searchQuery}
                wishlistIds={wishlist}
                onSelectBrand={setSelectedBrand}
                onToggleShowAll={() => {
                  if (selectedBrand !== 'all') {
                    setSelectedBrand('all');
                    setShowAllProducts(false);
                  } else {
                    setShowAllProducts((v) => !v);
                  }
                }}
                onClearSearch={() => setSearchQuery('')}
                onQuickView={(p) => setQuickViewProduct(p)}
                onAddToCart={(p) => handleAddToCart(p)}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            <TrustAndCommunity
              promoBanner={promoBanner}
              siteSettings={siteSettings}
              showPromoBanner={sectionVisibility.promoBanner}
              showTrustAndCommunity={sectionVisibility.trustAndCommunity}
              onSubscribeEmail={handleSubscribeEmail}
              onShopPromo={handleOpenHotDeals}
            />
          </>
        ) : (
          <DivisionPage
            divisionId={activePage}
            brands={brands}
            freeShippingThreshold={siteSettings.freeShippingThreshold}
            products={products}
            wishlistIds={wishlist}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            onNavigatePage={(page) => navigateToPage(page)}
            onQuickView={(p) => setQuickViewProduct(p)}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
          />
        )}
      </main>

      <Footer
        brands={brands}
        siteSettings={siteSettings}
        onNavigatePage={(page) => navigateToPage(page)}
        onOpenInfoModal={setInfoTopic}
      />

      <MobileBottomNav
        activeTab={mobileTab}
        wishlistCount={wishlist.length}
        onSelectTab={(tab) => {
          setMobileTab(tab);
          if (tab === 'home') {
            setMobileMenuOpen(false);
            navigateToPage('home');
          } else if (tab === 'categories') {
            setMobileMenuOpen(false);
            navigateToPage('home', 'our-brands');
          } else if (tab === 'wishlist') {
            setWishlistOpen(true);
          } else if (tab === 'account') {
            setAccountOpen(true);
          } else if (tab === 'more') {
            setMobileMenuOpen(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      {/* Interactive Drawers & Modals */}
      <ProductQuickViewModal
        product={quickViewProduct}
        isWished={quickViewProduct ? wishlist.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onToggleWishlist={handleToggleWishlist}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        products={products}
        promoCode={promoCode}
        promoCodes={promoCodes}
        siteSettings={siteSettings}
        onPromoChange={setPromoCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        items={cart}
        products={products}
        promoCode={promoCode}
        promoCodes={promoCodes}
        siteSettings={siteSettings}
        onClose={() => setCheckoutOpen(false)}
        onPlaceOrder={handlePlaceOrder}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        wishlistIds={wishlist}
        products={products}
        onClose={() => setWishlistOpen(false)}
        onMoveToCart={(p) => {
          handleAddToCart(p);
          setWishlist((prev) => prev.filter((id) => id !== p.id));
        }}
        onRemove={(id) => handleToggleWishlist(id)}
      />

      <AccountModal
        isOpen={accountOpen}
        orders={orders}
        onClose={() => setAccountOpen(false)}
      />

      <InfoModal
        topic={infoTopic}
        siteSettings={siteSettings}
        onClose={() => setInfoTopic(null)}
      />

      {/* Lightweight Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-5 right-4 sm:right-5 z-50 bg-[#0A2259] text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold animate-fade-slide"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
