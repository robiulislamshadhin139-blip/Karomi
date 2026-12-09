export type BrandId = 'tech' | 'fashion' | 'beauty' | 'care' | 'home-living';

export type PageId = 'home' | BrandId | 'admin';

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
}

export interface PromoBannerConfig {
  kicker: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  highlights: [string, string, string];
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
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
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
  },
  {
    id: 'slide-tech',
    kicker: 'Karomi Tech',
    headlineLine1: 'Power Up Your',
    headlineLine2: 'Everyday Gear',
    subtitle: 'Fast Chargers, Cases & Crystal Glass',
    ctaLabel: 'Shop Karomi Tech',
    targetBrand: 'tech',
    scriptLine1: 'Engineered for Speed...',
    scriptLine2: 'Built to Protect',
    image: '/assets/karomi/brand-tech.webp',
  },
  {
    id: 'slide-beauty',
    kicker: 'Karomi Beauty & Fashion',
    headlineLine1: 'Signature Style,',
    headlineLine2: 'Effortless Glow',
    subtitle: 'Curated Apparel, Scents & Skincare',
    ctaLabel: 'Shop Fashion & Beauty',
    targetBrand: 'beauty',
    scriptLine1: 'Crafted with Care...',
    scriptLine2: 'Made for Confidence',
    image: '/assets/karomi/brand-beauty.webp',
  },
  {
    id: 'slide-home',
    kicker: 'Karomi Home & Care',
    headlineLine1: 'Elevated Living,',
    headlineLine2: 'Every Single Day',
    subtitle: 'Cookware, Botanical Care & More',
    ctaLabel: 'Shop Home & Care',
    targetBrand: 'home-living',
    scriptLine1: 'Comfort at Home...',
    scriptLine2: 'Trusted Since 2025',
    image: '/assets/karomi/brand-home.webp',
  },
];

export const PRODUCTS: Product[] = [
  // Exact 6 Featured Products matching mockup
  {
    id: 'tempered-glass',
    name: 'Tempered Glass',
    brand: 'tech',
    brandLabel: 'Karomi Tech',
    category: 'Screen Protection',
    price: 199,
    originalPrice: 280,
    discountPercent: 30,
    rating: 4.8,
    reviewsLabel: '12k',
    image: '/assets/karomi/prod-tempered-glass.png',
    featured: true,
    inStock: true,
    variants: ['iPhone 15 / 16 Pro', 'iPhone 14 Pro Max', 'Samsung S24 Ultra', 'Universal 6.7"'],
    description: '9H hardness edge-to-edge oleophobic tempered glass with bubble-free alignment tray and ultra-clear HD transparency.',
    highlights: ['9H scratch & impact defense', 'Anti-fingerprint coating', 'Case-friendly curved edges'],
  },
  {
    id: 'back-cover-case',
    name: 'Back Cover & Case',
    brand: 'tech',
    brandLabel: 'Karomi Tech',
    category: 'Protective Cases',
    price: 299,
    originalPrice: 399,
    discountPercent: 25,
    rating: 4.7,
    reviewsLabel: '8k',
    image: '/assets/karomi/prod-back-cover.png',
    featured: true,
    inStock: true,
    variants: ['Crimson Pink', 'Cobalt Blue', 'Forest Green', 'Midnight Slate'],
    description: 'Soft-touch liquid silicone back cover with microfiber inner lining and raised camera lip protection.',
    highlights: ['Shock-absorbing corners', 'Microfiber scratch-free interior', 'Wireless charging compatible'],
  },
  {
    id: 'camera-lens-protector',
    name: 'Camera Lens Protector',
    brand: 'tech',
    brandLabel: 'Karomi Tech',
    category: 'Lens Defense',
    price: 149,
    originalPrice: 199,
    discountPercent: 20,
    rating: 4.6,
    reviewsLabel: '6k',
    image: '/assets/karomi/prod-camera-lens.png',
    featured: true,
    inStock: true,
    variants: ['Titanium Black', 'Clear Sapphire', 'Deep Blue'],
    description: 'Optical-grade sapphire glass camera ring shield engineered for zero night-flash glare and dust resistance.',
    highlights: ['99.9% optical light clarity', 'Anti-glare night photo ring', 'Precision 1:1 adhesive fit'],
  },
  {
    id: 'fast-charger-33w',
    name: 'Fast Charger 33W',
    brand: 'tech',
    brandLabel: 'Karomi Tech',
    category: 'Charging Adapters',
    price: 599,
    originalPrice: 799,
    discountPercent: 25,
    rating: 4.8,
    reviewsLabel: '10k',
    image: '/assets/karomi/prod-fast-charger.png',
    featured: true,
    inStock: true,
    variants: ['33W Dual Port (USB-C + A)', '33W UK 3-Pin'],
    description: 'Compact GaN 33W PD + QC 3.0 fast charger with multi-layer thermal and surge protection.',
    highlights: ['0% to 55% in 30 mins', 'Smart thermal regulation', 'Surge & short-circuit guard'],
  },
  {
    id: 'type-c-data-cable',
    name: 'Type-C Data Cable',
    brand: 'tech',
    brandLabel: 'Karomi Tech',
    category: 'Cables & Sync',
    price: 149,
    originalPrice: 199,
    discountPercent: 20,
    rating: 4.7,
    reviewsLabel: '7k',
    image: '/assets/karomi/prod-type-c-cable.png',
    featured: true,
    inStock: true,
    variants: ['1.2m Braided Black', '2.0m Braided Black', 'USB-A to Type-C'],
    description: 'Reinforced 60W high-speed USB-C charging and 480Mbps data sync cable tested for 15,000+ bends.',
    highlights: ['60W Power Delivery ready', 'Tangle-free reinforced jacket', 'Aluminum alloy connectors'],
  },
  {
    id: 'mobile-phone-holder',
    name: 'Mobile Phone Holder',
    brand: 'tech',
    brandLabel: 'Karomi Tech',
    category: 'Desk Stands',
    price: 249,
    originalPrice: 349,
    discountPercent: 15,
    rating: 4.6,
    reviewsLabel: '5k',
    image: '/assets/karomi/prod-phone-holder.png',
    featured: true,
    inStock: true,
    variants: ['Matte Carbon Black', 'Space Silver'],
    description: 'Weighted foldable aluminum desk stand with 270-degree dual-hinge tilt and anti-slip silicone cradle.',
    highlights: ['Foldable pocket-ready hinge', 'Weighted non-slip base', 'Clear charging cable pass-through'],
  },
  // Additional products across Karomi Fashion, Beauty, Care, Home & Tech
  {
    id: 'karomi-classic-polo',
    name: 'Essential Pique Polo',
    brand: 'fashion',
    brandLabel: 'Karomi Fashion',
    category: "Men's Apparel",
    price: 790,
    originalPrice: 1050,
    discountPercent: 25,
    rating: 4.8,
    reviewsLabel: '2.4k',
    image: '/assets/karomi/brand-fashion.webp',
    featured: false,
    inStock: true,
    variants: ['Royal Blue · M', 'Royal Blue · L', 'Royal Blue · XL'],
    description: '100% combed cotton pique polo tailored for breathability and structured collar retention.',
    highlights: ['220 GSM breathable cotton', 'Pre-shrunk colorfast dye', 'Signature Karomi chest embroidery'],
  },
  {
    id: 'karomi-summer-tunic',
    name: 'Pleated Everyday Tunic',
    brand: 'fashion',
    brandLabel: 'Karomi Fashion',
    category: "Women's Apparel",
    price: 1150,
    originalPrice: 1490,
    discountPercent: 23,
    rating: 4.9,
    reviewsLabel: '1.9k',
    image: '/assets/karomi/brand-fashion.webp',
    featured: false,
    inStock: true,
    variants: ['Coral Rose · S', 'Coral Rose · M', 'Coral Rose · L'],
    description: 'Lightweight soft-drape everyday tunic with flattering pleated waist and breathable sleeves.',
    highlights: ['Soft airy woven viscose', 'Fade-resistant pastel finish', 'All-day comfort fit'],
  },
  {
    id: 'karomi-eau-de-parfum',
    name: 'Karomi Signature Parfum',
    brand: 'beauty',
    brandLabel: 'Karomi Beauty',
    category: 'Fragrance',
    price: 1290,
    originalPrice: 1650,
    discountPercent: 22,
    rating: 4.9,
    reviewsLabel: '3.1k',
    image: '/assets/karomi/hero-showcase.png',
    featured: false,
    inStock: true,
    variants: ['50ml Eau de Parfum', '100ml Eau de Parfum'],
    description: 'Warm amber, bergamot blossom, and sandalwood long-lasting eau de parfum crafted for day-to-night wear.',
    highlights: ['10+ hour skin longevity', 'French-inspired botanical notes', 'Crystal glass atomizer'],
  },
  {
    id: 'karomi-velvet-lip-set',
    name: 'Velvet Matte Lip & Mist Duo',
    brand: 'beauty',
    brandLabel: 'Karomi Beauty',
    category: 'Cosmetics',
    price: 680,
    originalPrice: 890,
    discountPercent: 24,
    rating: 4.7,
    reviewsLabel: '2.8k',
    image: '/assets/karomi/brand-beauty.webp',
    featured: false,
    inStock: true,
    variants: ['Crimson Berry', 'Rosewood Nude'],
    description: 'Vitamin-E enriched velvet matte lipstick paired with hydrating rosewater primer serum.',
    highlights: ['Non-drying matte pigment', 'Cruelty-free & paraben-free', '8-hour smudge resistance'],
  },
  {
    id: 'karomi-botanical-lotion',
    name: 'Hydro-Botanical Body Lotion',
    brand: 'care',
    brandLabel: 'Karomi Care',
    category: 'Skin & Body Care',
    price: 420,
    originalPrice: 540,
    discountPercent: 22,
    rating: 4.8,
    reviewsLabel: '4.2k',
    image: '/assets/karomi/brand-care.webp',
    featured: false,
    inStock: true,
    variants: ['400ml Pump Bottle', '200ml Travel Pack'],
    description: 'Fast-absorbing aloe vera, shea butter, and ceramide daily moisturizer for smooth 24-hour hydration.',
    highlights: ['Dermatologist tested', 'Zero greasy residue', 'pH balanced botanical formula'],
  },
  {
    id: 'karomi-herbal-cleanser',
    name: 'Green Tea Purifying Kit',
    brand: 'care',
    brandLabel: 'Karomi Care',
    category: 'Personal Hygiene',
    price: 550,
    originalPrice: 699,
    discountPercent: 21,
    rating: 4.7,
    reviewsLabel: '1.6k',
    image: '/assets/karomi/brand-care.webp',
    featured: false,
    inStock: true,
    variants: ['Complete Duo Pack'],
    description: 'Gentle antioxidant green tea cleanser and refreshing soothing gel for daily skin balance.',
    highlights: ['Natural green tea extract', 'Sulfate-free mild foam', 'Suitable for sensitive skin'],
  },
  {
    id: 'karomi-steel-cookware',
    name: 'Tri-Ply Stainless Casserole Set',
    brand: 'home-living',
    brandLabel: 'Karomi Home',
    category: 'Cookware',
    price: 2490,
    originalPrice: 3200,
    discountPercent: 22,
    rating: 4.9,
    reviewsLabel: '1.4k',
    image: '/assets/karomi/brand-home.webp',
    featured: false,
    inStock: true,
    variants: ['2-Piece Induction Set', '4-Piece Family Set'],
    description: 'Heavy-gauge food-grade 304 stainless steel casserole and saucepan with tempered glass steam-vent lids.',
    highlights: ['Induction & gas compatible', 'Even heat-core base', 'Riveted cool-touch handles'],
  },
  {
    id: 'karomi-smart-earbuds',
    name: 'Karomi AirPods Pro ANC',
    brand: 'tech',
    brandLabel: 'Karomi Tech',
    category: 'Audio',
    price: 1490,
    originalPrice: 1990,
    discountPercent: 25,
    rating: 4.8,
    reviewsLabel: '5.3k',
    image: '/assets/karomi/prod-earbuds.png',
    featured: false,
    inStock: true,
    variants: ['Arctic White', 'Graphite Black'],
    description: 'True wireless earbuds featuring crisp spatial audio, 30-hour charging case, and touch call controls.',
    highlights: ['Bluetooth 5.3 low-latency', '30hr total battery life', 'IPX4 sweat & splash proof'],
  },
  {
    id: 'karomi-linen-shirt',
    name: 'Breeze Cotton Linen Shirt',
    brand: 'fashion',
    brandLabel: 'Karomi Fashion',
    category: "Men's Apparel",
    price: 1250,
    originalPrice: 1590,
    discountPercent: 21,
    rating: 4.8,
    reviewsLabel: '1.5k',
    image: '/assets/karomi/brand-fashion.webp',
    featured: false,
    inStock: true,
    variants: ['Sky White · M', 'Sky White · L', 'Navy · XL'],
    description: 'Relaxed-fit cotton-linen button-down designed for humid days with crisp collar structure.',
    highlights: ['Breathable linen-cotton weave', 'Soft enzyme wash', 'Regular tailored fit'],
  },
  {
    id: 'karomi-denim-jacket',
    name: 'Urban Casual Chino & Belt Set',
    brand: 'fashion',
    brandLabel: 'Karomi Fashion',
    category: "Men's & Women's",
    price: 1450,
    originalPrice: 1890,
    discountPercent: 23,
    rating: 4.7,
    reviewsLabel: '1.1k',
    image: '/assets/karomi/brand-fashion.webp',
    featured: false,
    inStock: true,
    variants: ['Sand Khaki · 32', 'Charcoal · 34', 'Olive · 36'],
    description: 'Stretch twill casual chinos paired with a minimalist matte-buckle everyday belt.',
    highlights: ['2% comfort elastane stretch', 'Reinforced pocket seams', 'Wrinkle-resistant finish'],
  },
  {
    id: 'karomi-hydra-serum',
    name: 'Vitamin C Glow Facial Serum',
    brand: 'beauty',
    brandLabel: 'Karomi Beauty',
    category: 'Skincare',
    price: 850,
    originalPrice: 1120,
    discountPercent: 24,
    rating: 4.9,
    reviewsLabel: '3.4k',
    image: '/assets/karomi/brand-beauty.webp',
    featured: false,
    inStock: true,
    variants: ['30ml Dropper Bottle', '50ml Value Size'],
    description: 'Concentrated 15% Vitamin C + hyaluronic acid serum that brightens dull skin and locks in moisture.',
    highlights: ['Stabilized Vitamin C complex', 'Lightweight non-sticky absorption', 'Suitable for daily AM/PM routine'],
  },
  {
    id: 'karomi-silk-compact',
    name: 'Silk Touch Compact & Blush',
    brand: 'beauty',
    brandLabel: 'Karomi Beauty',
    category: 'Cosmetics',
    price: 590,
    originalPrice: 780,
    discountPercent: 24,
    rating: 4.7,
    reviewsLabel: '2.1k',
    image: '/assets/karomi/brand-beauty.webp',
    featured: false,
    inStock: true,
    variants: ['Warm Ivory', 'Natural Honey', 'Rose Peach'],
    description: 'Oil-controlling micro-milled setting compact with SPF 15 and natural satin finish.',
    highlights: ['Zero flashback formula', '12-hour shine control', 'Includes plush puff & mirror'],
  },
  {
    id: 'karomi-oat-soap-duo',
    name: 'Milk & Honey Nourishing Soap Set',
    brand: 'care',
    brandLabel: 'Karomi Care',
    category: 'Bath & Body',
    price: 340,
    originalPrice: 450,
    discountPercent: 24,
    rating: 4.8,
    reviewsLabel: '2.9k',
    image: '/assets/karomi/brand-care.webp',
    featured: false,
    inStock: true,
    variants: ['Pack of 3 Bars', 'Pack of 6 Family Bars'],
    description: 'Creamy triple-milled moisturizing cleansing bars enriched with natural honey and oat lipids.',
    highlights: ['Paraben & harsh alkali free', 'Rich creamy lather', 'Gentle for the whole family'],
  },
  {
    id: 'karomi-tea-tree-wash',
    name: 'Aloe & Tea Tree Hand Wash',
    brand: 'care',
    brandLabel: 'Karomi Care',
    category: 'Personal Hygiene',
    price: 290,
    originalPrice: 380,
    discountPercent: 24,
    rating: 4.7,
    reviewsLabel: '1.8k',
    image: '/assets/karomi/brand-care.webp',
    featured: false,
    inStock: true,
    variants: ['500ml Pump + Refill'],
    description: 'Antibacterial botanical hand cleanser that removes germs while keeping hands soft and hydrated.',
    highlights: ['99.9% germ protection', 'Aloe vera skin conditioner', 'Fresh herbal aroma'],
  },
  {
    id: 'karomi-ceramic-mug-set',
    name: 'Matte Ceramic Coffee Mug Set',
    brand: 'home-living',
    brandLabel: 'Karomi Home',
    category: 'Drinkware',
    price: 890,
    originalPrice: 1150,
    discountPercent: 23,
    rating: 4.8,
    reviewsLabel: '2.0k',
    image: '/assets/karomi/brand-home.webp',
    featured: false,
    inStock: true,
    variants: ['4-Piece Navy & White', '2-Piece Gift Box'],
    description: 'Thick-walled stoneware mugs with ergonomic handles and stain-resistant glazed interior.',
    highlights: ['Microwave & dishwasher safe', '350ml generous capacity', 'Chip-resistant stoneware'],
  },
  {
    id: 'karomi-thermo-flask',
    name: 'Insulated Steel Thermo Flask',
    brand: 'home-living',
    brandLabel: 'Karomi Home',
    category: 'Kitchen & Dining',
    price: 750,
    originalPrice: 990,
    discountPercent: 24,
    rating: 4.9,
    reviewsLabel: '2.7k',
    image: '/assets/karomi/brand-home.webp',
    featured: false,
    inStock: true,
    variants: ['750ml Midnight Blue', '1L Matte Silver'],
    description: 'Double-wall vacuum-insulated 304 stainless flask keeping drinks hot for 12h or chilled for 24h.',
    highlights: ['Leak-proof silicone seal', 'Sweat-free exterior coat', 'Food-grade 18/8 steel'],
  },
  {
    id: 'karomi-storage-jars',
    name: 'Airtight Pantry Canister Trio',
    brand: 'home-living',
    brandLabel: 'Karomi Home',
    category: 'Home Organization',
    price: 1190,
    originalPrice: 1550,
    discountPercent: 23,
    rating: 4.8,
    reviewsLabel: '1.3k',
    image: '/assets/karomi/brand-home.webp',
    featured: false,
    inStock: true,
    variants: ['3-Jar Set (500ml / 1L / 1.5L)'],
    description: 'Crystal-clear BPA-free modular kitchen jars with silicone-locked lids for crisp food storage.',
    highlights: ['Stackable modular lids', 'Moisture-lock seal', 'Shatterproof food-safe body'],
  },
];

export const FREE_SHIPPING_THRESHOLD = 1000;

export const DEFAULT_PROMO_BANNER: PromoBannerConfig = {
  kicker: 'Up to',
  headline: '50% OFF',
  subtitle: 'On Selected Items',
  ctaLabel: 'Shop Now',
  image: '/assets/karomi/promo-cart-gifts.png',
  highlights: ['Premium Quality', 'Trusted Brand', 'Fast Delivery'],
};

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  hero: true,
  brands: true,
  featuredProducts: true,
  promoBanner: true,
  trustAndCommunity: true,
};

export const DEFAULT_PROMO_CODES: PromoCodeRule[] = [
  { code: 'KAROMI10', discountPercent: 10, active: true },
  { code: 'WELCOME15', discountPercent: 15, active: false },
];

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
};
