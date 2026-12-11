export type BrandId = 'tech' | 'fashion' | 'beauty' | 'care' | 'home-living';

export type PageId = 'home' | BrandId | 'promo-page' | 'admin';

export interface BrandInfo {
  id: BrandId;
  slug: string;
  navLabel: string;
  name: string;
  subLabel: string;
  categoryLabel: string;
  image: string;
  cardBg: string;
  cardBorder: string;
  heroGradient: string;
  accentColor: string;
  tagline: string;
  description: string;
  visible?: boolean;
  showCardCaption?: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: BrandId;
  brandLabel: string;
  category: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewsLabel: string;
  image: string;
  featured: boolean;
  inStock: boolean;
  variants: string[];
  description: string;
  highlights: string[];
}

export interface ExtraHeroBanner {
  id: string;
  image: string;
  mobileImage?: string;
  targetBrand: BrandId | 'all';
  alt?: string;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  headlineLine1: string;
  headlineLine2: string;
  subtitle: string;
  ctaLabel: string;
  targetBrand: BrandId | 'all';
  scriptLine1: string;
  scriptLine2: string;
  image: string;
  displayMode?: 'split' | 'full-banner';
  mobileImage?: string;
  bannerFit?: 'contain' | 'cover';
  bannerWidth?: 'container' | 'full';
  showLeftText?: boolean;
  textTheme?: 'dark' | 'light' | 'blue' | 'black' | 'orange';
  showBannerCta?: boolean;
  extraBanners?: ExtraHeroBanner[];
}

export interface PromoBannerConfig {
  kicker: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  highlights: [string, string, string];
  displayMode?: 'template' | 'custom-image';
  showOnDesktop?: boolean;
  targetBrand?: BrandId | 'all' | 'promo-page';
}

export interface SectionVisibility {
  hero: boolean;
  brands: boolean;
  featuredProducts: boolean;
  promoBanner: boolean;
  trustAndCommunity: boolean;
}

export interface PromoCodeRule {
  code: string;
  discountPercent: number;
  active: boolean;
}

export interface SiteSettings {
  storeName: string;
  logoUrl: string;
  topAnnouncementLeft: string;
  topAnnouncementRight: string;
  phone: string;
  email: string;
  address: string;
  footerTagline: string;
  copyrightText: string;
  freeShippingThreshold: number;
  dhakaShippingFee: number;
  outsideDhakaShippingFee: number;
  whyTitle: string;
  whySubtitle: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  communityImage: string;
  brandsTitle: string;
  brandsSubtitle: string;
  mobileBrandsTitle: string;
  adminPin: string;
  popupEnabled?: boolean;
  popupTitle?: string;
  popupSubtitle?: string;
  popupDiscountBadge?: string;
  popupImage?: string;
  popupHeadline?: string;
  popupCtaLabel?: string;
  popupFooterText?: string;
  popupBgColor?: string;
  popupCardColor?: string;
  popupImageFit?: 'contain' | 'cover';
  popupDelaySeconds?: number;
  popupVersion?: number;
  popupFrequency?: 'every-visit' | 'once';
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface CustomerProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  phone?: string;
  province?: string;
  city?: string;
  zone?: string;
  landmark?: string;
  deliveryLabel?: 'OFFICE' | 'HOME';
  address?: string;
  area?: 'dhaka' | 'outside';
  createdAtMs?: number;
  lastLoginAtMs?: number;
}

export interface OrderRecord {
  id: string;
  userId?: string;
  customerEmail?: string;
  createdAt: string;
  customerName: string;
  phone: string;
  province?: string;
  city?: string;
  zone?: string;
  landmark?: string;
  deliveryLabel?: 'OFFICE' | 'HOME';
  address: string;
  area: 'dhaka' | 'outside';
  paymentMethod: 'cod' | 'bkash' | 'card';
  items: Array<{
    productId: string;
    name: string;
    variant: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: string;
}

export const BRANDS: BrandInfo[] = [
  {
    id: 'tech',
    slug: 'tech',
    navLabel: 'Tech & Gadgets',
    name: 'Karomi TECH',
    subLabel: 'TECH',
    categoryLabel: 'Mobile Accessories & Gadgets',
    image: '/assets/karomi/brand-tech.webp',
    cardBg: 'bg-gradient-to-b from-[#F4F9FF] via-[#EAF3FF] to-[#DFEEFF]',
    cardBorder: 'border-[#CFE3FF]',
    heroGradient: 'from-[#061844] via-[#0B3B99] to-[#0052CC]',
    accentColor: '#0052CC',
    tagline: 'Engineered for Speed & Daily Protection',
    description: 'Precision tempered glass, GaN fast chargers, shockproof cases, and wireless audio gear.',
  },
  {
    id: 'fashion',
    slug: 'fashion',
    navLabel: 'Fashion',
    name: 'Karomi FASHION',
    subLabel: 'FASHION',
    categoryLabel: "Men's & Women's Fashion",
    image: '/assets/karomi/brand-fashion.webp',
    cardBg: 'bg-gradient-to-b from-[#FFF9F4] via-[#FFF0E4] to-[#FFE4CE]',
    cardBorder: 'border-[#FCD9BD]',
    heroGradient: 'from-[#7C2D12] via-[#C2410C] to-[#EA580C]',
    accentColor: '#EA580C',
    tagline: 'Tailored Comfort for Every Season',
    description: 'Breathable everyday apparel, polo shirts, pleated tunics, and seasonal wardrobe staples.',
  },
  {
    id: 'beauty',
    slug: 'beauty',
    navLabel: 'Beauty',
    name: 'Karomi BEAUTY',
    subLabel: 'BEAUTY',
    categoryLabel: 'Cosmetics & Skincare',
    image: '/assets/karomi/brand-beauty.webp',
    cardBg: 'bg-gradient-to-b from-[#FFF7FA] via-[#FFEBF2] to-[#FFDCE9]',
    cardBorder: 'border-[#FBCFE8]',
    heroGradient: 'from-[#831843] via-[#BE185D] to-[#DB2777]',
    accentColor: '#DB2777',
    tagline: 'Effortless Glow & Signature Scents',
    description: 'Long-wear velvet cosmetics, radiant serums, and signature floral-amber fragrances.',
  },
  {
    id: 'care',
    slug: 'care',
    navLabel: 'Personal Care',
    name: 'Karomi CARE',
    subLabel: 'CARE',
    categoryLabel: 'Personal Care & Wellness',
    image: '/assets/karomi/brand-care.webp',
    cardBg: 'bg-gradient-to-b from-[#F4FCF6] via-[#E8FAEC] to-[#D7F5DF]',
    cardBorder: 'border-[#BBF7D0]',
    heroGradient: 'from-[#14532D] via-[#15803D] to-[#16A34A]',
    accentColor: '#15803D',
    tagline: 'Botanical Purity for Everyday Care',
    description: 'Gentle plant-derived lotions, herbal cleansers, and dermatologist-tested family hygiene.',
  },
  {
    id: 'home-living',
    slug: 'home-living',
    navLabel: 'Home & Living',
    name: 'Karomi HOME',
    subLabel: 'HOME',
    categoryLabel: 'Home & Lifestyle',
    image: '/assets/karomi/brand-home.webp',
    cardBg: 'bg-gradient-to-b from-[#F7F6FF] via-[#ECEBFF] to-[#E0DEFF]',
    cardBorder: 'border-[#C7D2FE]',
    heroGradient: 'from-[#312E81] via-[#4338CA] to-[#6D28D9]',
    accentColor: '#5B21B6',
    tagline: 'Thoughtful Essentials for Modern Living',
    description: 'Tri-ply stainless cookware, ceramic drinkware, and smart home organization.',
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-group',
    kicker: 'Karomi Group',
    headlineLine1: 'One Brand,',
    headlineLine2: 'Many Solutions',
    subtitle: 'Smarter Choices, Better Life',
    ctaLabel: 'Explore Our Brands',
    targetBrand: 'all',
    scriptLine1: 'More Than a Brand...',
    scriptLine2: 'A Better Tomorrow',
    image: '/assets/karomi/hero-showcase.png',
    displayMode: 'full-banner',
    bannerFit: 'contain',
    bannerWidth: 'full',
    showLeftText: true,
    textTheme: 'dark',
  },
];

export const LEGACY_DEFAULT_PRODUCT_IDS: readonly string[] = [
  'tempered-glass',
  'back-cover-case',
  'camera-lens-protector',
  'fast-charger-33w',
  'type-c-data-cable',
  'mobile-phone-holder',
  'karomi-classic-polo',
  'karomi-summer-tunic',
  'karomi-eau-de-parfum',
  'karomi-velvet-lip-set',
  'karomi-botanical-lotion',
  'karomi-herbal-cleanser',
  'karomi-steel-cookware',
  'karomi-smart-earbuds',
  'karomi-linen-shirt',
  'karomi-denim-jacket',
  'karomi-hydra-serum',
  'karomi-silk-compact',
  'karomi-oat-soap-duo',
  'karomi-tea-tree-wash',
  'karomi-ceramic-mug-set',
  'karomi-thermo-flask',
  'karomi-storage-jars',
];

export const LEGACY_DEFAULT_PROMO_CODES: readonly string[] = ['KAROMI10', 'WELCOME15'];

export const PRODUCTS: Product[] = [];

export const FREE_SHIPPING_THRESHOLD = 1000;

export const DEFAULT_PROMO_BANNER: PromoBannerConfig = {
  kicker: 'Up to',
  headline: '50% OFF',
  subtitle: 'On Selected Items',
  ctaLabel: 'Shop Now',
  image: '/assets/karomi/promo-cart-gifts.png',
  highlights: ['Premium Quality', 'Trusted Brand', 'Fast Delivery'],
  targetBrand: 'promo-page',
};

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  hero: true,
  brands: true,
  featuredProducts: true,
  promoBanner: true,
  trustAndCommunity: true,
};

export const DEFAULT_PROMO_CODES: PromoCodeRule[] = [];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  storeName: 'Karomi Group',
  logoUrl: '/assets/karomi/logo-karomi.png',
  topAnnouncementLeft: 'Free Delivery on Orders Over ৳1,000',
  topAnnouncementRight: '100% Authentic Karomi Products',
  phone: '+880 1234 567890',
  email: 'info@karomi.com',
  address: 'Dhaka, Bangladesh',
  footerTagline: 'Innovating Today, Inspiring Tomorrow',
  copyrightText: '© 2025 Karomi Group. All Rights Reserved.',
  freeShippingThreshold: 1000,
  dhakaShippingFee: 60,
  outsideDhakaShippingFee: 120,
  whyTitle: 'Why Choose Karomi?',
  whySubtitle: 'Because you deserve the best!',
  newsletterTitle: 'Join Our Community',
  newsletterSubtitle: 'Get the latest updates and offers.',
  communityImage: '/assets/karomi/community-woman.png',
  brandsTitle: 'Our Brands',
  brandsSubtitle: 'Explore Our Specialized Brands',
  mobileBrandsTitle: 'Our Business Divisions',
  adminPin: '',
  popupEnabled: false,
  popupTitle: '',
  popupSubtitle: '',
  popupDiscountBadge: '',
  popupImage: '',
  popupHeadline: '',
  popupCtaLabel: 'SUBSCRIBE',
  popupFooterText: '',
  popupBgColor: '#3B1230',
  popupCardColor: '#70201A',
  popupImageFit: 'contain',
  popupDelaySeconds: 2,
  popupVersion: 1,
  popupFrequency: 'every-visit',
};
