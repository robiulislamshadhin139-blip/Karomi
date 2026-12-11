import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  BRANDS as DEFAULT_BRANDS,
  PRODUCTS as DEFAULT_PRODUCTS,
  HERO_SLIDES,
  DEFAULT_PROMO_BANNER,
  DEFAULT_SECTION_VISIBILITY,
  DEFAULT_PROMO_CODES,
  DEFAULT_SITE_SETTINGS,
  LEGACY_DEFAULT_PRODUCT_IDS,
  LEGACY_DEFAULT_PROMO_CODES,
  BrandId,
  BrandInfo,
  CustomerProfile,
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
import { isDeliveryProfileComplete } from './data/bdLocations';
import {
  auth,
  signInWithGoogle,
  logoutFirebaseUser,
  testFirestoreConnection,
  clearAdminBearerToken,
} from './lib/firebase';
import {
  FirebaseSyncState,
  StorefrontConfigDoc,
  subscribeStorefrontConfig,
  subscribeProducts,
  subscribeOrders,
  subscribeUserOrders,
  subscribeSubscribers,
  saveStorefrontConfig,
  seedFullCatalogToFirebase,
  resetCatalogInFirebase,
  syncProductDiffToFirebase,
  createOrderInFirebase,
  syncOrderDiffToFirebase,
  saveSubscriberToFirebase,
  syncCustomerLoginToFirebase,
  saveCustomerProfileDetails,
} from './lib/firestoreSync';
import { deleteCloudinaryImagesByUrls } from './utils/cloudinary';
import { stripDangerousKeys } from './utils/urlSecurity';
import { Header, InfoModalTopic } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { BrandsStrip } from './components/BrandsStrip';
import { ProductGrid } from './components/ProductGrid';
import { TrustAndCommunity } from './components/TrustAndCommunity';
import { DivisionPage } from './components/DivisionPage';
import { PromoPage } from './components/PromoPage';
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
  NewsletterPopup,
} from './components/DrawersAndModals';
import { AdminLoginModal } from './components/AdminLoginModal';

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
  if (hash === 'admin') return 'home';
  if (hash === 'promo' || hash === 'offers' || hash === 'promo-page') return 'promo-page';
  const matched = brandsList.find((b) => b.slug === hash || b.id === hash);
  return matched ? matched.id : 'home';
}

function getHashForPage(page: PageId, brandsList: BrandInfo[]): string {
  if (page === 'home') return '#/';
  if (page === 'admin') return '#/admin';
  if (page === 'promo-page') return '#/promo';
  const brand = brandsList.find((b) => b.id === page);
  return brand ? `#/${brand.slug}` : '#/';
}

function collectConfigImageUrls(cfg: StorefrontConfigDoc): string[] {
  return [
    ...cfg.brands.map((b) => b.image),
    cfg.heroConfig.image,
    cfg.heroConfig.mobileImage || '',
    ...(cfg.heroConfig.extraBanners || []).map((s) => s.image),
    cfg.promoBanner.image,
    cfg.siteSettings.logoUrl,
    cfg.siteSettings.communityImage || '',
    cfg.siteSettings.popupImage || '',
  ].filter(Boolean);
}

const LEGACY_PRODUCT_ID_SET = new Set<string>(LEGACY_DEFAULT_PRODUCT_IDS);
const LEGACY_PROMO_CODE_SET = new Set<string>(LEGACY_DEFAULT_PROMO_CODES);

function scrubLegacySiteSettings(raw: Partial<SiteSettings>): {
  cleaned: Partial<SiteSettings>;
  changed: boolean;
} {
  let changed = false;
  const cleaned: Partial<SiteSettings> = { ...raw };

  const hadSampleImage =
    typeof cleaned.popupImage === 'string' &&
    cleaned.popupImage.includes('images.unsplash.com/photo-1521572267360');
  if (hadSampleImage) {
    cleaned.popupImage = '';
    changed = true;
  }
  if (cleaned.popupHeadline === 'WANT A FREE TEE?') {
    cleaned.popupHeadline = '';
    changed = true;
  }
  if (cleaned.popupDiscountBadge === 'WELCOME VOUCHER') {
    cleaned.popupDiscountBadge = '';
    changed = true;
  }
  if (cleaned.popupSubtitle === 'Join 5000+ People Who Got A Free TEE Absolutely FREE!') {
    cleaned.popupSubtitle = '';
    changed = true;
  }
  if (cleaned.popupTitle === 'Get ৳100 OFF Your First Order!') {
    cleaned.popupTitle = '';
    changed = true;
  }
  if (cleaned.popupFooterText === 'TERMS AND CONDITIONS APPLY, WE WONT SPAN YOUR EMAIL ID') {
    cleaned.popupFooterText = '';
    changed = true;
  }
  if (hadSampleImage && cleaned.popupEnabled === true) {
    cleaned.popupEnabled = false;
    changed = true;
  }

  return { cleaned, changed };
}

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function setFlag(key: string): void {
  try {
    window.localStorage.setItem(key, '1');
  } catch {
    // Ignore storage errors
  }
}

const PURGE_LOCAL_KEY = 'karomi_default_purge_local_v1';
const PURGE_FB_PRODUCTS_KEY = 'karomi_default_purge_fb_products_v1';
const PURGE_FB_CONFIG_KEY = 'karomi_default_purge_fb_config_v1';

export default function App() {
  // Clean any previously cached sample/default data from localStorage once while preserving custom items
  const localPurgeNeeded = useMemo(() => !readFlag(PURGE_LOCAL_KEY), []);

  // CMS-controlled Storefront Data
  const [products, setProducts] = useState<Product[]>(() => {
    const cached = readStorage(STORAGE_KEYS.products, DEFAULT_PRODUCTS);
    if (!readFlag(PURGE_LOCAL_KEY)) {
      return cached.filter((p) => !LEGACY_PRODUCT_ID_SET.has(p.id));
    }
    return cached;
  });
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
  const [promoCodes, setPromoCodes] = useState<PromoCodeRule[]>(() => {
    const cached = readStorage(STORAGE_KEYS.promoCodes, DEFAULT_PROMO_CODES);
    if (!readFlag(PURGE_LOCAL_KEY)) {
      return cached.filter((r) => !LEGACY_PROMO_CODE_SET.has(r.code.toUpperCase()));
    }
    return cached;
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    const cached = readStorage<Partial<SiteSettings>>(STORAGE_KEYS.siteSettings, {});
    const scrubbed = !readFlag(PURGE_LOCAL_KEY) ? scrubLegacySiteSettings(cached).cleaned : cached;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...scrubbed,
    };
  });
  const [subscribers, setSubscribers] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.subscribers, [])
  );

  useEffect(() => {
    if (localPurgeNeeded) {
      setFlag(PURGE_LOCAL_KEY);
    }
  }, [localPurgeNeeded]);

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
  const [accountEditOnOpen, setAccountEditOnOpen] = useState(false);
  const [infoTopic, setInfoTopic] = useState<InfoModalTopic | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');
  const [popupPreviewNonce, setPopupPreviewNonce] = useState(0);
  const [previewPopupSettings, setPreviewPopupSettings] = useState<SiteSettings | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<CustomerProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminVerified, setAdminVerified] = useState<boolean>(false);
  const [adminVerifiedEmail, setAdminVerifiedEmail] = useState<string>('');
  const [firebaseSyncState, setFirebaseSyncState] = useState<FirebaseSyncState>('connecting');
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  const adminVerifiedRef = useRef(adminVerified);
  adminVerifiedRef.current = adminVerified;
  const adminUsedPrimaryAuthRef = useRef(false);
  const loginToastRef = useRef(false);

  const lockAdminSession = useCallback(() => {
    adminVerifiedRef.current = false;
    clearAdminBearerToken();
    setAdminVerified(false);
    setAdminVerifiedEmail('');
    if (adminUsedPrimaryAuthRef.current) {
      adminUsedPrimaryAuthRef.current = false;
      void logoutFirebaseUser().catch(() => {});
    }
  }, []);
  const firebaseSeededRef = useRef(false);
  const configSyncTimerRef = useRef<number | null>(null);
  const latestConfigRef = useRef<StorefrontConfigDoc>({
    brands,
    heroConfig,
    promoBanner,
    sectionVisibility,
    promoCodes,
    siteSettings,
  });
  const latestProductsRef = useRef<Product[]>(products);
  const latestOrdersRef = useRef<OrderRecord[]>(orders);

  latestConfigRef.current = {
    brands,
    heroConfig,
    promoBanner,
    sectionVisibility,
    promoCodes,
    siteSettings,
  };
  latestProductsRef.current = products;
  latestOrdersRef.current = orders;

  // Listen to Firebase Auth state and create/sync the customer profile automatically
  useEffect(() => {
    let active = true;
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      if (!fbUser) {
        setCurrentUser(null);
        adminVerifiedRef.current = false;
        setAdminVerified(false);
        setAdminVerifiedEmail('');
        setActivePage((prev) => (prev === 'admin' ? 'home' : prev));
        return;
      }
      const profile = await syncCustomerLoginToFirebase({
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || '',
        photoURL: fbUser.photoURL || '',
      });
      if (!active) return;
      setCurrentUser(profile);
      setAuthError(null);
      if (loginToastRef.current) {
        loginToastRef.current = false;
        setToast(`Signed in as ${profile.displayName || profile.email}`);
      }
    });
    return () => {
      active = false;
      unsubAuth();
    };
  }, []);

  // Real-time Firebase Firestore synchronization for public storefront & products
  useEffect(() => {
    let active = true;

    testFirestoreConnection().then((status) => {
      if (!active) return;
      if (status === 'offline') {
        setFirebaseSyncState('error');
        setFirebaseError('Firestore database is still initializing or offline.');
      } else if (status === 'permission-denied') {
        setFirebaseSyncState('error');
        setFirebaseError('Missing or insufficient permissions in Firestore Rules.');
      }
    });

    const handleSyncError = (msg: string) => {
      if (!active) return;
      setFirebaseSyncState('error');
      setFirebaseError(msg);
    };

    const unsubConfig = subscribeStorefrontConfig((exists, data) => {
      if (!active) return;
      if (configSyncTimerRef.current !== null) return;
      if (exists && data) {
        firebaseSeededRef.current = true;
        setFirebaseSyncState('live');
        setFirebaseError(null);

        const shouldPurgeConfig = !readFlag(PURGE_FB_CONFIG_KEY);
        let configMutated = false;

        const nextBrands =
          Array.isArray(data.brands) && data.brands.length > 0 ? data.brands : DEFAULT_BRANDS;
        const nextHero = data.heroConfig ? { ...HERO_SLIDES[0], ...data.heroConfig } : HERO_SLIDES[0];
        const nextPromoBanner = data.promoBanner
          ? { ...DEFAULT_PROMO_BANNER, ...data.promoBanner }
          : DEFAULT_PROMO_BANNER;
        const nextVisibility = data.sectionVisibility
          ? { ...DEFAULT_SECTION_VISIBILITY, ...data.sectionVisibility }
          : DEFAULT_SECTION_VISIBILITY;

        let nextPromoCodes = Array.isArray(data.promoCodes) ? data.promoCodes : DEFAULT_PROMO_CODES;
        if (shouldPurgeConfig && Array.isArray(data.promoCodes)) {
          const filtered = data.promoCodes.filter(
            (r) => !LEGACY_PROMO_CODE_SET.has(r.code.toUpperCase())
          );
          if (filtered.length !== data.promoCodes.length) {
            nextPromoCodes = filtered;
            configMutated = true;
          }
        }

        let nextSettings: SiteSettings = data.siteSettings
          ? { ...DEFAULT_SITE_SETTINGS, ...data.siteSettings }
          : DEFAULT_SITE_SETTINGS;
        if (shouldPurgeConfig && data.siteSettings) {
          const { cleaned, changed } = scrubLegacySiteSettings(data.siteSettings);
          if (changed) {
            nextSettings = { ...DEFAULT_SITE_SETTINGS, ...cleaned };
            configMutated = true;
          }
        }

        if (shouldPurgeConfig) {
          setFlag(PURGE_FB_CONFIG_KEY);
          if (configMutated) {
            void saveStorefrontConfig({
              brands: nextBrands,
              heroConfig: nextHero,
              promoBanner: nextPromoBanner,
              sectionVisibility: nextVisibility,
              promoCodes: nextPromoCodes,
              siteSettings: nextSettings,
            }).catch(() => {});
          }
        }

        if (Array.isArray(data.brands) && data.brands.length > 0) {
          setBrands(nextBrands);
        }
        if (data.heroConfig) {
          setHeroConfig(nextHero);
        }
        if (data.promoBanner) {
          setPromoBanner(nextPromoBanner);
        }
        if (data.sectionVisibility) {
          setSectionVisibility(nextVisibility);
        }
        if (Array.isArray(data.promoCodes)) {
          setPromoCodes(nextPromoCodes);
        }
        if (data.siteSettings) {
          setSiteSettings(nextSettings);
        }
      } else {
        firebaseSeededRef.current = false;
        setFlag(PURGE_FB_CONFIG_KEY);
        setFirebaseSyncState((prev) => (prev === 'error' ? 'error' : 'needs-init'));
      }
    }, handleSyncError);

    const unsubProducts = subscribeProducts((remoteProducts) => {
      if (!active) return;
      if (!readFlag(PURGE_FB_PRODUCTS_KEY)) {
        setFlag(PURGE_FB_PRODUCTS_KEY);
        const cleaned = remoteProducts.filter((p) => !LEGACY_PRODUCT_ID_SET.has(p.id));
        if (cleaned.length !== remoteProducts.length) {
          setProducts(cleaned);
          void syncProductDiffToFirebase(remoteProducts, cleaned).catch(() => {});
          return;
        }
      }
      if (remoteProducts.length > 0 || firebaseSeededRef.current) {
        setProducts(remoteProducts);
      }
    }, handleSyncError);

    return () => {
      active = false;
      unsubConfig();
      unsubProducts();
      if (configSyncTimerRef.current) {
        window.clearTimeout(configSyncTimerRef.current);
      }
    };
  }, []);

  // Live orders & newsletter subscribers sync (all orders in Admin, or user-scoped orders when signed in)
  useEffect(() => {
    const isAdminActive = activePage === 'admin' && adminVerified;
    if (!isAdminActive && !currentUser) return;
    let active = true;

    const handleScopedError = (msg: string) => {
      if (!active) return;
      setFirebaseSyncState('error');
      setFirebaseError(msg);
    };

    const unsubOrders =
      isAdminActive
        ? subscribeOrders((remoteOrders) => {
            if (!active) return;
            if (remoteOrders.length > 0 || firebaseSeededRef.current) {
              setOrders(remoteOrders);
            }
          }, handleScopedError)
        : currentUser
        ? subscribeUserOrders(
            currentUser.uid,
            (remoteUserOrders) => {
              if (!active) return;
              if (remoteUserOrders.length > 0 || firebaseSeededRef.current) {
                setOrders((prev) => {
                  const otherOrders = prev.filter(
                    (o) => o.userId && o.userId !== currentUser.uid
                  );
                  return [...remoteUserOrders, ...otherOrders];
                });
              }
            },
            () => {
              // Keep cached user orders if Firestore rules temporarily block query
            }
          )
        : () => {};

    const unsubSubscribers =
      isAdminActive
        ? subscribeSubscribers((remoteSubs) => {
            if (!active) return;
            if (remoteSubs.length > 0 || firebaseSeededRef.current) {
              setSubscribers(remoteSubs);
            }
          }, handleScopedError)
        : () => {};

    return () => {
      active = false;
      unsubOrders();
      unsubSubscribers();
    };
  }, [activePage, adminVerified, currentUser]);

  // Prompt Admin Email/Password login if user opens #/admin directly on load
  useEffect(() => {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase().trim();
    if (hash === 'admin') {
      setAdminLoginOpen(true);
    }
  }, []);

  // Sync browser hash navigation (Back / Forward) and lock admin whenever leaving #/admin
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase().trim();
      if (hash === 'admin' && !adminVerifiedRef.current) {
        setActivePage('home');
        setAdminLoginOpen(true);
        return;
      }
      if (hash === 'admin' && adminVerifiedRef.current) {
        setActivePage('admin');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (adminVerifiedRef.current) {
        lockAdminSession();
      }
      const next = getPageFromHash(brands);
      setActivePage(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [brands, lockAdminSession]);

  // Update browser tab title per page
  useEffect(() => {
    if (activePage === 'admin' && adminVerified) {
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

  // Persist local cache & shopper state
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

  const scheduleCloudinaryCleanup = useCallback((candidateUrls: string[]) => {
    if (candidateUrls.length === 0) return;
    queueMicrotask(() => {
      const stillInUse = [
        ...latestProductsRef.current.map((p) => p.image),
        ...collectConfigImageUrls(latestConfigRef.current),
      ];
      void deleteCloudinaryImagesByUrls(candidateUrls, stillInUse);
    });
  }, []);

  const scheduleStorefrontSync = useCallback(
    (nextPartial: Partial<StorefrontConfigDoc>, immediate = false) => {
      const prevUrls = collectConfigImageUrls(latestConfigRef.current);
      const merged: StorefrontConfigDoc = {
        ...latestConfigRef.current,
        ...nextPartial,
      };
      latestConfigRef.current = merged;
      scheduleCloudinaryCleanup(prevUrls);

      if (configSyncTimerRef.current) {
        window.clearTimeout(configSyncTimerRef.current);
        configSyncTimerRef.current = null;
      }

      const runSync = async () => {
        configSyncTimerRef.current = null;
        try {
          if (!firebaseSeededRef.current) {
            await seedFullCatalogToFirebase(latestConfigRef.current, latestProductsRef.current);
            firebaseSeededRef.current = true;
          } else {
            await saveStorefrontConfig(latestConfigRef.current);
          }
          setFirebaseSyncState('live');
          setFirebaseError(null);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Firebase sync failed';
          setFirebaseSyncState('error');
          setFirebaseError(msg);
        }
      };

      if (immediate) {
        void runSync();
      } else {
        configSyncTimerRef.current = window.setTimeout(runSync, 150);
      }
    },
    [scheduleCloudinaryCleanup]
  );

  const handleSyncToFirebaseNow = useCallback(async () => {
    try {
      await seedFullCatalogToFirebase(latestConfigRef.current, latestProductsRef.current);
      firebaseSeededRef.current = true;
      setFirebaseSyncState('live');
      setFirebaseError(null);
      showToast('All store data synced to Firebase live!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Firebase sync failed';
      setFirebaseSyncState('error');
      setFirebaseError(msg);
      showToast('Could not write to Firebase — check Firestore rules.');
    }
  }, []);

  const navigateToPage = useCallback(
    (page: PageId, scrollTargetId?: string) => {
      if (page === 'admin' && !adminVerifiedRef.current) {
        setAdminLoginOpen(true);
        return;
      }

      if (page !== 'admin' && adminVerifiedRef.current) {
        lockAdminSession();
      }

      const targetHash = getHashForPage(page, brands);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }

      setActivePage(page);
      setSelectedBrand('all');
      if (page === 'home') {
        setMobileTab('home');
      } else if (page !== 'admin') {
        setMobileTab('categories');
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
    [brands, lockAdminSession]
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

  const accountOrders = useMemo(() => {
    if (!currentUser) return [];
    const emailLower = currentUser.email.toLowerCase();
    return orders.filter(
      (o) =>
        o.userId === currentUser.uid ||
        (emailLower && o.customerEmail?.toLowerCase() === emailLower)
    );
  }, [orders, currentUser]);

  const handleGoogleLogin = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    loginToastRef.current = true;
    try {
      await signInWithGoogle();
    } catch (err) {
      loginToastRef.current = false;
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await logoutFirebaseUser();
      setCurrentUser(null);
      adminVerifiedRef.current = false;
      setAdminVerified(false);
      setAdminVerifiedEmail('');
      setActivePage((prev) => (prev === 'admin' ? 'home' : prev));
      showToast('Signed out of your account');
    } catch {
      showToast('Could not sign out right now');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleSaveProfile = useCallback(
    async (patch: {
      displayName: string;
      phone: string;
      province: string;
      city: string;
      zone: string;
      landmark: string;
      deliveryLabel: 'OFFICE' | 'HOME';
      address: string;
      area: 'dhaka' | 'outside';
    }) => {
      if (!currentUser) return;
      const updated = await saveCustomerProfileDetails(currentUser.uid, patch, currentUser.email);
      if (updated) {
        setCurrentUser(updated);
        showToast('Delivery details saved to your account');
      }
    },
    [currentUser]
  );

  const handlePlaceOrder = (order: OrderRecord) => {
    if (!currentUser) {
      setCheckoutOpen(true);
      return;
    }
    if (!isDeliveryProfileComplete(currentUser)) {
      setCheckoutOpen(false);
      setAccountEditOnOpen(true);
      setAccountOpen(true);
      showToast('Please update and save all required (*) delivery details before placing an order');
      return;
    }
    const enrichedOrder: OrderRecord = {
      ...order,
      userId: currentUser.uid,
      customerEmail: currentUser.email,
      province: order.province || currentUser.province,
      city: order.city || currentUser.city,
      zone: order.zone || currentUser.zone,
      landmark: order.landmark ?? currentUser.landmark,
      deliveryLabel: order.deliveryLabel || currentUser.deliveryLabel,
      status: 'Pending',
    };
    setOrders((prev) => [enrichedOrder, ...prev]);
    setCart([]);
    setPromoCode('');
    createOrderInFirebase(enrichedOrder).catch(() => {
      // Local backup saved in storage if offline
    });
  };

  const handleSubscribeEmail = (email: string) => {
    setSubscribers((prev) => (prev.includes(email) ? prev : [email, ...prev]));
    showToast('Subscribed to Karomi newsletter');
    saveSubscriberToFirebase(email).catch(() => {
      // Local backup saved in storage if offline
    });
  };

  const handleUpdateProducts = (nextProducts: Product[]) => {
    const prev = latestProductsRef.current;
    latestProductsRef.current = nextProducts;
    setProducts(nextProducts);
    scheduleCloudinaryCleanup(prev.map((p) => p.image));
    if (!firebaseSeededRef.current) {
      resetCatalogInFirebase(prev, latestConfigRef.current, nextProducts)
        .then(() => {
          firebaseSeededRef.current = true;
          setFirebaseSyncState('live');
          setFirebaseError(null);
        })
        .catch((err) => {
          setFirebaseSyncState('error');
          setFirebaseError(err instanceof Error ? err.message : 'Firebase sync failed');
        });
    } else {
      syncProductDiffToFirebase(prev, nextProducts)
        .then(() => {
          setFirebaseSyncState('live');
          setFirebaseError(null);
        })
        .catch((err) => {
          setFirebaseSyncState('error');
          setFirebaseError(err instanceof Error ? err.message : 'Firebase sync failed');
        });
    }
  };

  const handleUpdateOrders = (nextOrders: OrderRecord[]) => {
    const prev = latestOrdersRef.current;
    latestOrdersRef.current = nextOrders;
    setOrders(nextOrders);
    syncOrderDiffToFirebase(prev, nextOrders).catch((err) => {
      setFirebaseSyncState('error');
      setFirebaseError(err instanceof Error ? err.message : 'Firebase sync failed');
    });
  };

  const handleResetAllDefaults = () => {
    const prevProducts = latestProductsRef.current;
    const prevUrls = [
      ...prevProducts.map((p) => p.image),
      ...collectConfigImageUrls(latestConfigRef.current),
    ];

    const defaultConfig: StorefrontConfigDoc = {
      brands: DEFAULT_BRANDS,
      heroConfig: HERO_SLIDES[0],
      promoBanner: DEFAULT_PROMO_BANNER,
      sectionVisibility: DEFAULT_SECTION_VISIBILITY,
      promoCodes: DEFAULT_PROMO_CODES,
      siteSettings: DEFAULT_SITE_SETTINGS,
    };

    latestProductsRef.current = DEFAULT_PRODUCTS;
    latestConfigRef.current = defaultConfig;

    setProducts(DEFAULT_PRODUCTS);
    setBrands(DEFAULT_BRANDS);
    setHeroConfig(HERO_SLIDES[0]);
    setPromoBanner(DEFAULT_PROMO_BANNER);
    setSectionVisibility(DEFAULT_SECTION_VISIBILITY);
    setPromoCodes(DEFAULT_PROMO_CODES);
    setSiteSettings(DEFAULT_SITE_SETTINGS);

    scheduleCloudinaryCleanup(prevUrls);

    resetCatalogInFirebase(prevProducts, defaultConfig, DEFAULT_PRODUCTS)
      .then(() => {
        firebaseSeededRef.current = true;
        setFirebaseSyncState('live');
      })
      .catch(() => {});
  };

  const handleImportAll = (rawPayload: Record<string, unknown>): boolean => {
    try {
      const payload = stripDangerousKeys(rawPayload);
      const prevProducts = latestProductsRef.current;
      const prevUrls = [
        ...prevProducts.map((p) => p.image),
        ...collectConfigImageUrls(latestConfigRef.current),
      ];

      const nextProducts = Array.isArray(payload.products)
        ? (payload.products as Product[])
        : prevProducts;
      const nextBrands = Array.isArray(payload.brands)
        ? (payload.brands as BrandInfo[])
        : brands;
      const nextHero =
        payload.heroConfig && typeof payload.heroConfig === 'object'
          ? (payload.heroConfig as HeroSlide)
          : heroConfig;
      const nextPromoBanner =
        payload.promoBanner && typeof payload.promoBanner === 'object'
          ? (payload.promoBanner as PromoBannerConfig)
          : promoBanner;
      const nextVisibility =
        payload.sectionVisibility && typeof payload.sectionVisibility === 'object'
          ? (payload.sectionVisibility as SectionVisibility)
          : sectionVisibility;
      const nextPromoCodes = Array.isArray(payload.promoCodes)
        ? (payload.promoCodes as PromoCodeRule[])
        : promoCodes;
      const nextSettings =
        payload.siteSettings && typeof payload.siteSettings === 'object'
          ? (payload.siteSettings as SiteSettings)
          : siteSettings;

      const nextConfig: StorefrontConfigDoc = {
        brands: nextBrands,
        heroConfig: nextHero,
        promoBanner: nextPromoBanner,
        sectionVisibility: nextVisibility,
        promoCodes: nextPromoCodes,
        siteSettings: nextSettings,
      };

      latestProductsRef.current = nextProducts;
      latestConfigRef.current = nextConfig;

      setProducts(nextProducts);
      setBrands(nextBrands);
      setHeroConfig(nextHero);
      setPromoBanner(nextPromoBanner);
      setSectionVisibility(nextVisibility);
      setPromoCodes(nextPromoCodes);
      setSiteSettings(nextSettings);
      if (Array.isArray(payload.orders)) setOrders(payload.orders as OrderRecord[]);
      if (Array.isArray(payload.subscribers)) {
        setSubscribers(payload.subscribers as string[]);
      }

      scheduleCloudinaryCleanup(prevUrls);

      resetCatalogInFirebase(prevProducts, nextConfig, nextProducts)
        .then(() => {
          firebaseSeededRef.current = true;
          setFirebaseSyncState('live');
        })
        .catch(() => {});

      return true;
    } catch {
      return false;
    }
  };

  const isAdminPanelOpen = activePage === 'admin' && adminVerified;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F9FE] text-[#0A2259]">
      {!isAdminPanelOpen && (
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
          onOpenAccount={() => {
            setAuthError(null);
            setAccountOpen(true);
          }}
          onOpenInfoModal={setInfoTopic}
          onSelectProduct={(p) => setQuickViewProduct(p)}
          allProducts={products}
          currentUser={currentUser}
          adminVerified={adminVerified}
        />
      )}

      <main className="flex-1">
        {isAdminPanelOpen ? (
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
            firebaseSyncState={firebaseSyncState}
            firebaseError={firebaseError}
            onSyncToFirebase={handleSyncToFirebaseNow}
            onUpdateProducts={handleUpdateProducts}
            onUpdateBrands={(next) => {
              setBrands(next);
              scheduleStorefrontSync({ brands: next });
            }}
            onUpdateHero={(next) => {
              setHeroConfig(next);
              scheduleStorefrontSync({ heroConfig: next });
            }}
            onUpdatePromoBanner={(next) => {
              setPromoBanner(next);
              scheduleStorefrontSync({ promoBanner: next });
            }}
            onUpdateVisibility={(next) => {
              setSectionVisibility(next);
              scheduleStorefrontSync({ sectionVisibility: next });
            }}
            onUpdatePromoCodes={(next) => {
              setPromoCodes(next);
              scheduleStorefrontSync({ promoCodes: next });
            }}
            onUpdateSiteSettings={(next) => {
              setSiteSettings(next);
              scheduleStorefrontSync({ siteSettings: next });
            }}
            onUpdateOrders={handleUpdateOrders}
            onResetAllDefaults={handleResetAllDefaults}
            onImportAll={handleImportAll}
            onExitAdmin={() => {
              if (configSyncTimerRef.current !== null) {
                scheduleStorefrontSync({}, true);
              }
              navigateToPage('home');
            }}
            onLockAdmin={() => {
              if (configSyncTimerRef.current !== null) {
                scheduleStorefrontSync({}, true);
              }
              navigateToPage('home');
              showToast('Admin Panel locked');
            }}
            adminEmail={adminVerifiedEmail || currentUser?.email}
            onPreviewPopup={(draftSettings) => {
              setPreviewPopupSettings(draftSettings || null);
              setPopupPreviewNonce((n) => n + 1);
            }}
            onNotify={showToast}
          />
        ) : activePage === 'home' || activePage === 'admin' ? (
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
                totalCatalogCount={products.length}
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
              onShopPromo={() => {
                if (promoBanner.targetBrand === 'promo-page') {
                  navigateToPage('promo-page');
                } else if (promoBanner.targetBrand && promoBanner.targetBrand !== 'all') {
                  navigateToPage(promoBanner.targetBrand);
                } else {
                  handleOpenHotDeals();
                }
              }}
            />
          </>
        ) : activePage === 'promo-page' ? (
          <PromoPage
            promoBanner={promoBanner}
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

      {!isAdminPanelOpen && (
        <>
          <Footer
            brands={brands}
            siteSettings={siteSettings}
            onNavigatePage={(page) => navigateToPage(page)}
            onOpenInfoModal={setInfoTopic}
            onOpenAccount={() => {
              setAuthError(null);
              setAccountOpen(true);
            }}
          />

          <MobileBottomNav
            activeTab={mobileTab}
            wishlistCount={wishlist.length}
            currentUser={currentUser}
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
                setAuthError(null);
                setAccountOpen(true);
              } else if (tab === 'more') {
                setMobileMenuOpen(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
        </>
      )}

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
        currentUser={currentUser}
        onPromoChange={setPromoCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setCartOpen(false);
          setAuthError(null);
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
        currentUser={currentUser}
        authLoading={authLoading}
        authError={authError}
        onGoogleLogin={handleGoogleLogin}
        onOpenDeliveryProfile={() => {
          setCheckoutOpen(false);
          setAccountEditOnOpen(true);
          setAccountOpen(true);
        }}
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
        orders={accountOrders}
        currentUser={currentUser}
        authLoading={authLoading}
        authError={authError}
        siteSettings={siteSettings}
        startInEditProfile={accountEditOnOpen}
        onGoogleLogin={handleGoogleLogin}
        onLogout={handleLogout}
        onSaveProfile={handleSaveProfile}
        onClose={() => {
          setAccountOpen(false);
          setAccountEditOnOpen(false);
        }}
      />

      <InfoModal
        topic={infoTopic}
        siteSettings={siteSettings}
        onClose={() => setInfoTopic(null)}
      />

      <NewsletterPopup
        siteSettings={isAdminPanelOpen && previewPopupSettings ? previewPopupSettings : siteSettings}
        disabled={isAdminPanelOpen}
        previewNonce={popupPreviewNonce}
        onSubscribe={handleSubscribeEmail}
      />

      <AdminLoginModal
        isOpen={adminLoginOpen}
        siteSettings={siteSettings}
        defaultEmail={adminVerifiedEmail}
        onClose={() => {
          setAdminLoginOpen(false);
          if (
            window.location.hash.replace(/^#\/?/, '').toLowerCase().trim() === 'admin' &&
            !adminVerifiedRef.current
          ) {
            window.location.hash = '#/';
          }
        }}
        onSuccess={({ email: verifiedEmail, usedPrimaryAuth }) => {
          adminUsedPrimaryAuthRef.current = usedPrimaryAuth;
          adminVerifiedRef.current = true;
          setAdminLoginOpen(false);
          setAdminVerified(true);
          setAdminVerifiedEmail(verifiedEmail);
          setActivePage('admin');
          if (window.location.hash !== '#/admin') {
            window.location.hash = '#/admin';
          }
          window.scrollTo({ top: 0, behavior: 'auto' });
          showToast('Successfully signed in to Admin Panel');
        }}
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
