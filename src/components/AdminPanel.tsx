import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Layers,
  Image as ImageIcon,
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
  Loader2,
  RefreshCw,
  Save,
  AlertTriangle,
  X,
  Megaphone,
  Truck,
  Users,
  Globe,
  Database,
  Briefcase,
  Home,
  MapPin,
} from 'lucide-react';
import {
  uploadStoreImage,
  formatImageBytes,
} from '../utils/cloudinary';
import type { FirebaseSyncState } from '../lib/firestoreSync';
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
  | 'hero'
  | 'promo-banner'
  | 'community'
  | 'popup'
  | 'branding'
  | 'shipping'
  | 'promo-codes'
  | 'security'
  | 'backup';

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
  firebaseSyncState?: FirebaseSyncState;
  firebaseError?: string | null;
  onSyncToFirebase?: () => Promise<void> | void;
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
  onLockAdmin?: () => void;
  adminEmail?: string;
  onPreviewPopup?: (draftSettings?: SiteSettings) => void;
  onNotify: (msg: string) => void;
}

interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

const SectionSaveButton: React.FC<{
  dirty: boolean;
  label?: string;
  onSave: () => void;
  onDiscard?: () => void;
}> = ({ dirty, label = 'Save Changes', onSave, onDiscard }) => (
  <div className="flex items-center gap-2 shrink-0">
    {dirty && onDiscard && (
      <button
        type="button"
        onClick={onDiscard}
        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-[11px] font-bold cursor-pointer transition-colors"
      >
        Cancel
      </button>
    )}
    <button
      type="button"
      onClick={onSave}
      disabled={!dirty}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-xs ${
        dirty
          ? 'bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white cursor-pointer ring-2 ring-orange-200'
          : 'bg-emerald-50 border border-emerald-200 text-emerald-700 cursor-default'
      }`}
    >
      {dirty ? <Save className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
      <span>{dirty ? label : 'Saved'}</span>
    </button>
  </div>
);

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
  firebaseSyncState = 'live',
  firebaseError = null,
  onSyncToFirebase,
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
  onLockAdmin,
  adminEmail,
  onPreviewPopup,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const editorScrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    editorScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  // Explicit Draft States (No Auto-Save while typing or toggling)
  const [draftProducts, setDraftProducts] = useState<Product[]>(products);
  const [draftBrands, setDraftBrands] = useState<BrandInfo[]>(brands);
  const [draftHero, setDraftHero] = useState<HeroSlide>(heroConfig);
  const [draftPromoBanner, setDraftPromoBanner] = useState<PromoBannerConfig>(promoBanner);
  const [draftVisibility, setDraftVisibility] = useState<SectionVisibility>(sectionVisibility);
  const [draftPromoCodes, setDraftPromoCodes] = useState<PromoCodeRule[]>(promoCodes);
  const [draftSiteSettings, setDraftSiteSettings] = useState<SiteSettings>(siteSettings);
  const [draftOrders, setDraftOrders] = useState<OrderRecord[]>(orders);

  // Sync incoming external updates only when the section is clean
  const prevPropsRef = React.useRef({
    products,
    brands,
    heroConfig,
    promoBanner,
    sectionVisibility,
    promoCodes,
    siteSettings,
    orders,
  });

  React.useEffect(() => {
    const prev = prevPropsRef.current;
    if (prev.products !== products) {
      setDraftProducts((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.products) ? products : curr
      );
    }
    if (prev.brands !== brands) {
      setDraftBrands((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.brands) ? brands : curr
      );
    }
    if (prev.heroConfig !== heroConfig) {
      setDraftHero((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.heroConfig) ? heroConfig : curr
      );
    }
    if (prev.promoBanner !== promoBanner) {
      setDraftPromoBanner((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.promoBanner) ? promoBanner : curr
      );
    }
    if (prev.sectionVisibility !== sectionVisibility) {
      setDraftVisibility((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.sectionVisibility) ? sectionVisibility : curr
      );
    }
    if (prev.promoCodes !== promoCodes) {
      setDraftPromoCodes((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.promoCodes) ? promoCodes : curr
      );
    }
    if (prev.siteSettings !== siteSettings) {
      setDraftSiteSettings((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.siteSettings) ? siteSettings : curr
      );
    }
    if (prev.orders !== orders) {
      setDraftOrders((curr) =>
        JSON.stringify(curr) === JSON.stringify(prev.orders) ? orders : curr
      );
    }
    prevPropsRef.current = {
      products,
      brands,
      heroConfig,
      promoBanner,
      sectionVisibility,
      promoCodes,
      siteSettings,
      orders,
    };
  }, [
    products,
    brands,
    heroConfig,
    promoBanner,
    sectionVisibility,
    promoCodes,
    siteSettings,
    orders,
  ]);

  const dirtyProducts = useMemo(
    () => JSON.stringify(draftProducts) !== JSON.stringify(products),
    [draftProducts, products]
  );
  const dirtyOrders = useMemo(
    () => JSON.stringify(draftOrders) !== JSON.stringify(orders),
    [draftOrders, orders]
  );
  const dirtyBrands = useMemo(
    () => JSON.stringify(draftBrands) !== JSON.stringify(brands),
    [draftBrands, brands]
  );
  const dirtyHero = useMemo(
    () => JSON.stringify(draftHero) !== JSON.stringify(heroConfig),
    [draftHero, heroConfig]
  );
  const dirtyPromoBanner = useMemo(
    () => JSON.stringify(draftPromoBanner) !== JSON.stringify(promoBanner),
    [draftPromoBanner, promoBanner]
  );
  const dirtyVisibility = useMemo(
    () => JSON.stringify(draftVisibility) !== JSON.stringify(sectionVisibility),
    [draftVisibility, sectionVisibility]
  );
  const dirtyPromoCodes = useMemo(
    () => JSON.stringify(draftPromoCodes) !== JSON.stringify(promoCodes),
    [draftPromoCodes, promoCodes]
  );

  const dirtyBrandsHeadings = useMemo(
    () =>
      draftSiteSettings.brandsTitle !== siteSettings.brandsTitle ||
      draftSiteSettings.brandsSubtitle !== siteSettings.brandsSubtitle ||
      draftSiteSettings.mobileBrandsTitle !== siteSettings.mobileBrandsTitle,
    [draftSiteSettings, siteSettings]
  );

  const dirtyTrust = useMemo(
    () =>
      draftSiteSettings.whyTitle !== siteSettings.whyTitle ||
      draftSiteSettings.whySubtitle !== siteSettings.whySubtitle ||
      draftSiteSettings.newsletterTitle !== siteSettings.newsletterTitle ||
      draftSiteSettings.newsletterSubtitle !== siteSettings.newsletterSubtitle ||
      draftSiteSettings.communityImage !== siteSettings.communityImage,
    [draftSiteSettings, siteSettings]
  );

  const dirtyPopup = useMemo(
    () =>
      (draftSiteSettings.popupEnabled ?? true) !== (siteSettings.popupEnabled ?? true) ||
      (draftSiteSettings.popupHeadline ?? '') !== (siteSettings.popupHeadline ?? '') ||
      (draftSiteSettings.popupDiscountBadge ?? '') !== (siteSettings.popupDiscountBadge ?? '') ||
      (draftSiteSettings.popupSubtitle ?? '') !== (siteSettings.popupSubtitle ?? '') ||
      (draftSiteSettings.popupCtaLabel ?? '') !== (siteSettings.popupCtaLabel ?? '') ||
      (draftSiteSettings.popupFooterText ?? '') !== (siteSettings.popupFooterText ?? '') ||
      (draftSiteSettings.popupImage ?? '') !== (siteSettings.popupImage ?? '') ||
      (draftSiteSettings.popupImageFit ?? 'contain') !== (siteSettings.popupImageFit ?? 'contain') ||
      (draftSiteSettings.popupDelaySeconds ?? 2) !== (siteSettings.popupDelaySeconds ?? 2) ||
      (draftSiteSettings.popupFrequency ?? 'every-visit') !==
        (siteSettings.popupFrequency ?? 'every-visit') ||
      (draftSiteSettings.popupCardColor ?? '#70201A') !==
        (siteSettings.popupCardColor ?? '#70201A') ||
      (draftSiteSettings.popupVersion ?? 1) !== (siteSettings.popupVersion ?? 1),
    [draftSiteSettings, siteSettings]
  );

  const dirtyBranding = useMemo(
    () =>
      draftSiteSettings.storeName !== siteSettings.storeName ||
      draftSiteSettings.logoUrl !== siteSettings.logoUrl ||
      draftSiteSettings.topAnnouncementLeft !== siteSettings.topAnnouncementLeft ||
      draftSiteSettings.topAnnouncementRight !== siteSettings.topAnnouncementRight ||
      draftSiteSettings.phone !== siteSettings.phone ||
      draftSiteSettings.email !== siteSettings.email ||
      draftSiteSettings.address !== siteSettings.address ||
      draftSiteSettings.copyrightText !== siteSettings.copyrightText,
    [draftSiteSettings, siteSettings]
  );

  const dirtyShipping = useMemo(
    () =>
      draftSiteSettings.freeShippingThreshold !== siteSettings.freeShippingThreshold ||
      draftSiteSettings.dhakaShippingFee !== siteSettings.dhakaShippingFee ||
      draftSiteSettings.outsideDhakaShippingFee !== siteSettings.outsideDhakaShippingFee,
    [draftSiteSettings, siteSettings]
  );

  const dirtySiteSettings =
    dirtyBrandsHeadings || dirtyTrust || dirtyPopup || dirtyBranding || dirtyShipping;

  const hasAnyUnsaved =
    dirtyProducts ||
    dirtyOrders ||
    dirtyBrands ||
    dirtyHero ||
    dirtyPromoBanner ||
    dirtyVisibility ||
    dirtyPromoCodes ||
    dirtySiteSettings;

  // Confirmation modal & Exit unsaved guard
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [exitGuardOpen, setExitGuardOpen] = useState(false);

  // Products CRUD state
  const [prodSearch, setProdSearch] = useState('');
  const [prodBrandFilter, setProdBrandFilter] = useState<BrandId | 'all'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);

  // Promo Code add state
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoPct, setNewPromoPct] = useState(10);

  // Image upload state
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const saveSiteSettingsGroup = (patch: Partial<SiteSettings>, label: string) => {
    const merged = { ...siteSettings, ...patch };
    onUpdateSiteSettings(merged);
    onNotify(`${label} saved!`);
  };

  const handleSaveAllChanges = () => {
    if (dirtyProducts) onUpdateProducts(draftProducts);
    if (dirtyOrders) onUpdateOrders(draftOrders);
    if (dirtyBrands) onUpdateBrands(draftBrands);
    if (dirtyHero) onUpdateHero(draftHero);
    if (dirtyPromoBanner) onUpdatePromoBanner(draftPromoBanner);
    if (dirtyVisibility) onUpdateVisibility(draftVisibility);
    if (dirtyPromoCodes) onUpdatePromoCodes(draftPromoCodes);
    if (dirtySiteSettings) {
      onUpdateSiteSettings({ ...siteSettings, ...draftSiteSettings });
    }
    onNotify('All changes saved and synced live!');
  };

  const handleDiscardAllChanges = () => {
    setDraftProducts(products);
    setDraftOrders(orders);
    setDraftBrands(brands);
    setDraftHero(heroConfig);
    setDraftPromoBanner(promoBanner);
    setDraftVisibility(sectionVisibility);
    setDraftPromoCodes(promoCodes);
    setDraftSiteSettings(siteSettings);
    onNotify('Discarded unsaved changes');
  };

  const handleImageFileUpload = async (
    key: string,
    file: File,
    maxDim: number,
    folder: string,
    label: string,
    applyUrl: (url: string) => void
  ) => {
    setUploadingKey(key);
    try {
      const result = await uploadStoreImage(file, { maxDim, folder });
      applyUrl(result.url);
      const sizeInfo =
        result.originalBytes > result.compressedBytes
          ? `${formatImageBytes(result.originalBytes)} → ${formatImageBytes(result.compressedBytes)}`
          : formatImageBytes(result.compressedBytes);
      if (result.storage === 'cloudinary') {
        onNotify(`${label} optimized (${sizeInfo}) & uploaded`);
      } else {
        onNotify(`${label} optimized (${sizeInfo}) & saved`);
      }
    } catch {
      onNotify('Could not process image file');
    } finally {
      setUploadingKey(null);
    }
  };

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
    return draftProducts.filter((p) => {
      const matchBrand = prodBrandFilter === 'all' || p.brand === prodBrandFilter;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brandLabel.toLowerCase().includes(q);
      return matchBrand && matchQuery;
    });
  }, [draftProducts, prodSearch, prodBrandFilter]);

  const startNewProduct = () => {
    const defaultBrand = brands[0] || { id: 'tech' as BrandId, name: 'Karomi TECH' };
    setIsCreatingProduct(true);
    setEditingProduct({
      id: `prod-${Date.now()}`,
      name: '',
      brand: defaultBrand.id,
      brandLabel: defaultBrand.name,
      category: '',
      price: 0,
      originalPrice: 0,
      discountPercent: 0,
      rating: 5.0,
      reviewsLabel: '0',
      image: '',
      featured: true,
      inStock: true,
      variants: ['Standard'],
      description: '',
      highlights: [],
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
      const nextDraft = [cleaned, ...draftProducts];
      setDraftProducts(nextDraft);
      onUpdateProducts([cleaned, ...products]);
      onNotify(`Saved new product "${cleaned.name}"!`);
    } else {
      const nextDraft = draftProducts.map((p) => (p.id === cleaned.id ? cleaned : p));
      setDraftProducts(nextDraft);
      onUpdateProducts(products.map((p) => (p.id === cleaned.id ? cleaned : p)));
      onNotify(`Saved changes to "${cleaned.name}"!`);
    }
    setEditingProduct(null);
    setIsCreatingProduct(false);
  };

  const handleDeleteProduct = (product: Product) => {
    setConfirmDialog({
      title: 'Delete Product?',
      message: `Are you sure you want to delete "${product.name}"? This will permanently remove it from your store, Firebase, and Cloudinary.`,
      confirmLabel: 'Yes, Delete Product',
      onConfirm: () => {
        if (editingProduct?.id === product.id) {
          setEditingProduct(null);
          setIsCreatingProduct(false);
        }
        setDraftProducts((prev) => prev.filter((p) => p.id !== product.id));
        onUpdateProducts(products.filter((p) => p.id !== product.id));
        onNotify(`Deleted "${product.name}" from store, Firebase & Cloudinary`);
        setConfirmDialog(null);
      },
    });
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
    dirty?: boolean;
  }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, dirty: dirtyVisibility },
    { id: 'products', label: 'Products', icon: Package, badge: draftProducts.length, dirty: dirtyProducts },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: draftOrders.length, dirty: dirtyOrders },
    {
      id: 'divisions',
      label: 'Divisions & Pages',
      icon: Layers,
      dirty: dirtyBrands || dirtyBrandsHeadings,
    },
    {
      id: 'hero',
      label: 'Hero Banner',
      icon: ImageIcon,
      dirty: dirtyHero,
    },
    {
      id: 'promo-banner',
      label: 'Promo Banner',
      icon: Megaphone,
      dirty: dirtyPromoBanner,
    },
    {
      id: 'community',
      label: 'Why Choose & Community',
      icon: Users,
      dirty: dirtyTrust,
    },
    {
      id: 'popup',
      label: 'Newsletter Popup',
      icon: Mail,
      dirty: dirtyPopup,
    },
    {
      id: 'branding',
      label: 'Header & Footer',
      icon: Globe,
      dirty: dirtyBranding,
    },
    {
      id: 'shipping',
      label: 'Delivery & Shipping',
      icon: Truck,
      dirty: dirtyShipping,
    },
    {
      id: 'promo-codes',
      label: 'Promo Codes',
      icon: Tag,
      badge: draftPromoCodes.length,
      dirty: dirtyPromoCodes,
    },
    { id: 'security', label: 'Admin Access', icon: Lock },
    { id: 'backup', label: 'Backup & Reset', icon: Database },
  ];

  const renderPopupControlCard = () => (
    <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="font-display font-extrabold text-base text-[#0A2259]">
            Website Newsletter Popup Control
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize headline, banner image, color theme, delay, and preview live.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onPreviewPopup && (
            <button
              type="button"
              onClick={() => onPreviewPopup(draftSiteSettings)}
              className="px-3 py-1.5 rounded-lg bg-[#0052CC] hover:bg-[#0041A8] text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Popup</span>
            </button>
          )}
          {(draftSiteSettings.popupFrequency ?? 'every-visit') === 'once' && (
            <button
              type="button"
              onClick={() => {
                const nextVer = (draftSiteSettings.popupVersion ?? 1) + 1;
                try {
                  window.localStorage.removeItem(
                    `karomi_popup_dismissed_v${draftSiteSettings.popupVersion ?? 1}`
                  );
                  window.localStorage.removeItem('karomi_popup_dismissed_v1');
                } catch {
                  // ignore
                }
                setDraftSiteSettings({
                  ...draftSiteSettings,
                  popupEnabled: true,
                  popupVersion: nextVer,
                });
                onNotify('Popup reset queued — click "Save Popup Settings" to apply!');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#FFF4E5] hover:bg-[#FFE8CC] border border-amber-200 text-[#B45309] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Show Again to Visitors</span>
            </button>
          )}
          <label className="flex items-center gap-2 cursor-pointer px-2.5 py-1.5 rounded-lg border border-[#D0DFF4] bg-[#F8FAFE]">
            <input
              type="checkbox"
              checked={draftSiteSettings.popupEnabled !== false}
              onChange={(e) =>
                setDraftSiteSettings({
                  ...draftSiteSettings,
                  popupEnabled: e.target.checked,
                })
              }
              className="w-4 h-4 rounded text-[#0052CC] focus:ring-[#0052CC]"
            />
            <span className="text-xs font-bold text-[#0A2259]">Enable Popup</span>
          </label>
          <SectionSaveButton
            dirty={dirtyPopup}
            label="Save Popup Settings"
            onSave={() =>
              saveSiteSettingsGroup(
                {
                  popupEnabled: draftSiteSettings.popupEnabled,
                  popupHeadline: draftSiteSettings.popupHeadline,
                  popupDiscountBadge: draftSiteSettings.popupDiscountBadge,
                  popupSubtitle: draftSiteSettings.popupSubtitle,
                  popupCtaLabel: draftSiteSettings.popupCtaLabel,
                  popupFooterText: draftSiteSettings.popupFooterText,
                  popupImage: draftSiteSettings.popupImage,
                  popupImageFit: draftSiteSettings.popupImageFit,
                  popupDelaySeconds: draftSiteSettings.popupDelaySeconds,
                  popupFrequency: draftSiteSettings.popupFrequency,
                  popupCardColor: draftSiteSettings.popupCardColor,
                  popupVersion: draftSiteSettings.popupVersion,
                },
                'Newsletter popup settings'
              )
            }
            onDiscard={() =>
              setDraftSiteSettings((curr) => ({
                ...curr,
                popupEnabled: siteSettings.popupEnabled,
                popupHeadline: siteSettings.popupHeadline,
                popupDiscountBadge: siteSettings.popupDiscountBadge,
                popupSubtitle: siteSettings.popupSubtitle,
                popupCtaLabel: siteSettings.popupCtaLabel,
                popupFooterText: siteSettings.popupFooterText,
                popupImage: siteSettings.popupImage,
                popupImageFit: siteSettings.popupImageFit,
                popupDelaySeconds: siteSettings.popupDelaySeconds,
                popupFrequency: siteSettings.popupFrequency,
                popupCardColor: siteSettings.popupCardColor,
                popupVersion: siteSettings.popupVersion,
              }))
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Popup Headline (optional — clear if banner has text)
          </label>
          <input
            type="text"
            value={draftSiteSettings.popupHeadline ?? ''}
            placeholder="Enter popup headline (optional)"
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupHeadline: e.target.value,
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Discount Badge Text (optional)
          </label>
          <input
            type="text"
            value={draftSiteSettings.popupDiscountBadge ?? ''}
            placeholder="Leave empty to hide badge"
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupDiscountBadge: e.target.value,
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Popup Subtitle / Description
          </label>
          <input
            type="text"
            value={draftSiteSettings.popupSubtitle ?? ''}
            placeholder="Enter popup description (optional)"
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupSubtitle: e.target.value,
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Button Label
          </label>
          <input
            type="text"
            value={draftSiteSettings.popupCtaLabel ?? 'SUBSCRIBE'}
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupCtaLabel: e.target.value,
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Footer Terms Note
          </label>
          <input
            type="text"
            value={draftSiteSettings.popupFooterText ?? ''}
            placeholder="Optional terms or privacy note"
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupFooterText: e.target.value,
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Banner Image Fit
          </label>
          <select
            value={draftSiteSettings.popupImageFit ?? 'contain'}
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupImageFit: e.target.value as 'contain' | 'cover',
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-semibold text-[#0A2259] bg-white"
          >
            <option value="contain">Full Graphic (No Crop)</option>
            <option value="cover">Cover / Fill Frame</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Auto-Open Delay (Seconds)
          </label>
          <input
            type="number"
            min={0}
            max={30}
            value={draftSiteSettings.popupDelaySeconds ?? 2}
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupDelaySeconds: Math.max(0, Math.min(30, Number(e.target.value) || 0)),
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
            Popup Show Frequency
          </label>
          <select
            value={draftSiteSettings.popupFrequency ?? 'every-visit'}
            onChange={(e) =>
              setDraftSiteSettings({
                ...draftSiteSettings,
                popupFrequency: e.target.value as 'every-visit' | 'once',
              })
            }
            className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-semibold text-[#0A2259] bg-white"
          >
            <option value="every-visit">Every Time Website Opens (Show on Every Visit)</option>
            <option value="once">Once Per Visitor (Remember After Closing)</option>
          </select>
        </div>
      </div>

      {/* Card Background Color Swatches */}
      <div className="pt-1">
        <label className="block text-[11px] font-bold text-[#0A2259] mb-1.5">
          Popup Card Background Color
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'Deep Maroon', color: '#70201A' },
            { label: 'Karomi Navy', color: '#0A2259' },
            { label: 'Royal Blue', color: '#0052CC' },
            { label: 'Dark Charcoal', color: '#111827' },
          ].map((preset) => (
            <button
              key={preset.color}
              type="button"
              onClick={() =>
                setDraftSiteSettings({
                  ...draftSiteSettings,
                  popupCardColor: preset.color,
                })
              }
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                (draftSiteSettings.popupCardColor || '#70201A') === preset.color
                  ? 'border-[#0052CC] bg-[#EBF2FF] text-[#0A2259]'
                  : 'border-[#D0DFF4] bg-white text-slate-600'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/15"
                style={{ backgroundColor: preset.color }}
              />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Popup Image Banner Upload */}
      <div className="pt-2">
        <label className="block text-[11px] font-bold text-[#0A2259] mb-1.5">
          Popup Top Banner Image
        </label>
        <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
          {draftSiteSettings.popupImage ? (
            <img
              src={draftSiteSettings.popupImage}
              alt="Popup Banner Preview"
              referrerPolicy="no-referrer"
              className="w-20 h-14 object-contain bg-slate-50 rounded-xl border border-[#D0DFF4] shrink-0"
            />
          ) : (
            <div className="w-20 h-14 bg-slate-50 rounded-xl border border-dashed border-[#D0DFF4] flex items-center justify-center text-slate-400 shrink-0">
              <ImageIcon className="w-5 h-5" />
            </div>
          )}
          <label className="px-4 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1.5 cursor-pointer shrink-0">
            {uploadingKey === 'popup-img' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>
              {uploadingKey === 'popup-img'
                ? 'Uploading...'
                : 'Upload Banner Image from Computer / Phone'}
            </span>
            <input
              type="file"
              accept="image/*"
              disabled={uploadingKey !== null}
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                await handleImageFileUpload(
                  'popup-img',
                  file,
                  800,
                  'karomi-store/popup',
                  'Popup banner',
                  (url) =>
                    setDraftSiteSettings((curr) => ({
                      ...curr,
                      popupImage: url,
                    }))
                );
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-dvh flex flex-col overflow-hidden max-w-[1280px] mx-auto px-3 sm:px-4 py-3 sm:py-4">
      {/* Top Admin Bar */}
      <div className="shrink-0 bg-gradient-to-r from-[#061844] via-[#0B2D78] to-[#0052CC] text-white rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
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
              {adminEmail ? ` · Signed in as ${adminEmail}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {firebaseSyncState !== 'live' && (
            <button
              type="button"
              onClick={() => onSyncToFirebase?.()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                firebaseSyncState === 'error'
                  ? 'bg-amber-500/25 border-amber-300/50 text-amber-100 hover:bg-amber-500/35'
                  : 'bg-white/15 border-white/30 text-white hover:bg-white/25'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>
                {firebaseSyncState === 'error'
                  ? 'Retry Firebase Sync'
                  : 'Sync Store to Firebase'}
              </span>
            </button>
          )}
          {onLockAdmin && (
            <button
              type="button"
              onClick={() => {
                if (hasAnyUnsaved) {
                  setExitGuardOpen(true);
                } else {
                  onLockAdmin();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (hasAnyUnsaved) {
                setExitGuardOpen(true);
              } else {
                onExitAdmin();
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#0A2259] hover:bg-sky-50 text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Live Website</span>
          </button>
        </div>
      </div>

      {/* Global Unsaved Changes Bar */}
      {hasAnyUnsaved && (
        <div className="shrink-0 mt-3 rounded-2xl border-2 border-[#FF6B00] bg-[#FFF8F3] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5 text-xs font-bold text-[#9A3412]">
            <AlertTriangle className="w-4 h-4 text-[#FF6B00] shrink-0" />
            <span>You have unsaved changes. Click Save in each section or Save All below.</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDiscardAllChanges}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Discard All
            </button>
            <button
              type="button"
              onClick={handleSaveAllChanges}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save All Changes</span>
            </button>
          </div>
        </div>
      )}

      {firebaseSyncState === 'error' && firebaseError && (
        <div className="shrink-0 mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
          <div className="flex-1 min-w-[220px]">
            <strong>Firebase Rules Action Needed:</strong> Open{' '}
            <span className="font-bold">Firestore Database → Rules</span> in your Firebase
            project (<code className="font-mono">karomi-5f478</code>) and publish read/write rules
            for your store.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const rulesText = `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /{document=**} { allow read, write: if false; }\n    match /test/connection { allow get: if true; }\n    match /site_config/storefront {\n      allow get: if true;\n      allow write: if request.resource.data.keys().hasAll(['brands','heroConfig','promoBanner','sectionVisibility','promoCodes','siteSettings'])\n                   && request.resource.data.brands is list && request.resource.data.brands.size() <= 12;\n    }\n    match /products/{productId} {\n      allow read: if true;\n      allow create, update: if request.resource.data.name is string && request.resource.data.name.size() > 0 && request.resource.data.price is number && request.resource.data.price >= 0;\n      allow delete: if true;\n    }\n    match /orders/{orderId} {\n      allow read: if true;\n      allow create: if request.resource.data.customerName is string && request.resource.data.phone is string && request.resource.data.items is list && request.resource.data.total >= 0;\n      allow update: if request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status']);\n      allow delete: if true;\n    }\n    match /subscribers/{subId} {\n      allow read: if true;\n      allow create, update: if request.resource.data.keys().hasOnly(['email', 'createdAtMs']) && request.resource.data.email is string;\n      allow delete: if false;\n    }\n  }\n}`;
                navigator.clipboard
                  ?.writeText(rulesText)
                  .then(() => onNotify('Strong Firestore rules copied! Paste & Publish in Firebase Console.'))
                  .catch(() => onNotify('Copy the rules from firestore.rules and publish in Firebase Console.'));
              }}
              className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-[11px] font-bold cursor-pointer"
            >
              Copy Rules
            </button>
            <button
              type="button"
              onClick={() => onSyncToFirebase?.()}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
            >
              Retry Sync
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Grid */}
      <div className="mt-3 sm:mt-4 flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-3 sm:gap-4">
        {/* Sidebar Navigation (Stationary while editing panel scrolls) */}
        <aside className="shrink-0 lg:col-span-3 lg:h-full bg-white rounded-2xl border border-[#D0DFF4] p-2 lg:p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#0052CC] text-white shadow-xs'
                    : 'text-[#0A2259] hover:bg-[#F3F7FF]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.dirty && (
                    <span
                      title="Unsaved changes"
                      className="w-2 h-2 rounded-full bg-[#FF6B00] shrink-0"
                    />
                  )}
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

        {/* Active Control Area (Only this panel scrolls) */}
        <div
          ref={editorScrollRef}
          className="flex-1 min-h-0 lg:col-span-9 lg:h-full overflow-y-auto overscroll-contain pr-0.5 sm:pr-1 space-y-4 pb-6"
        >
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                      Homepage Section Visibility
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Toggle sections below, then click Save Visibility to update the live storefront.
                    </p>
                  </div>
                  <SectionSaveButton
                    dirty={dirtyVisibility}
                    label="Save Visibility"
                    onSave={() => {
                      onUpdateVisibility(draftVisibility);
                      onNotify('Homepage section visibility saved!');
                    }}
                    onDiscard={() => setDraftVisibility(sectionVisibility)}
                  />
                </div>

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
                    const enabled = draftVisibility[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setDraftVisibility({
                            ...draftVisibility,
                            [item.key]: !enabled,
                          })
                        }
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

                  {/* Direct Device Image Upload */}
                  <div className="rounded-xl border border-[#DCE6F5] bg-[#F8FAFE] p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {editingProduct.image ? (
                        <img
                          src={editingProduct.image}
                          alt="Preview"
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 object-contain rounded-xl border border-[#D0DFF4] bg-white p-1.5 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl border border-dashed border-[#D0DFF4] bg-white flex items-center justify-center text-slate-400 shrink-0">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <p className="text-[11px] font-bold text-[#0A2259]">
                          Product Image
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Select a photo directly from your mobile gallery or computer folder.
                        </p>
                      </div>
                    </div>
                    <label className="px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs">
                      {uploadingKey === 'product' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {uploadingKey === 'product'
                          ? 'Uploading...'
                          : 'Upload from Mobile / Computer'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingKey !== null}
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          await handleImageFileUpload(
                            'product',
                            file,
                            800,
                            'karomi-store/products',
                            'Product image',
                            (url) => setEditingProduct({ ...editingProduct, image: url })
                          );
                        }}
                      />
                    </label>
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
                    <option value="all">All Divisions ({draftProducts.length})</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.navLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <SectionSaveButton
                    dirty={dirtyProducts}
                    label="Save Product Changes"
                    onSave={() => {
                      onUpdateProducts(draftProducts);
                      onNotify('Product changes saved!');
                    }}
                    onDiscard={() => setDraftProducts(products)}
                  />
                  <button
                    type="button"
                    onClick={startNewProduct}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Product</span>
                  </button>
                </div>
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
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 object-contain rounded-lg border border-[#E2ECFA] bg-white p-1 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg border border-dashed border-[#E2ECFA] bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                            <Package className="w-5 h-5" />
                          </div>
                        )}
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
                            setDraftProducts((prev) =>
                              prev.map((item) =>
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
                            setDraftProducts((prev) =>
                              prev.map((item) =>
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
                            editorScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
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
                      {draftProducts.length === 0
                        ? 'No products added yet. Click "Add Product" above to add your first product.'
                        : 'No products matched your current filter.'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. ORDERS MANAGER TAB */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                    Customer Orders ({draftOrders.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage order fulfillment statuses and click Save Order Changes when ready.
                  </p>
                </div>
                <SectionSaveButton
                  dirty={dirtyOrders}
                  label="Save Order Changes"
                  onSave={() => {
                    onUpdateOrders(draftOrders);
                    onNotify('Order changes saved!');
                  }}
                  onDiscard={() => setDraftOrders(orders)}
                />
              </div>

              {draftOrders.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 bg-[#F8FAFE] rounded-xl border border-[#E6EEF9]">
                  No orders have been placed yet. Complete a test checkout on the storefront to see orders here.
                </div>
              ) : (
                <div className="space-y-3">
                  {draftOrders.map((order) => {
                    const savedOrder = orders.find((o) => o.id === order.id);
                    const rowStatusDirty = Boolean(savedOrder && savedOrder.status !== order.status);
                    return (
                      <div
                        key={order.id}
                        className="rounded-xl border border-[#D0DFF4] p-4 bg-[#FAFBFD] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-extrabold text-sm text-[#0A2259]">
                              Order #{order.id}
                            </span>
                            <span className="text-xs text-slate-400">{order.createdAt}</span>
                            {order.deliveryLabel && (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                  order.deliveryLabel === 'OFFICE'
                                    ? 'bg-sky-100 text-[#0052CC]'
                                    : 'bg-orange-100 text-[#F97316]'
                                }`}
                              >
                                {order.deliveryLabel === 'OFFICE' ? (
                                  <Briefcase className="w-2.5 h-2.5" />
                                ) : (
                                  <Home className="w-2.5 h-2.5" />
                                )}
                                {order.deliveryLabel}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={order.status}
                              onChange={(e) => {
                                const nextStatus = e.target.value;
                                setDraftOrders((prev) =>
                                  prev.map((o) =>
                                    o.id === order.id ? { ...o, status: nextStatus } : o
                                  )
                                );
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-[#D0DFF4] bg-white text-xs font-bold text-[#0A2259]"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            {rowStatusDirty && (
                              <button
                                type="button"
                                onClick={() => {
                                  const nextOrders = orders.map((o) =>
                                    o.id === order.id ? { ...o, status: order.status } : o
                                  );
                                  onUpdateOrders(nextOrders);
                                  onNotify(`Order #${order.id} status set to "${order.status}"`);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0052CC] hover:bg-[#0044BB] text-white text-[11px] font-bold cursor-pointer shadow-xs"
                              >
                                <Save className="w-3 h-3" />
                                <span>Save Status</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDialog({
                                  title: `Delete Order #${order.id}?`,
                                  message: `Are you sure you want to delete Order #${order.id} for "${order.customerName}"? This cannot be undone.`,
                                  confirmLabel: 'Yes, Delete Order',
                                  onConfirm: () => {
                                    setDraftOrders((prev) =>
                                      prev.filter((o) => o.id !== order.id)
                                    );
                                    onUpdateOrders(orders.filter((o) => o.id !== order.id));
                                    onNotify(`Deleted Order #${order.id}`);
                                    setConfirmDialog(null);
                                  },
                                })
                              }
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
                            {order.customerEmail && (
                              <span className="block text-[11px] text-[#0052CC] font-medium truncate">
                                {order.customerEmail}
                              </span>
                            )}
                          </div>
                          <div>
                            <strong className="text-[#0A2259]">Phone:</strong>{' '}
                            <span className="tabular-nums font-semibold text-[#0A2259]">
                              {order.phone}
                            </span>
                          </div>
                          <div>
                            <strong className="text-[#0A2259]">Payment:</strong>{' '}
                            {order.paymentMethod.toUpperCase()} (
                            {order.area === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})
                          </div>
                        </div>

                        <div className="rounded-lg border border-[#E6EEF9] bg-white p-3 text-xs text-slate-600 space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-[#0A2259]">
                            <MapPin className="w-3.5 h-3.5 text-[#0052CC]" />
                            <span>
                              {[order.province, order.city, order.zone].filter(Boolean).join(' → ') ||
                                (order.area === 'dhaka' ? 'Dhaka Metro' : 'Outside Dhaka')}
                            </span>
                          </div>
                          <p>
                            <strong className="text-[#0A2259]">Address:</strong> {order.address}
                          </p>
                          {order.landmark && (
                            <p>
                              <strong className="text-[#0A2259]">Landmark:</strong> {order.landmark}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5 bg-white rounded-lg border border-slate-100 p-2.5 text-xs">
                          {order.items.map((item) => (
                            <div
                              key={`${item.productId}-${item.variant}`}
                              className="flex items-center justify-between gap-2 text-slate-700"
                            >
                              <span className="truncate">
                                <strong className="text-[#0A2259]">{item.name}</strong> ({item.variant}) ×{' '}
                                {item.quantity}
                              </span>
                              <span className="font-semibold tabular-nums shrink-0">
                                ৳{item.price * item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-slate-200 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500 tabular-nums">
                            Subtotal: ৳{order.subtotal}
                            {order.discount > 0 ? ` · Discount: -৳${order.discount}` : ''} · Shipping:{' '}
                            {order.shipping === 0 ? 'Free' : `৳${order.shipping}`}
                          </span>
                          <span className="font-extrabold text-[#F97316] text-sm tabular-nums">
                            Total: ৳{order.total}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. DIVISIONS & OUR BRANDS CARDS CONTROL TAB */}
          {activeTab === 'divisions' && (
            <div className="space-y-3">
              {/* Section Heading Settings for Our Brands */}
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div>
                    <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                      &quot;Our Brands&quot; Section Headings
                    </h2>
                    <p className="text-xs text-slate-500">
                      Customize section titles and edit every brand card image, name, and order below.
                    </p>
                  </div>
                  <SectionSaveButton
                    dirty={dirtyBrandsHeadings}
                    label="Save Headings"
                    onSave={() =>
                      saveSiteSettingsGroup(
                        {
                          brandsTitle: draftSiteSettings.brandsTitle,
                          brandsSubtitle: draftSiteSettings.brandsSubtitle,
                          mobileBrandsTitle: draftSiteSettings.mobileBrandsTitle,
                        },
                        'Brand section headings'
                      )
                    }
                    onDiscard={() =>
                      setDraftSiteSettings((curr) => ({
                        ...curr,
                        brandsTitle: siteSettings.brandsTitle,
                        brandsSubtitle: siteSettings.brandsSubtitle,
                        mobileBrandsTitle: siteSettings.mobileBrandsTitle,
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Desktop Title
                    </label>
                    <input
                      type="text"
                      value={draftSiteSettings.brandsTitle}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          brandsTitle: e.target.value,
                        })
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
                      value={draftSiteSettings.brandsSubtitle}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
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
                      value={draftSiteSettings.mobileBrandsTitle}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          mobileBrandsTitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#D0DFF4] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0A2259]">
                  Business Divisions &amp; Brand Cards ({draftBrands.length})
                </p>
                <SectionSaveButton
                  dirty={dirtyBrands}
                  label="Save All Divisions"
                  onSave={() => {
                    onUpdateBrands(draftBrands);
                    onNotify('Divisions & Brand cards saved!');
                  }}
                  onDiscard={() => setDraftBrands(brands)}
                />
              </div>

              {draftBrands.map((brand, idx) => (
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

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          if (idx === 0) return;
                          const copy = [...draftBrands];
                          [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                          setDraftBrands(copy);
                        }}
                        title="Move card earlier"
                        className="p-1.5 rounded-lg border border-[#D0DFF4] text-[#0A2259] hover:bg-[#F3F7FF] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === draftBrands.length - 1}
                        onClick={() => {
                          if (idx === draftBrands.length - 1) return;
                          const copy = [...draftBrands];
                          [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                          setDraftBrands(copy);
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
                          setDraftBrands((prev) =>
                            prev.map((b) =>
                              b.id === brand.id ? { ...b, visible: !isVis } : b
                            )
                          );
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
                          setDraftBrands((prev) =>
                            prev.map((b) =>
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
                          setDraftBrands((prev) =>
                            prev.map((b) =>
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
                          setDraftBrands((prev) =>
                            prev.map((b) =>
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
                          setDraftBrands((prev) =>
                            prev.map((b) =>
                              b.id === brand.id ? { ...b, tagline: e.target.value } : b
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Card Artwork Image
                      </label>
                      <div className="flex items-center gap-2.5">
                        <img
                          src={brand.image}
                          alt={brand.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 object-cover rounded-lg border border-[#D0DFF4] shrink-0"
                        />
                        <label className="flex-1 px-3 py-1.5 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center justify-center gap-1.5 cursor-pointer">
                          {uploadingKey === `brand-${brand.id}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingKey === `brand-${brand.id}`
                              ? 'Uploading...'
                              : 'Upload from Mobile / Computer'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingKey !== null}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              await handleImageFileUpload(
                                `brand-${brand.id}`,
                                file,
                                800,
                                'karomi-store/brands',
                                `${brand.navLabel} card image`,
                                (url) =>
                                  setDraftBrands((prev) =>
                                    prev.map((b) =>
                                      b.id === brand.id ? { ...b, image: url } : b
                                    )
                                  )
                              );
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
                          setDraftBrands((prev) =>
                            prev.map((b) =>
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
                            setDraftBrands((prev) =>
                              prev.map((b) =>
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

          {/* 5. HERO BANNER TAB */}
          {activeTab === 'hero' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                      Main Homepage Hero Banner
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choose &quot;Custom Full Banner&quot; if you designed a complete banner image and want it to sit cleanly edge-to-edge without side text.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Banner Mode Segmented Selector */}
                    <div className="inline-flex items-center p-1 rounded-xl bg-[#F0F5FF] border border-[#D0DFF4] shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setDraftHero({ ...draftHero, displayMode: 'full-banner' })
                        }
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          draftHero.displayMode !== 'split'
                            ? 'bg-[#0052CC] text-white shadow-xs'
                            : 'text-[#0A2259] hover:text-[#0052CC]'
                        }`}
                      >
                        Custom Full Banner
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftHero({ ...draftHero, displayMode: 'split' })
                        }
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          draftHero.displayMode === 'split'
                            ? 'bg-[#0052CC] text-white shadow-xs'
                            : 'text-[#0A2259] hover:text-[#0052CC]'
                        }`}
                      >
                        Split Text + Image
                      </button>
                    </div>
                    <SectionSaveButton
                      dirty={dirtyHero}
                      label="Save Hero Banner"
                      onSave={() => {
                        onUpdateHero(draftHero);
                        onNotify('Main Hero Banner saved!');
                      }}
                      onDiscard={() => setDraftHero(heroConfig)}
                    />
                  </div>
                </div>

                {draftHero.displayMode !== 'split' ? (
                  <div className="space-y-4">
                    {/* Primary Desktop & Optional Mobile Banner Uploads */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="rounded-xl border border-[#DCE6F5] bg-[#F8FAFE] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-[#0A2259]">
                            Desktop Banner Image *
                          </p>
                          <span className="text-[10.5px] text-slate-500">
                            Recommended: 1600×550 or 1920×650
                          </span>
                        </div>
                        <div className="rounded-lg border border-[#D0DFF4] bg-white p-1.5 flex items-center justify-center min-h-[88px] overflow-hidden">
                          <img
                            src={draftHero.image}
                            alt="Desktop banner preview"
                            referrerPolicy="no-referrer"
                            className="w-full max-h-24 object-contain rounded"
                          />
                        </div>
                        <label className="w-full px-3 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                          {uploadingKey === 'hero' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingKey === 'hero'
                              ? 'Uploading...'
                              : 'Upload Banner from Mobile / Computer'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingKey !== null}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              await handleImageFileUpload(
                                'hero',
                                file,
                                1920,
                                'karomi-store/banners',
                                'Desktop hero banner',
                                (url) =>
                                  setDraftHero((curr) => ({
                                    ...curr,
                                    image: url,
                                    displayMode: 'full-banner',
                                  }))
                              );
                            }}
                          />
                        </label>
                      </div>

                      <div className="rounded-xl border border-[#DCE6F5] bg-[#F8FAFE] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-[#0A2259]">
                            Mobile Banner Image (Optional)
                          </p>
                          {draftHero.mobileImage ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDialog({
                                  title: 'Remove Mobile Hero Image?',
                                  message:
                                    'Are you sure you want to remove the separate mobile hero image? It will be permanently deleted from Firebase and Cloudinary.',
                                  confirmLabel: 'Yes, Remove Image',
                                  onConfirm: () => {
                                    setDraftHero((curr) => ({ ...curr, mobileImage: '' }));
                                    onUpdateHero({ ...heroConfig, mobileImage: '' });
                                    onNotify('Mobile hero image deleted from Firebase & Cloudinary');
                                    setConfirmDialog(null);
                                  },
                                })
                              }
                              className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                            >
                              Remove Mobile Image
                            </button>
                          ) : (
                            <span className="text-[10.5px] text-slate-500">
                              Auto-uses Desktop if blank
                            </span>
                          )}
                        </div>
                        <div className="rounded-lg border border-[#D0DFF4] bg-white p-1.5 flex items-center justify-center min-h-[88px] overflow-hidden">
                          {draftHero.mobileImage ? (
                            <img
                              src={draftHero.mobileImage}
                              alt="Mobile banner preview"
                              referrerPolicy="no-referrer"
                              className="w-full max-h-24 object-contain rounded"
                            />
                          ) : (
                            <p className="text-[11px] text-slate-400 text-center px-3">
                              Using Desktop banner on mobile (scales cleanly with zero text cropping)
                            </p>
                          )}
                        </div>
                        <label className="w-full px-3 py-2 rounded-lg bg-white hover:bg-[#EBF2FF] border border-[#D0DFF4] text-[#0052CC] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                          {uploadingKey === 'hero-mobile' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingKey === 'hero-mobile'
                              ? 'Uploading...'
                              : 'Upload Separate Mobile Banner'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingKey !== null}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              await handleImageFileUpload(
                                'hero-mobile',
                                file,
                                1200,
                                'karomi-store/banners',
                                'Mobile hero banner',
                                (url) =>
                                  setDraftHero((curr) => ({ ...curr, mobileImage: url }))
                              );
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Custom Banner Layout, Fit & Click Destination Controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                          Banner Fit Style
                        </label>
                        <select
                          value={draftHero.bannerFit || 'contain'}
                          onChange={(e) =>
                            setDraftHero({
                              ...draftHero,
                              bannerFit: e.target.value as 'contain' | 'cover',
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-semibold text-[#0A2259] bg-white"
                        >
                          <option value="contain">Show Full Banner (No Crop)</option>
                          <option value="cover">Fill Fixed Frame (Cover)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                          Banner Width
                        </label>
                        <select
                          value={draftHero.bannerWidth || 'full'}
                          onChange={(e) =>
                            setDraftHero({
                              ...draftHero,
                              bannerWidth: e.target.value as 'container' | 'full',
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-semibold text-[#0A2259] bg-white"
                        >
                          <option value="full">Full Screen Edge-to-Edge (Recommended)</option>
                          <option value="container">Aligned Box with Side Margin</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                          When Clicked, Open Page
                        </label>
                        <select
                          value={draftHero.targetBrand}
                          onChange={(e) =>
                            setDraftHero({
                              ...draftHero,
                              targetBrand: e.target.value as BrandId | 'all',
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-semibold text-[#0A2259] bg-white"
                        >
                          <option value="all">Our Brands / All Categories</option>
                          {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.navLabel} ({b.name})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Left-Side Banner Text Overlay Controls */}
                    <div className="rounded-xl border border-[#DCE6F5] bg-[#F8FAFE] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0A2259] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draftHero.showLeftText !== false}
                            onChange={(e) =>
                              setDraftHero({
                                ...draftHero,
                                showLeftText: e.target.checked,
                              })
                            }
                            className="accent-[#0052CC]"
                          />
                          <span>Show Text on Left Side of Banner</span>
                        </label>

                        {draftHero.showLeftText !== false && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-bold text-slate-500 mr-1">
                              Text Color:
                            </span>
                            {(
                              [
                                { id: 'blue', label: 'Blue', swatch: 'bg-[#0052CC]' },
                                { id: 'black', label: 'Black', swatch: 'bg-[#111827]' },
                                { id: 'light', label: 'White', swatch: 'bg-white border border-slate-300' },
                                { id: 'orange', label: 'Orange', swatch: 'bg-[#EA580C]' },
                              ] as const
                            ).map((opt) => {
                              const activeTheme =
                                draftHero.textTheme === 'dark' ? 'blue' : draftHero.textTheme || 'blue';
                              const isSelected = activeTheme === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    setDraftHero({
                                      ...draftHero,
                                      textTheme: opt.id,
                                    })
                                  }
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'border-[#0052CC] bg-[#EBF2FF] text-[#0052CC] ring-1 ring-[#0052CC]/30'
                                      : 'border-[#D0DFF4] bg-white text-[#0A2259] hover:border-[#89ADE6]'
                                  }`}
                                >
                                  <span className={`w-3 h-3 rounded-full shrink-0 ${opt.swatch}`} />
                                  <span>{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {draftHero.showLeftText !== false ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                              Top Kicker Label
                            </label>
                            <input
                              type="text"
                              value={draftHero.kicker}
                              onChange={(e) =>
                                setDraftHero({ ...draftHero, kicker: e.target.value })
                              }
                              placeholder="e.g. Karomi Group"
                              className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] bg-white text-xs text-[#0A2259]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                              Button Text (Leave empty to hide button)
                            </label>
                            <input
                              type="text"
                              value={draftHero.ctaLabel}
                              onChange={(e) =>
                                setDraftHero({ ...draftHero, ctaLabel: e.target.value })
                              }
                              placeholder="e.g. Explore Our Brands"
                              className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] bg-white text-xs text-[#0A2259]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                              Headline Line 1
                            </label>
                            <input
                              type="text"
                              value={draftHero.headlineLine1}
                              onChange={(e) =>
                                setDraftHero({ ...draftHero, headlineLine1: e.target.value })
                              }
                              placeholder="e.g. One Brand,"
                              className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] bg-white text-xs text-[#0A2259]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                              Headline Line 2
                            </label>
                            <input
                              type="text"
                              value={draftHero.headlineLine2}
                              onChange={(e) =>
                                setDraftHero({ ...draftHero, headlineLine2: e.target.value })
                              }
                              placeholder="e.g. Many Solutions"
                              className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] bg-white text-xs text-[#0A2259]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                              Subtitle
                            </label>
                            <input
                              type="text"
                              value={draftHero.subtitle}
                              onChange={(e) =>
                                setDraftHero({ ...draftHero, subtitle: e.target.value })
                              }
                              placeholder="e.g. Smarter Choices, Better Life"
                              className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] bg-white text-xs text-[#0A2259]"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A2259] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(draftHero.showBannerCta)}
                              onChange={(e) =>
                                setDraftHero({
                                  ...draftHero,
                                  showBannerCta: e.target.checked,
                                })
                              }
                              className="accent-[#0052CC]"
                            />
                            <span>Show Floating Button on Bottom-Right Corner</span>
                          </label>
                          {draftHero.showBannerCta && (
                            <input
                              type="text"
                              value={draftHero.ctaLabel}
                              onChange={(e) =>
                                setDraftHero({ ...draftHero, ctaLabel: e.target.value })
                              }
                              placeholder="e.g. Shop Now"
                              className="px-3 py-1.5 rounded-lg border border-[#D0DFF4] bg-white text-xs text-[#0A2259] max-w-[200px]"
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Extra Slider Banners Manager */}
                    <div className="border-t border-slate-100 pt-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold text-[#0A2259]">
                            Extra Slider Banners ({(draftHero.extraBanners || []).length})
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Add multiple banners to automatically create an interactive homepage slider.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const nextExtra = [
                              ...(draftHero.extraBanners || []),
                              {
                                id: `slide-${Date.now()}`,
                                image: '/assets/karomi/hero-showcase.png',
                                mobileImage: '',
                                targetBrand: 'all' as BrandId | 'all',
                                alt: `Promotional Banner ${(draftHero.extraBanners || []).length + 2}`,
                              },
                            ];
                            setDraftHero({ ...draftHero, extraBanners: nextExtra });
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F5FF] hover:bg-[#0052CC] text-[#0052CC] hover:text-white border border-[#D0DFF4] text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Slider Banner</span>
                        </button>
                      </div>

                      {(draftHero.extraBanners || []).map((slide, sIdx) => (
                        <div
                          key={slide.id}
                          className="rounded-xl border border-[#DCE6F5] bg-[#FAFBFD] p-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={slide.image}
                              alt={slide.alt || `Slide ${sIdx + 2}`}
                              referrerPolicy="no-referrer"
                              className="w-16 h-9 object-contain rounded border border-[#D0DFF4] bg-white shrink-0"
                            />
                            <div>
                              <p className="text-xs font-bold text-[#0A2259]">
                                Slider Banner #{sIdx + 2}
                              </p>
                              <select
                                value={slide.targetBrand}
                                onChange={(e) => {
                                  const nextExtra = (draftHero.extraBanners || []).map((item) =>
                                    item.id === slide.id
                                      ? {
                                          ...item,
                                          targetBrand: e.target.value as BrandId | 'all',
                                        }
                                      : item
                                  );
                                  setDraftHero({ ...draftHero, extraBanners: nextExtra });
                                }}
                                className="mt-1 px-2 py-1 rounded border border-[#D0DFF4] bg-white text-[11px] font-semibold text-[#0A2259]"
                              >
                                <option value="all">Open All Brands</option>
                                {brands.map((b) => (
                                  <option key={b.id} value={b.id}>
                                    Open {b.navLabel}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <label className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#EBF2FF] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1.5 cursor-pointer">
                              {uploadingKey === `extra-${slide.id}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>Upload Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingKey !== null}
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  if (!file) return;
                                  await handleImageFileUpload(
                                    `extra-${slide.id}`,
                                    file,
                                    1920,
                                    'karomi-store/banners',
                                    `Slider banner #${sIdx + 2}`,
                                    (url) => {
                                      setDraftHero((curr) => ({
                                        ...curr,
                                        extraBanners: (curr.extraBanners || []).map((item) =>
                                          item.id === slide.id ? { ...item, image: url } : item
                                        ),
                                      }));
                                    }
                                  );
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDialog({
                                  title: `Delete Slider Banner #${sIdx + 2}?`,
                                  message: `Are you sure you want to remove Slider Banner #${sIdx + 2}? It will be permanently deleted from Firebase and Cloudinary.`,
                                  confirmLabel: 'Yes, Remove Slide',
                                  onConfirm: () => {
                                    setDraftHero((curr) => ({
                                      ...curr,
                                      extraBanners: (curr.extraBanners || []).filter(
                                        (item) => item.id !== slide.id
                                      ),
                                    }));
                                    onUpdateHero({
                                      ...heroConfig,
                                      extraBanners: (heroConfig.extraBanners || []).filter(
                                        (item) => item.id !== slide.id
                                      ),
                                    });
                                    onNotify(`Slider Banner #${sIdx + 2} deleted permanently`);
                                    setConfirmDialog(null);
                                  },
                                })
                              }
                              aria-label={`Remove banner slide ${sIdx + 2}`}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                          Kicker Label
                        </label>
                        <input
                          type="text"
                          value={draftHero.kicker}
                          onChange={(e) => setDraftHero({ ...draftHero, kicker: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                          CTA Button Label
                        </label>
                        <input
                          type="text"
                          value={draftHero.ctaLabel}
                          onChange={(e) => setDraftHero({ ...draftHero, ctaLabel: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                          Headline Line 1
                        </label>
                        <input
                          type="text"
                          value={draftHero.headlineLine1}
                          onChange={(e) =>
                            setDraftHero({ ...draftHero, headlineLine1: e.target.value })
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
                          value={draftHero.headlineLine2}
                          onChange={(e) =>
                            setDraftHero({ ...draftHero, headlineLine2: e.target.value })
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
                          value={draftHero.subtitle}
                          onChange={(e) => setDraftHero({ ...draftHero, subtitle: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                          Hero Showcase Image
                        </label>
                        <div className="flex gap-2.5 items-center">
                          <img
                            src={draftHero.image}
                            alt="Hero preview"
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 object-cover rounded-lg border border-[#D0DFF4] bg-[#F8FAFE] shrink-0"
                          />
                          <label className="flex-1 px-3 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center justify-center gap-1.5 cursor-pointer">
                            {uploadingKey === 'hero' ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {uploadingKey === 'hero'
                                ? 'Uploading...'
                                : 'Upload from Mobile / Computer'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingKey !== null}
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                await handleImageFileUpload(
                                  'hero',
                                  file,
                                  1920,
                                  'karomi-store/banners',
                                  'Hero banner image',
                                  (url) => setDraftHero((curr) => ({ ...curr, image: url }))
                                );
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
                          value={draftHero.scriptLine1}
                          onChange={(e) =>
                            setDraftHero({ ...draftHero, scriptLine1: e.target.value })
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
                          value={draftHero.scriptLine2}
                          onChange={(e) =>
                            setDraftHero({ ...draftHero, scriptLine2: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. PROMOTIONAL BANNER TAB */}
          {activeTab === 'promo-banner' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                      Promotional Banner (&quot;Up to 50% OFF&quot;)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Use the offer template or upload your own designed promo banner for both desktop and mobile.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="inline-flex items-center p-1 rounded-xl bg-[#F0F5FF] border border-[#D0DFF4] shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setDraftPromoBanner({
                            ...draftPromoBanner,
                            displayMode: 'custom-image',
                            showOnDesktop: true,
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          draftPromoBanner.displayMode === 'custom-image'
                            ? 'bg-[#0052CC] text-white shadow-xs'
                            : 'text-[#0A2259] hover:text-[#0052CC]'
                        }`}
                      >
                        Custom Promo Banner
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftPromoBanner({
                            ...draftPromoBanner,
                            displayMode: 'template',
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          draftPromoBanner.displayMode !== 'custom-image'
                            ? 'bg-[#0052CC] text-white shadow-xs'
                            : 'text-[#0A2259] hover:text-[#0052CC]'
                        }`}
                      >
                        Template Banner
                      </button>
                    </div>
                    <SectionSaveButton
                      dirty={dirtyPromoBanner}
                      label="Save Promo Banner"
                      onSave={() => {
                        onUpdatePromoBanner(draftPromoBanner);
                        onNotify('Promotional Banner saved!');
                      }}
                      onDiscard={() => setDraftPromoBanner(promoBanner)}
                    />
                  </div>
                </div>

                {draftPromoBanner.displayMode === 'custom-image' ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-[#DCE6F5] bg-[#F8FAFE] p-3.5 space-y-2.5">
                      <div className="rounded-lg border border-[#D0DFF4] bg-white p-1.5 flex items-center justify-center min-h-[84px] overflow-hidden">
                        <img
                          src={draftPromoBanner.image}
                          alt="Custom promo banner preview"
                          referrerPolicy="no-referrer"
                          className="w-full max-h-24 object-contain rounded"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="px-4 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                          {uploadingKey === 'promo' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingKey === 'promo'
                              ? 'Uploading...'
                              : 'Upload Promo Banner from Mobile / Computer'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingKey !== null}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              await handleImageFileUpload(
                                'promo',
                                file,
                                1600,
                                'karomi-store/banners',
                                'Promo banner image',
                                (url) =>
                                  setDraftPromoBanner((curr) => ({
                                    ...curr,
                                    image: url,
                                    displayMode: 'custom-image',
                                    showOnDesktop: true,
                                  }))
                              );
                            }}
                          />
                        </label>

                        <select
                          value={draftPromoBanner.targetBrand || 'all'}
                          onChange={(e) =>
                            setDraftPromoBanner({
                              ...draftPromoBanner,
                              targetBrand: e.target.value as BrandId | 'all' | 'promo-page',
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs font-semibold text-[#0A2259] bg-white"
                        >
                          <option value="promo-page">Open Dedicated Promo Page (All Discounts)</option>
                          <option value="all">Click opens Hot Deals / All Products</option>
                          {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              Click opens {b.navLabel}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Top Text
                      </label>
                      <input
                        type="text"
                        value={draftPromoBanner.kicker}
                        onChange={(e) =>
                          setDraftPromoBanner({ ...draftPromoBanner, kicker: e.target.value })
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
                        value={draftPromoBanner.headline}
                        onChange={(e) =>
                          setDraftPromoBanner({ ...draftPromoBanner, headline: e.target.value })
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
                        value={draftPromoBanner.subtitle}
                        onChange={(e) =>
                          setDraftPromoBanner({ ...draftPromoBanner, subtitle: e.target.value })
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
                        value={draftPromoBanner.ctaLabel}
                        onChange={(e) =>
                          setDraftPromoBanner({ ...draftPromoBanner, ctaLabel: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                        Promo Banner Image
                      </label>
                      <div className="flex gap-2.5 items-center">
                        <img
                          src={draftPromoBanner.image}
                          alt="Promo preview"
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 object-contain rounded-lg border border-[#D0DFF4] bg-[#F8FAFE] p-0.5 shrink-0"
                        />
                        <label className="flex-1 px-3 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center justify-center gap-1.5 cursor-pointer">
                          {uploadingKey === 'promo' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingKey === 'promo'
                              ? 'Uploading...'
                              : 'Upload from Mobile / Computer'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingKey !== null}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              await handleImageFileUpload(
                                'promo',
                                file,
                                1600,
                                'karomi-store/banners',
                                'Promo banner image',
                                (url) =>
                                  setDraftPromoBanner((curr) => ({ ...curr, image: url }))
                              );
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="flex items-end pb-1.5">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A2259] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(draftPromoBanner.showOnDesktop)}
                          onChange={(e) =>
                            setDraftPromoBanner({
                              ...draftPromoBanner,
                              showOnDesktop: e.target.checked,
                            })
                          }
                          className="accent-[#0052CC]"
                        />
                        <span>Also Show Promo Banner on Desktop</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 7. WHY CHOOSE & COMMUNITY TAB */}
          {activeTab === 'community' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                    Why Choose &amp; Join Our Community ({subscribers.length} Subscribers)
                  </h2>
                  <SectionSaveButton
                    dirty={dirtyTrust}
                    label="Save Trust & Community"
                    onSave={() =>
                      saveSiteSettingsGroup(
                        {
                          whyTitle: draftSiteSettings.whyTitle,
                          whySubtitle: draftSiteSettings.whySubtitle,
                          newsletterTitle: draftSiteSettings.newsletterTitle,
                          newsletterSubtitle: draftSiteSettings.newsletterSubtitle,
                          communityImage: draftSiteSettings.communityImage,
                        },
                        'Trust & Community settings'
                      )
                    }
                    onDiscard={() =>
                      setDraftSiteSettings((curr) => ({
                        ...curr,
                        whyTitle: siteSettings.whyTitle,
                        whySubtitle: siteSettings.whySubtitle,
                        newsletterTitle: siteSettings.newsletterTitle,
                        newsletterSubtitle: siteSettings.newsletterSubtitle,
                        communityImage: siteSettings.communityImage,
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Why Choose Heading
                    </label>
                    <input
                      type="text"
                      value={draftSiteSettings.whyTitle}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          whyTitle: e.target.value,
                        })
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
                      value={draftSiteSettings.whySubtitle}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          whySubtitle: e.target.value,
                        })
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
                      value={draftSiteSettings.newsletterTitle}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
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
                      value={draftSiteSettings.newsletterSubtitle}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          newsletterSubtitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>

                {/* Community Right-Side Image (Direct Device Upload + Preview) */}
                <div className="pt-1">
                  <label className="block text-[11px] font-bold text-[#0A2259] mb-1.5">
                    Join Our Community Right Image
                  </label>
                  <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
                    <img
                      src={draftSiteSettings.communityImage || '/assets/karomi/community-woman.png'}
                      alt="Community box preview"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-cover object-top rounded-xl border border-[#D0DFF4] bg-[#093287] shrink-0"
                    />
                    <label className="px-4 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                      {uploadingKey === 'community' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {uploadingKey === 'community'
                          ? 'Uploading...'
                          : 'Upload Photo from Mobile / Computer'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingKey !== null}
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          await handleImageFileUpload(
                            'community',
                            file,
                            640,
                            'karomi-store/community',
                            'Community photo',
                            (url) =>
                              setDraftSiteSettings((curr) => ({
                                ...curr,
                                communityImage: url,
                              }))
                          );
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

          {/* 8. NEWSLETTER POPUP TAB */}
          {activeTab === 'popup' && (
            <div className="space-y-4">
              {renderPopupControlCard()}
            </div>
          )}

          {/* 9. HEADER, FOOTER & STORE BRANDING TAB */}
          {activeTab === 'branding' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                    Store Branding, Header &amp; Footer Settings
                  </h2>
                  <SectionSaveButton
                    dirty={dirtyBranding}
                    label="Save Header & Footer"
                    onSave={() =>
                      saveSiteSettingsGroup(
                        {
                          storeName: draftSiteSettings.storeName,
                          logoUrl: draftSiteSettings.logoUrl,
                          topAnnouncementLeft: draftSiteSettings.topAnnouncementLeft,
                          topAnnouncementRight: draftSiteSettings.topAnnouncementRight,
                          phone: draftSiteSettings.phone,
                          email: draftSiteSettings.email,
                          address: draftSiteSettings.address,
                          copyrightText: draftSiteSettings.copyrightText,
                        },
                        'Header & Footer settings'
                      )
                    }
                    onDiscard={() =>
                      setDraftSiteSettings((curr) => ({
                        ...curr,
                        storeName: siteSettings.storeName,
                        logoUrl: siteSettings.logoUrl,
                        topAnnouncementLeft: siteSettings.topAnnouncementLeft,
                        topAnnouncementRight: siteSettings.topAnnouncementRight,
                        phone: siteSettings.phone,
                        email: siteSettings.email,
                        address: siteSettings.address,
                        copyrightText: siteSettings.copyrightText,
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Store Name
                    </label>
                    <input
                      type="text"
                      value={draftSiteSettings.storeName}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          storeName: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Store Logo Image
                    </label>
                    <div className="flex gap-2.5 items-center">
                      <img
                        src={draftSiteSettings.logoUrl}
                        alt="Logo preview"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 object-contain rounded-lg border border-[#D0DFF4] bg-[#F8FAFE] p-1 shrink-0"
                      />
                      <label className="flex-1 px-3 py-2 rounded-lg bg-[#F0F5FF] hover:bg-[#E2ECFA] border border-[#D0DFF4] text-[11px] font-bold text-[#0052CC] inline-flex items-center justify-center gap-1.5 cursor-pointer">
                        {uploadingKey === 'logo' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {uploadingKey === 'logo'
                            ? 'Uploading...'
                            : 'Upload Logo from Mobile / Computer'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingKey !== null}
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            await handleImageFileUpload(
                              'logo',
                              file,
                              512,
                              'karomi-store/branding',
                              'Store logo',
                              (url) =>
                                setDraftSiteSettings((curr) => ({ ...curr, logoUrl: url }))
                            );
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Top Bar Left Notice
                    </label>
                    <input
                      type="text"
                      value={draftSiteSettings.topAnnouncementLeft}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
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
                      value={draftSiteSettings.topAnnouncementRight}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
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
                      value={draftSiteSettings.phone}
                      onChange={(e) =>
                        setDraftSiteSettings({ ...draftSiteSettings, phone: e.target.value })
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
                      value={draftSiteSettings.email}
                      onChange={(e) =>
                        setDraftSiteSettings({ ...draftSiteSettings, email: e.target.value })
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
                      value={draftSiteSettings.address}
                      onChange={(e) =>
                        setDraftSiteSettings({ ...draftSiteSettings, address: e.target.value })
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
                      value={draftSiteSettings.copyrightText}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          copyrightText: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 10. DELIVERY & SHIPPING RULES TAB */}
          {activeTab === 'shipping' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                    Delivery &amp; Free Shipping Rules
                  </h2>
                  <SectionSaveButton
                    dirty={dirtyShipping}
                    label="Save Shipping Rules"
                    onSave={() =>
                      saveSiteSettingsGroup(
                        {
                          freeShippingThreshold: draftSiteSettings.freeShippingThreshold,
                          dhakaShippingFee: draftSiteSettings.dhakaShippingFee,
                          outsideDhakaShippingFee: draftSiteSettings.outsideDhakaShippingFee,
                        },
                        'Shipping rules'
                      )
                    }
                    onDiscard={() =>
                      setDraftSiteSettings((curr) => ({
                        ...curr,
                        freeShippingThreshold: siteSettings.freeShippingThreshold,
                        dhakaShippingFee: siteSettings.dhakaShippingFee,
                        outsideDhakaShippingFee: siteSettings.outsideDhakaShippingFee,
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0A2259] mb-1">
                      Free Shipping Minimum (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draftSiteSettings.freeShippingThreshold}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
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
                      value={draftSiteSettings.dhakaShippingFee}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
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
                      value={draftSiteSettings.outsideDhakaShippingFee}
                      onChange={(e) =>
                        setDraftSiteSettings({
                          ...draftSiteSettings,
                          outsideDhakaShippingFee: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D0DFF4] text-xs text-[#0A2259]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 11. PROMO & COUPON CODES TAB */}
          {activeTab === 'promo-codes' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <h2 className="font-display font-extrabold text-base text-[#0A2259] flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#FF6B00]" />
                    <span>Promo &amp; Coupon Codes</span>
                  </h2>
                  <SectionSaveButton
                    dirty={dirtyPromoCodes}
                    label="Save Promo Codes"
                    onSave={() => {
                      onUpdatePromoCodes(draftPromoCodes);
                      onNotify('Promo codes saved!');
                    }}
                    onDiscard={() => setDraftPromoCodes(promoCodes)}
                  />
                </div>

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
                      if (draftPromoCodes.some((p) => p.code === code)) {
                        onNotify('Promo code already exists');
                        return;
                      }
                      setDraftPromoCodes([
                        ...draftPromoCodes,
                        { code, discountPercent: newPromoPct, active: true },
                      ]);
                      setNewPromoCode('');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0041A8] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Coupon
                  </button>
                </div>

                <div className="divide-y divide-slate-100 border border-[#E2ECFA] rounded-xl overflow-hidden">
                  {draftPromoCodes.map((rule) => (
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
                            setDraftPromoCodes((prev) =>
                              prev.map((r) =>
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
                            setConfirmDialog({
                              title: `Delete Promo Code "${rule.code}"?`,
                              message: `Are you sure you want to delete the coupon "${rule.code}" (${rule.discountPercent}% OFF)?`,
                              confirmLabel: 'Yes, Delete Coupon',
                              onConfirm: () => {
                                setDraftPromoCodes((prev) =>
                                  prev.filter((r) => r.code !== rule.code)
                                );
                                onUpdatePromoCodes(
                                  promoCodes.filter((r) => r.code !== rule.code)
                                );
                                onNotify(`Deleted promo code ${rule.code}`);
                                setConfirmDialog(null);
                              },
                            })
                          }
                          aria-label={`Delete promo code ${rule.code}`}
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {draftPromoCodes.length === 0 && (
                    <div className="p-5 text-center text-xs text-slate-500 bg-white">
                      No promo codes added yet. Add a coupon code above.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 12. FIREBASE ADMIN ACCESS TAB */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Firebase Admin Authentication
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Admin Panel access is controlled directly by <strong>Firebase Authentication (Email &amp; Password)</strong>. You can add, change passwords, or disable admin accounts anytime in your Firebase Console under <strong>Authentication → Users</strong>.
                </p>
                {adminEmail && (
                  <p className="text-xs font-semibold text-[#0052CC]">
                    Current Admin Session: {adminEmail}
                  </p>
                )}
                {onLockAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      if (hasAnyUnsaved) {
                        setExitGuardOpen(true);
                      } else {
                        onLockAdmin();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A2259] hover:bg-[#0052CC] text-white text-xs font-bold cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Admin Session Now</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 13. BACKUP, RESTORE & RESET TAB */}
          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#D0DFF4] p-5 space-y-3">
                <h2 className="font-display font-extrabold text-base text-[#0A2259]">
                  Backup, Restore &amp; Reset Website
                </h2>
                <p className="text-xs text-slate-500">
                  Download a full JSON backup anytime, restore from backup, or reset everything to factory defaults.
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
                    onClick={() =>
                      setConfirmDialog({
                        title: 'Reset Everything to Default?',
                        message:
                          'Are you sure you want to erase all custom products, banners, divisions, and settings and restore factory defaults? This cannot be undone.',
                        confirmLabel: 'Yes, Reset Website',
                        onConfirm: () => {
                          onResetAllDefaults();
                          onNotify('Website restored to default settings');
                          setConfirmDialog(null);
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Everything to Default</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete / Destructive Action Confirmation Modal */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setConfirmDialog(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#D0DFF4] shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-extrabold text-base text-[#0A2259]">
                  {confirmDialog.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {confirmDialog.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                aria-label="Close confirmation dialog"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Guard Modal When Leaving Admin */}
      {exitGuardOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setExitGuardOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#D0DFF4] shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#FF6B00] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-extrabold text-base text-[#0A2259]">
                  Unsaved Changes
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  You have unsaved changes in the Admin Panel. Would you like to save them before viewing the live website?
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setExitGuardOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDiscardAllChanges();
                  setExitGuardOpen(false);
                  onExitAdmin();
                }}
                className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
              >
                Discard &amp; Exit
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSaveAllChanges();
                  setExitGuardOpen(false);
                  onExitAdmin();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save All &amp; Exit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
