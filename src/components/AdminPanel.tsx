import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Layers,
  Image as ImageIcon,
  Settings,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  Download,
  Upload,
  RotateCcw,
  Lock,
  Tag,
  Search,
  Sparkles,
  Mail,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

async function compressImageToDataUrl(file: File, maxDim = 680): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', 0.84);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
import {
  BrandId,
  BrandInfo,
  HeroSlide,
  OrderRecord,
  Product,
  PromoBannerConfig,
  PromoCodeRule,
  SectionVisibility,
  SiteSettings,
} from '../data/catalog';

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'divisions'
  | 'banners'
  | 'settings'
  | 'backup';

const PRESET_IMAGES = [
  { label: 'Tempered Glass', url: '/assets/karomi/prod-tempered-glass.png' },
  { label: 'Back Cover', url: '/assets/karomi/prod-back-cover.png' },
  { label: 'Camera Lens', url: '/assets/karomi/prod-camera-lens.png' },
  { label: 'Fast Charger', url: '/assets/karomi/prod-fast-charger.png' },
  { label: 'Type-C Cable', url: '/assets/karomi/prod-type-c-cable.png' },
  { label: 'Phone Holder', url: '/assets/karomi/prod-phone-holder.png' },
  { label: 'Earbuds', url: '/assets/karomi/prod-earbuds.png' },
  { label: 'Karomi Tech', url: '/assets/karomi/brand-tech.webp' },
  { label: 'Karomi Fashion', url: '/assets/karomi/brand-fashion.webp' },
  { label: 'Karomi Beauty', url: '/assets/karomi/brand-beauty.webp' },
  { label: 'Karomi Care', url: '/assets/karomi/brand-care.webp' },
  { label: 'Karomi Home', url: '/assets/karomi/brand-home.webp' },
  { label: 'Hero Showcase', url: '/assets/karomi/hero-showcase.png' },
  { label: 'Promo Cart Gifts', url: '/assets/karomi/promo-cart-gifts.png' },
];

const ORDER_STATUSES = [
  'Pending',
  'Confirmed — Preparing Shipment',
  'Shipped / Out for Delivery',
  'Delivered',
  'Cancelled',
];

interface AdminPanelProps {
  products: Product[];
  brands: BrandInfo[];
  heroConfig: HeroSlide;
  promoBanner: PromoBannerConfig;
  sectionVisibility: SectionVisibility;
  promoCodes: PromoCodeRule[];
  siteSettings: SiteSettings;
  orders: OrderRecord[];
  subscribers: string[];
  onUpdateProducts: (next: Product[]) => void;
  onUpdateBrands: (next: BrandInfo[]) => void;
  onUpdateHero: (next: HeroSlide) => void;
  onUpdatePromoBanner: (next: PromoBannerConfig) => void;
  onUpdateVisibility: (next: SectionVisibility) => void;
  onUpdatePromoCodes: (next: PromoCodeRule[]) => void;
  onUpdateSiteSettings: (next: SiteSettings) => void;
  onUpdateOrders: (next: OrderRecord[]) => void;
  onResetAllDefaults: () => void;
  onImportAll: (payload: Record<string, unknown>) => boolean;
  onExitAdmin: () => void;
  onNotify: (msg: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  brands,
  heroConfig,
  promoBanner,
  sectionVisibility,
  promoCodes,
  siteSettings,
  orders,
  subscribers,
  onUpdateProducts,
  onUpdateBrands,
  onUpdateHero,
  onUpdatePromoBanner,
  onUpdateVisibility,
  onUpdatePromoCodes,
  onUpdateSiteSettings,
  onUpdateOrders,
  onResetAllDefaults,
  onImportAll,
  onExitAdmin,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [unlocked, setUnlocked] = useState(() => !siteSettings.adminPin);

  // Products CRUD state
  const [prodSearch, setProdSearch] = useState('');
  const [prodBrandFilter, setProdBrandFilter] = useState<BrandId | 'all'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);

  // Promo Code add state
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoPct, setNewPromoPct] = useState(10);

  // PIN config state
  const [newPinValue, setNewPinValue] = useState(siteSettings.adminPin || '');

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const featuredCount = products.filter((p) => p.featured).length;
    const outOfStockCount = products.filter((p) => !p.inStock).length;
    return {
      totalRevenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      featuredCount,
      outOfStockCount,
      subscribersCount: subscribers.length,
    };
  }, [orders, products, subscribers]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchBrand = prodBrandFilter === 'all' || p.brand === prodBrandFilter;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brandLabel.toLowerCase().includes(q);
      return matchBrand && matchQuery;
    });
  }, [products, prodSearch, prodBrandFilter]);

  if (siteSettings.adminPin && !unlocked) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl border border-[#D0DFF4] shadow-xl p-6 sm:p-8 max-w-sm w-full text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EBF2FF] text-[#0052CC] flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display font-extrabold text-xl text-[#0A2259]">
            Admin Panel Locked
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Enter your Admin PIN to access full website controls.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput.trim() === siteSettings.adminPin) {
                setUnlocked(true);
                setPinError('');
              } else {
                setPinError('Incorrect PIN. Please try again.');
              }
            }}
            className="mt-5 space-y-3"
          >
            <input
              type="password"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (pinError) setPinError('');
              }}
              placeholder="Enter Admin PIN"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0DFF4] text-center text-sm font-bold tracking-widest text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
            />
            {pinError && <p className="text-xs font-semibold text-rose-600">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0041A8] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Unlock Admin Panel
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-[#0A2259] cursor-pointer"
            >
              ← Return to Storefront
            </button>
          </form>
        </div>
      </div>
    );
  }

  const startNewProduct = () => {
    const defaultBrand = brands[0] || { id: 'tech' as BrandId, name: 'Karomi TECH' };
    setIsCreatingProduct(true);
    setEditingProduct({
      id: `prod-${Date.now()}`,
      name: '',
      brand: defaultBrand.id,
      brandLabel: defaultBrand.name,
      category: 'Accessories',
      price: 499,
      originalPrice: 650,
      discountPercent: 23,
      rating: 4.8,
      reviewsLabel: 'New',
      image: '/assets/karomi/prod-fast-charger.png',
      featured: true,
      inStock: true,
      variants: ['Standard'],
      description: 'High quality authentic Karomi product.',
      highlights: ['100% Authentic Karomi Quality', '7-Day Easy Replacement'],
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name.trim()) return;
    const matchedBrand = brands.find((b) => b.id === editingProduct.brand);
    const cleaned: Product = {
      ...editingProduct,
      name: editingProduct.name.trim(),
      brandLabel: matchedBrand ? matchedBrand.name : editingProduct.brandLabel,
      discountPercent:
        editingProduct.originalPrice > editingProduct.price
          ? Math.round(
              ((editingProduct.originalPrice - editingProduct.price) /
                editingProduct.originalPrice) *
                100
            )
          : 0,
      variants:
        editingProduct.variants.length > 0 ? editingProduct.variants : ['Standard'],
    };

    if (isCreatingProduct) {
      onUpdateProducts([cleaned, ...products]);
      onNotify(`Added "${cleaned.name}" to catalog`);
    } else {
      onUpdateProducts(products.map((p) => (p.id === cleaned.id ? cleaned : p)));
      onNotify(`Updated "${cleaned.name}"`);
    }
    setEditingProduct(null);
    setIsCreatingProduct(false);
  };

  const handleDeleteProduct = (product: Product) => {
    onUpdateProducts(products.filter((p) => p.id !== product.id));
    onNotify(`Deleted "${product.name}"`);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      brands,
      heroConfig,
      promoBanner,
      sectionVisibility,
      promoCodes,
      siteSettings,
      orders,
      subscribers,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `karomi-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Website backup exported');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const ok = onImportAll(parsed);
        if (ok) {
          onNotify('Website backup restored successfully');
        } else {
          onNotify('Invalid backup file format');
        }
      } catch {
        onNotify('Could not read JSON backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, badge: products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.length },
    { id: 'divisions', label: 'Divisions & Pages', icon: Layers },
    { id: 'banners', label: 'Hero & Banners', icon: ImageIcon },
    { id: 'settings', label: 'Header, Footer & Promo', icon: Settings },
    { id: 'backup', label: 'Security & Backup', icon: ShieldCheck },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-4 py-4 sm:py-6">
      {/* Top Admin Bar */}
      <div className="bg-gradient-to-r from-[#061844] via-[#0B2D78] to-[#0052CC] text-white rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-sky-200" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-lg sm:text-xl leading-tight">
              {siteSettings.storeName} — Admin Control Center
            </h1>
            <p className="text-xs text-sky-100/90">
              Full real-time control over products, orders, pages, banners, pricing &amp; store settings
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExitAdmin}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#0A2259] hover:bg-sky-50 text-xs font-bold shadow-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>View Live Website</span>
        </button>
      </div>

      {/* Main Workspace Grid */}
      <div className="mt-4 sm:mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#D0DFF4] p-2 lg:p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#0052CC] text-white shadow-xs'
                    : 'text-[#0A2259] hover:bg-[#F3F7FF]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-[#EBF2FF] text-[#0052CC]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Active Control Area */}
        <div className="lg:col-span-9 space-y-4">
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white rounded-xl border border-[#D0DFF4] p-4">
                  <p className="text-[11px] font-semibold text-slate-500">Total Revenue</p>
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-[#0A2259] mt-1 tabular-nums">
                    ৳{stats.totalRevenue}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#D0DFF4] p-4">
                  <p className="text-[11px] font-semibold text-slate-500">Total Orders</p>
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-[#0052CC] mt-1 tabular-nums">
                    {stats.totalOrders}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#D0DFF4] p-4">
                  <p className="text-[11px] font-semibold text-slate-500">Catalog Products</p>
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-[#F97316] mt-1 tabular-nums">
                    {stats.totalProducts}
                  </p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">
                    {stats.featuredCount} Featured · {stats.outOfStockCount} Out of stock
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#D0DFF4] p-4">
                  <p className="text-[11px] font-semibold text-slate-500">Subscribers</p>
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-emerald-600 mt-1 tabular-nums">
                    {stats.subscribersCount}
                  </p>
                </div>
              </div>

              {/* Homepage Sections Visibility Controls */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Homepage Section Visibility
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Turn individual sections of the live homepage on or off instantly.
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      { key: 'hero', label: 'Main Hero Showcase Banner' },
                      { key: 'brands', label: 'Our Brands / Business Divisions Grid' },
                      { key: 'featuredProducts', label: 'Featured Products Grid' },
                      { key: 'promoBanner', label: 'Mobile "50% OFF" Promo Banner' },
                      { key: 'trustAndCommunity', label: 'Why Choose Karomi & Newsletter' },
                    ] as Array<{ key: keyof SectionVisibility; label: string }>
                  ).map((item) => {
                    const enabled = sectionVisibility[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          onUpdateVisibility({
                            ...sectionVisibility,
                            [item.key]: !enabled,
                          });
                          onNotify(`${item.label} ${!enabled ? 'enabled' : 'hidden'}`);
                        }}
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          enabled
                            ? 'bg-[#F3F8FF] border-[#B4C9E8]'
                            : 'bg-slate-50 border-slate-200 opacity-75'
                        }`}
                      >
                        <span className="text-xs font-bold text-[#0A2259]">{item.label}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            enabled
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {enabled ? 'Visible' : 'Hidden'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Shortcuts */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-sm text-[#0A2259]">
                    Quick Actions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Jump straight to adding a product or managing recent orders.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('products');
                      startNewProduct();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Product</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F0F5FF] hover:bg-[#E2ECFA] text-[#0A2259] text-xs font-bold border border-[#D0DFF4] cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Manage Orders ({orders.length})</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCTS MANAGER TAB */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              {editingProduct && (
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-white rounded-2xl border-2 border-[#0052CC] p-5 space-y-4 shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                      {isCreatingProduct ? 'Add New Product' : `Edit: ${editingProduct.name}`}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(null);
                        setIsCreatingProduct(false);
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-[#0A2259] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        placeholder="e.g. Karomi Smart Watch"
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Division Page
                      </label>
                      <select
                        value={editingProduct.brand}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            brand: e.target.value as BrandId,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259] bg-white focus:outline-none focus:border-[#0052CC]"
                      >
                        {brands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.navLabel} ({b.name})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Sub-Category
                      </label>
                      <input
                        type="text"
                        value={editingProduct.category}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, category: e.target.value })
                        }
                        placeholder="e.g. Audio, Skincare, Cookware"
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Sale Price (৳)
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            price: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Original Price (৳)
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={editingProduct.originalPrice}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            originalPrice: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Rating &amp; Reviews Count
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="0.1"
                          min={1}
                          max={5}
                          value={editingProduct.rating}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              rating: Math.min(5, Math.max(1, Number(e.target.value) || 4.8)),
                            })
                          }
                          className="w-20 px-2.5 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                        />
                        <input
                          type="text"
                          value={editingProduct.reviewsLabel}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              reviewsLabel: e.target.value,
                            })
                          }
                          placeholder="e.g. 2.5k"
                          className="flex-1 px-2.5 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Image URL + Upload + Preset Picker */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-9 space-y-2">
                      <label className="block text-[11px] font-bold text-[#0A2259]">
                        Product Image (Paste URL, Upload Photo, or choose preset)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editingProduct.image}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, image: e.target.value })
                          }
                          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                        />
                        <label className="px-3 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1 cursor-pointer shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              try {
                                const dataUrl = await compressImageToDataUrl(file, 640);
                                setEditingProduct({ ...editingProduct, image: dataUrl });
                                onNotify('Product image uploaded');
                              } catch {
                                onNotify('Could not process image file');
                              }
                            }}
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {PRESET_IMAGES.slice(0, 8).map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() =>
                              setEditingProduct({ ...editingProduct, image: preset.url })
                            }
                            className="px-2 py-1 rounded bg-[#F4F7FC] hover:bg-[#EBF2FF] border border-[#D0DFF4] text-[10px] font-semibold text-[#0A2259] cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="sm:col-span-3 flex justify-center">
                      <img
                        src={editingProduct.image}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 object-contain rounded-xl border border-[#D0DFF4] bg-[#F8FAFE] p-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Variants (comma separated)
                      </label>
                      <input
                        type="text"
                        value={editingProduct.variants.join(', ')}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            variants: e.target.value
                              .split(',')
                              .map((v) => v.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="Black, White, Blue"
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Short Description
                      </label>
                      <input
                        type="text"
                        value={editingProduct.description}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, description: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-4 text-xs font-bold text-[#0A2259]">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.featured}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              featured: e.target.checked,
                            })
                          }
                          className="accent-[#0052CC]"
                        />
                        <span>Featured on Home</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.inStock}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              inStock: e.target.checked,
                            })
                          }
                          className="accent-emerald-600"
                        />
                        <span>In Stock</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold cursor-pointer"
                    >
                      {isCreatingProduct ? 'Create Product' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}

              {/* Filter & Add Product Bar */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Filter products..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259] focus:outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <select
                    value={prodBrandFilter}
                    onChange={(e) => setProdBrandFilter(e.target.value as BrandId | 'all')}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D0DFF4] text-xs font-semibold text-[#0A2259] bg-white"
                  >
                    <option value="all">All Divisions ({products.length})</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.navLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={startNewProduct}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Product</span>
                </button>
              </div>

              {/* Products Table / Cards */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] overflow-hidden">
                <div className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 sm:p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-[#F9FBFF]"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <img
                          src={p.image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 object-contain rounded-lg border border-[#E2ECFA] bg-white p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-[#0A2259] truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {p.brandLabel} · {p.category} ·{' '}
                            <strong className="text-[#F97316]">৳{p.price}</strong>{' '}
                            <span className="line-through text-slate-400">৳{p.originalPrice}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateProducts(
                              products.map((item) =>
                                item.id === p.id
                                  ? { ...item, featured: !item.featured }
                                  : item
                              )
                            );
                          }}
                          className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                            p.featured
                              ? 'bg-[#EBF2FF] border-[#B4C9E8] text-[#0052CC]'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          {p.featured ? '★ Featured' : 'Standard'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onUpdateProducts(
                              products.map((item) =>
                                item.id === p.id ? { ...item, inStock: !item.inStock } : item
                              )
                            );
                          }}
                          className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                            p.inStock
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-rose-50 border-rose-200 text-rose-600'
                          }`}
                        >
                          {p.inStock ? 'In Stock' : 'Out'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsCreatingProduct(false);
                            setEditingProduct({ ...p });
                          }}
                          aria-label={`Edit ${p.name}`}
                          className="p-1.5 rounded-lg bg-[#F0F5FF] hover:bg-[#0052CC] text-[#0052CC] hover:text-white transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p)}
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredProducts.length === 0 && (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No products matched your current filter.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. ORDERS MANAGER TAB */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                    Customer Orders ({orders.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage order fulfillment statuses and inspect customer delivery details.
                  </p>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 bg-[#F8FAFE] rounded-xl border border-[#E6EEF9]">
                  No orders have been placed yet. Complete a test checkout on the storefront to see orders here.
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-[#D0DFF4] p-4 bg-[#FAFBFD] space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-display font-extrabold text-sm text-[#0A2259]">
                            Order #{order.id}
                          </span>
                          <span className="text-xs text-slate-400 ml-2">{order.createdAt}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value;
                              onUpdateOrders(
                                orders.map((o) =>
                                  o.id === order.id ? { ...o, status: nextStatus } : o
                                )
                              );
                              onNotify(`Order #${order.id} updated to ${nextStatus}`);
                            }}
                            className="px-2.5 py-1 rounded-lg border border-[#D0DFF4] bg-white text-xs font-bold text-[#0A2259]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateOrders(orders.filter((o) => o.id !== order.id));
                              onNotify(`Removed Order #${order.id}`);
                            }}
                            aria-label="Delete order"
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                        <div>
                          <strong className="text-[#0A2259]">Customer:</strong> {order.customerName}
                        </div>
                        <div>
                          <strong className="text-[#0A2259]">Phone:</strong> {order.phone}
                        </div>
                        <div>
                          <strong className="text-[#0A2259]">Payment:</strong>{' '}
                          {order.paymentMethod.toUpperCase()} ({order.area})
                        </div>
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong className="text-[#0A2259]">Address:</strong> {order.address}
                      </p>

                      <div className="border-t border-slate-200 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500">
                          {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                        </span>
                        <span className="font-extrabold text-[#F97316] text-sm tabular-nums">
                          Total: ৳{order.total}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. DIVISIONS & OUR BRANDS CARDS CONTROL TAB */}
          {activeTab === 'divisions' && (
            <div className="space-y-3">
              {/* Section Heading Settings for Our Brands */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-4 sm:p-5 space-y-3">
                <div>
                  <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                    &quot;Our Brands&quot; Section Headings
                  </h2>
                  <p className="text-xs text-slate-500">
                    Customize section titles and edit every brand card image, name, and order below.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Desktop Title
                    </label>
                    <input
                      type="text"
                      value={siteSettings.brandsTitle}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, brandsTitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Desktop Subtitle
                    </label>
                    <input
                      type="text"
                      value={siteSettings.brandsSubtitle}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          brandsSubtitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Mobile Section Title
                    </label>
                    <input
                      type="text"
                      value={siteSettings.mobileBrandsTitle}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          mobileBrandsTitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>
              </div>

              {brands.map((brand, idx) => (
                <div
                  key={brand.id}
                  className="bg-white rounded-2xl border border-[#D0DFF4] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={brand.image}
                        alt={brand.navLabel}
                        referrerPolicy="no-referrer"
                        className="w-11 h-12 object-cover rounded-lg border border-[#D0DFF4]"
                      />
                      <div>
                        <h3 className="font-display font-extrabold text-sm text-[#0A2259]">
                          {brand.navLabel} Page ({brand.name})
                        </h3>
                        <p className="text-[11px] text-slate-500">URL: #/{brand.slug}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          if (idx === 0) return;
                          const copy = [...brands];
                          [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                          onUpdateBrands(copy);
                        }}
                        title="Move card earlier"
                        className="p-1.5 rounded-lg border border-[#D0DFF4] text-[#0A2259] hover:bg-[#F3F7FF] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === brands.length - 1}
                        onClick={() => {
                          if (idx === brands.length - 1) return;
                          const copy = [...brands];
                          [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                          onUpdateBrands(copy);
                        }}
                        title="Move card later"
                        className="p-1.5 rounded-lg border border-[#D0DFF4] text-[#0A2259] hover:bg-[#F3F7FF] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const isVis = brand.visible !== false;
                          onUpdateBrands(
                            brands.map((b) =>
                              b.id === brand.id ? { ...b, visible: !isVis } : b
                            )
                          );
                          onNotify(`${brand.navLabel} ${!isVis ? 'shown' : 'hidden'}`);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          brand.visible !== false
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {brand.visible !== false ? 'Active' : 'Hidden'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Menu Page Title
                      </label>
                      <input
                        type="text"
                        value={brand.navLabel}
                        onChange={(e) =>
                          onUpdateBrands(
                            brands.map((b) =>
                              b.id === brand.id ? { ...b, navLabel: e.target.value } : b
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Brand Card Name
                      </label>
                      <input
                        type="text"
                        value={brand.name}
                        onChange={(e) =>
                          onUpdateBrands(
                            brands.map((b) =>
                              b.id === brand.id ? { ...b, name: e.target.value } : b
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Category Subtitle
                      </label>
                      <input
                        type="text"
                        value={brand.categoryLabel}
                        onChange={(e) =>
                          onUpdateBrands(
                            brands.map((b) =>
                              b.id === brand.id
                                ? { ...b, categoryLabel: e.target.value }
                                : b
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Page Tagline
                      </label>
                      <input
                        type="text"
                        value={brand.tagline}
                        onChange={(e) =>
                          onUpdateBrands(
                            brands.map((b) =>
                              b.id === brand.id ? { ...b, tagline: e.target.value } : b
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Card Artwork Image (URL or Upload New Card)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={brand.image}
                          onChange={(e) =>
                            onUpdateBrands(
                              brands.map((b) =>
                                b.id === brand.id ? { ...b, image: e.target.value } : b
                              )
                            )
                          }
                          className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                        />
                        <label className="px-2.5 py-1.5 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1 cursor-pointer shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              try {
                                const dataUrl = await compressImageToDataUrl(file, 640);
                                onUpdateBrands(
                                  brands.map((b) =>
                                    b.id === brand.id ? { ...b, image: dataUrl } : b
                                  )
                                );
                                onNotify(`Updated ${brand.navLabel} card image`);
                              } catch {
                                onNotify('Could not process image file');
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-8">
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Division Description
                      </label>
                      <input
                        type="text"
                        value={brand.description}
                        onChange={(e) =>
                          onUpdateBrands(
                            brands.map((b) =>
                              b.id === brand.id ? { ...b, description: e.target.value } : b
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                    <div className="sm:col-span-4 pt-3 sm:pt-4">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A2259] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(brand.showCardCaption)}
                          onChange={(e) =>
                            onUpdateBrands(
                              brands.map((b) =>
                                b.id === brand.id
                                  ? { ...b, showCardCaption: e.target.checked }
                                  : b
                              )
                            )
                          }
                          className="accent-[#0052CC]"
                        />
                        <span>Show Category Subtitle Below Card</span>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. HERO & BANNERS TAB */}
          {activeTab === 'banners' && (
            <div className="space-y-4">
              {/* Hero Banner Editor */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Main Homepage Hero Banner
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Kicker Label
                    </label>
                    <input
                      type="text"
                      value={heroConfig.kicker}
                      onChange={(e) => onUpdateHero({ ...heroConfig, kicker: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={heroConfig.ctaLabel}
                      onChange={(e) => onUpdateHero({ ...heroConfig, ctaLabel: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Headline Line 1
                    </label>
                    <input
                      type="text"
                      value={heroConfig.headlineLine1}
                      onChange={(e) =>
                        onUpdateHero({ ...heroConfig, headlineLine1: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Headline Line 2
                    </label>
                    <input
                      type="text"
                      value={heroConfig.headlineLine2}
                      onChange={(e) =>
                        onUpdateHero({ ...heroConfig, headlineLine2: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={heroConfig.subtitle}
                      onChange={(e) => onUpdateHero({ ...heroConfig, subtitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Hero Image (URL or Upload)
                    </label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={heroConfig.image}
                        onChange={(e) => onUpdateHero({ ...heroConfig, image: e.target.value })}
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                      <label className="px-2.5 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              const dataUrl = await compressImageToDataUrl(file, 960);
                              onUpdateHero({ ...heroConfig, image: dataUrl });
                              onNotify('Hero image updated');
                            } catch {
                              onNotify('Could not process image file');
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Script Tagline 1 (Mobile Headline 1)
                    </label>
                    <input
                      type="text"
                      value={heroConfig.scriptLine1}
                      onChange={(e) =>
                        onUpdateHero({ ...heroConfig, scriptLine1: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Script Tagline 2 (Mobile Headline 2)
                    </label>
                    <input
                      type="text"
                      value={heroConfig.scriptLine2}
                      onChange={(e) =>
                        onUpdateHero({ ...heroConfig, scriptLine2: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>
              </div>

              {/* Mobile 50% OFF Promo Banner Editor */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Promotional Banner (&quot;Up to 50% OFF&quot;)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Top Text
                    </label>
                    <input
                      type="text"
                      value={promoBanner.kicker}
                      onChange={(e) =>
                        onUpdatePromoBanner({ ...promoBanner, kicker: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Main Offer Headline
                    </label>
                    <input
                      type="text"
                      value={promoBanner.headline}
                      onChange={(e) =>
                        onUpdatePromoBanner({ ...promoBanner, headline: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={promoBanner.subtitle}
                      onChange={(e) =>
                        onUpdatePromoBanner({ ...promoBanner, subtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Button Text
                    </label>
                    <input
                      type="text"
                      value={promoBanner.ctaLabel}
                      onChange={(e) =>
                        onUpdatePromoBanner({ ...promoBanner, ctaLabel: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Promo Banner Image (URL or Upload)
                    </label>
                    <div className="flex gap-2 items-center">
                      <img
                        src={promoBanner.image}
                        alt="Promo preview"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 object-contain rounded-lg border border-[#D0DFF4] bg-[#F8FAFE] p-0.5 shrink-0"
                      />
                      <input
                        type="text"
                        value={promoBanner.image}
                        onChange={(e) =>
                          onUpdatePromoBanner({ ...promoBanner, image: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                      <label className="px-2.5 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              const dataUrl = await compressImageToDataUrl(file, 600);
                              onUpdatePromoBanner({ ...promoBanner, image: dataUrl });
                              onNotify('Promo banner image updated');
                            } catch {
                              onNotify('Could not process image file');
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trust & Newsletter Community Editor */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Why Choose &amp; Join Our Community ({subscribers.length} Subscribers)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Why Choose Heading
                    </label>
                    <input
                      type="text"
                      value={siteSettings.whyTitle}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, whyTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Why Choose Subtitle
                    </label>
                    <input
                      type="text"
                      value={siteSettings.whySubtitle}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, whySubtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Join Community Title
                    </label>
                    <input
                      type="text"
                      value={siteSettings.newsletterTitle}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          newsletterTitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Join Community Subtitle
                    </label>
                    <input
                      type="text"
                      value={siteSettings.newsletterSubtitle}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          newsletterSubtitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>

                {/* Community Right-Side Image (URL + Direct Upload + Preview) */}
                <div className="pt-1">
                  <label className="block text-[11px] font-bold text-[#0A2259] mb-1.5">
                    Join Our Community Image (Right-Side Photo — Paste URL or Upload)
                  </label>
                  <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
                    <img
                      src={siteSettings.communityImage || '/assets/karomi/community-woman.png'}
                      alt="Community box preview"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-cover object-top rounded-xl border border-[#D0DFF4] bg-[#093287] shrink-0"
                    />
                    <input
                      type="text"
                      value={siteSettings.communityImage || '/assets/karomi/community-woman.png'}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          communityImage: e.target.value,
                        })
                      }
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                    <label className="px-3 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            const dataUrl = await compressImageToDataUrl(file, 540);
                            onUpdateSiteSettings({
                              ...siteSettings,
                              communityImage: dataUrl,
                            });
                            onNotify('Join Our Community image updated');
                          } catch {
                            onNotify('Could not process image file');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {subscribers.length > 0 && (
                  <div className="mt-2 bg-[#F8FAFE] border border-[#DCE6F5] rounded-xl p-3">
                    <p className="text-[11px] font-bold text-[#0A2259] mb-1.5 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#0052CC]" />
                      Collected Emails
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {subscribers.map((em) => (
                        <span
                          key={em}
                          className="px-2.5 py-1 rounded-full bg-white border border-[#D0DFF4] text-[11px] text-[#0A2259]"
                        >
                          {em}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. HEADER, FOOTER, SHIPPING & PROMO CODES TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              {/* Store Branding & Header/Footer Info */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Store Branding, Header &amp; Footer Settings
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Store Name
                    </label>
                    <input
                      type="text"
                      value={siteSettings.storeName}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, storeName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Logo Image URL
                    </label>
                    <input
                      type="text"
                      value={siteSettings.logoUrl}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, logoUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Top Bar Left Notice
                    </label>
                    <input
                      type="text"
                      value={siteSettings.topAnnouncementLeft}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          topAnnouncementLeft: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Top Bar Right Notice
                    </label>
                    <input
                      type="text"
                      value={siteSettings.topAnnouncementRight}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          topAnnouncementRight: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Hotline Phone
                    </label>
                    <input
                      type="text"
                      value={siteSettings.phone}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, phone: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Support Email
                    </label>
                    <input
                      type="email"
                      value={siteSettings.email}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, email: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Office Address
                    </label>
                    <input
                      type="text"
                      value={siteSettings.address}
                      onChange={(e) =>
                        onUpdateSiteSettings({ ...siteSettings, address: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Footer Copyright Text
                    </label>
                    <input
                      type="text"
                      value={siteSettings.copyrightText}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          copyrightText: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Fees */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Delivery &amp; Free Shipping Rules
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Free Shipping Minimum (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={siteSettings.freeShippingThreshold}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          freeShippingThreshold: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Inside Dhaka Fee (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={siteSettings.dhakaShippingFee}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          dhakaShippingFee: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Outside Dhaka Fee (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={siteSettings.outsideDhakaShippingFee}
                      onChange={(e) =>
                        onUpdateSiteSettings({
                          ...siteSettings,
                          outsideDhakaShippingFee: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>
              </div>

              {/* Promo Codes */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259] flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#FF6B00]" />
                  <span>Promo &amp; Coupon Codes</span>
                </h2>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newPromoCode}
                    onChange={(e) => setNewPromoCode(e.target.value.toUpperCase())}
                    placeholder="Code (e.g. EID20)"
                    className="px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-bold uppercase text-[#0A2259] flex-1 min-w-[140px]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={newPromoPct}
                    onChange={(e) => setNewPromoPct(Number(e.target.value) || 10)}
                    className="w-24 px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-bold text-[#0A2259]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const code = newPromoCode.trim().toUpperCase();
                      if (!code) return;
                      if (promoCodes.some((p) => p.code === code)) {
                        onNotify('Promo code already exists');
                        return;
                      }
                      onUpdatePromoCodes([
                        ...promoCodes,
                        { code, discountPercent: newPromoPct, active: true },
                      ]);
                      setNewPromoCode('');
                      onNotify(`Added promo code ${code}`);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Coupon
                  </button>
                </div>

                <div className="divide-y divide-slate-100 border border-[#E2ECFA] rounded-xl overflow-hidden">
                  {promoCodes.map((rule) => (
                    <div
                      key={rule.code}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
                        <span className="font-extrabold text-[#0A2259]">{rule.code}</span>
                        <span className="text-slate-500">({rule.discountPercent}% OFF)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePromoCodes(
                              promoCodes.map((r) =>
                                r.code === rule.code ? { ...r, active: !r.active } : r
                              )
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                            rule.active
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {rule.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePromoCodes(
                              promoCodes.filter((r) => r.code !== rule.code)
                            )
                          }
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. SECURITY & BACKUP TAB */}
          {activeTab === 'backup' && (
            <div className="space-y-4">
              {/* Optional PIN Lock */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Admin Panel PIN Protection
                </h2>
                <p className="text-xs text-slate-500">
                  Leave blank to keep Admin open immediately, or set a PIN so only you can enter Admin.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={newPinValue}
                    onChange={(e) => setNewPinValue(e.target.value)}
                    placeholder="e.g. 1234 (or leave empty)"
                    className="px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-bold text-[#0A2259] max-w-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSiteSettings({
                        ...siteSettings,
                        adminPin: newPinValue.trim(),
                      });
                      onNotify(
                        newPinValue.trim()
                          ? 'Admin PIN protection updated'
                          : 'Admin PIN lock removed'
                      );
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0A2259] hover:bg-[#0052CC] text-white text-xs font-bold cursor-pointer"
                  >
                    Save PIN Setting
                  </button>
                </div>
              </div>

              {/* Export / Import / Reset */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Backup, Restore &amp; Reset Website
                </h2>
                <p className="text-xs text-slate-500">
                  All changes save automatically in your browser. Download a backup file anytime or reset to factory defaults.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Website Backup (.json)</span>
                  </button>

                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F0F5FF] hover:bg-[#E2ECFA] text-[#0A2259] border border-[#D0DFF4] text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Restore from Backup</span>
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      onResetAllDefaults();
                      setNewPinValue('');
                      onNotify('Website restored to default settings');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Everything to Default</span>
                  </button>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Auto-Save Active: Every edit in Admin updates the live storefront immediately.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
