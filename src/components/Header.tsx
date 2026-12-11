import React, { useState, useRef, useEffect } from 'react';
import {
  Truck,
  ShieldCheck,
  Phone,
  Search,
  User,
  Heart,
  ShoppingCart,
  Menu,
  ChevronDown,
  Headphones,
  Mail,
  X,
  Sparkles,
} from 'lucide-react';
import { BrandInfo, CustomerProfile, PageId, Product, SiteSettings } from '../data/catalog';
import { KaromiLogo } from './KaromiLogo';
import { sanitizePhoneHref } from '../utils/urlSecurity';

export type InfoModalTopic =
  | 'about'
  | 'gallery'
  | 'blog'
  | 'support'
  | 'contact'
  | 'faqs'
  | 'shipping'
  | 'returns'
  | 'privacy'
  | 'terms';

interface HeaderProps {
  brands: BrandInfo[];
  siteSettings: SiteSettings;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  activePage: PageId;
  onNavigatePage: (page: PageId) => void;
  onOpenHotDeals: () => void;
  cartCount: number;
  wishlistCount: number;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: (open?: boolean) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAccount: () => void;
  currentUser?: CustomerProfile | null;
  adminVerified?: boolean;
  onOpenInfoModal: (topic: InfoModalTopic) => void;
  onSelectProduct: (product: Product) => void;
  allProducts: Product[];
}

const ADMIN_ALLOWED_EMAILS = ['taslimaakter2904@gmail.com', 'robiulshadhin139@gmail.com'];

export const Header: React.FC<HeaderProps> = ({
  brands,
  siteSettings,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  activePage,
  onNavigatePage,
  onOpenHotDeals,
  cartCount,
  wishlistCount,
  mobileMenuOpen,
  onToggleMobileMenu,
  onOpenCart,
  onOpenWishlist,
  onOpenAccount,
  currentUser,
  adminVerified = false,
  onOpenInfoModal,
  onSelectProduct,
  allProducts,
}) => {
  const canSeeAdminOption = Boolean(
    adminVerified ||
      (currentUser?.email &&
        ADMIN_ALLOWED_EMAILS.includes(currentUser.email.toLowerCase().trim()))
  );
  const visibleBrands = brands.filter((b) => b.visible !== false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const catRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (catRef.current && !catRef.current.contains(target)) setCategoriesOpen(false);
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const quickResults = searchQuery.trim()
    ? allProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.brandLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const handlePagePick = (page: PageId) => {
    onNavigatePage(page);
    setCategoriesOpen(false);
    onToggleMobileMenu(false);
  };

  return (
    <>
      {/* Slim Top Assurance Bar (Desktop & Tablet) */}
      <div className="hidden md:block bg-[#061844] text-white text-[11.5px] border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-slate-200 whitespace-nowrap">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>{siteSettings.topAnnouncementLeft}</span>
            </span>
            <span className="text-white/20" aria-hidden="true">
              •
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>{siteSettings.topAnnouncementRight}</span>
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-slate-200">
            <button
              type="button"
              onClick={() => onOpenInfoModal('shipping')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Shipping &amp; Returns
            </button>
            <span className="text-white/20" aria-hidden="true">
              |
            </span>
            <a
              href={sanitizePhoneHref(siteSettings.phone)}
              className="flex items-center gap-1.5 hover:text-orange-300 transition-colors tabular-nums whitespace-nowrap font-medium text-white"
            >
              <Phone className="w-3 h-3 text-sky-300 shrink-0" />
              <span>{siteSettings.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Sticky Main Header */}
      <header className="sticky top-0 z-40 w-full bg-white/98 backdrop-blur-md border-b border-[#DCE7F7] shadow-[0_6px_20px_-8px_rgba(10,34,89,0.12)]">
        {/* Mobile Header Row (clean, balanced 56px) */}
        <div className="md:hidden h-14 px-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleMobileMenu()}
            className="p-2 -ml-1 rounded-lg text-[#0A2259] hover:bg-slate-100 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onSearchChange('');
              handlePagePick('home');
            }}
            className="flex items-center justify-center shrink-0"
          >
            <KaromiLogo
              variant="header"
              src={siteSettings.logoUrl}
              alt={siteSettings.storeName}
              className="h-9 w-auto"
            />
          </a>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className={`p-2 rounded-lg transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer ${
                mobileSearchOpen
                  ? 'bg-[#EBF2FF] text-[#0052CC]'
                  : 'text-[#0A2259] hover:bg-slate-100'
              }`}
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Wishlist"
              className="relative p-2 rounded-lg text-[#0A2259] hover:bg-slate-100 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            >
              <Heart className="w-5 h-5" />
              <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#FF6B00] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Cart"
              className="relative p-2 -mr-1 rounded-lg text-[#0A2259] hover:bg-slate-100 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#FF6B00] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden px-3.5 pb-2.5 pt-0.5 bg-white border-t border-slate-100 animate-fade-slide">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setMobileSearchOpen(false);
                onSearchSubmit();
              }}
              className="flex items-center w-full bg-[#F3F6FB] border border-[#CFE0F5] rounded-xl overflow-hidden focus-within:border-[#0052CC]"
            >
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tech, fashion, beauty & home..."
                className="w-full bg-transparent px-3.5 py-2 text-sm text-[#0A2259] placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="px-2 text-slate-400"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search"
                className="bg-[#0052CC] text-white px-3.5 py-2 flex items-center justify-center shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Desktop & Tablet Primary Header Row */}
        <div className="hidden md:flex max-w-[1280px] mx-auto px-4 py-2.5 items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleMobileMenu()}
              className="lg:hidden p-2 rounded-lg text-[#0A2259] hover:bg-slate-100 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onSearchChange('');
                handlePagePick('home');
              }}
              className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#0052CC] rounded-md"
            >
              <KaromiLogo
                variant="header"
                src={siteSettings.logoUrl}
                alt={siteSettings.storeName}
                className="h-11 w-auto"
              />
            </a>
          </div>

          {/* Center: Clean Search Bar */}
          <div ref={searchRef} className="flex-1 max-w-[560px] relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchFocused(false);
                onSearchSubmit();
              }}
              className="flex items-center w-full bg-[#F4F7FC] border border-[#D0DFF4] rounded-xl overflow-hidden focus-within:border-[#0052CC] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(0,82,204,0.08)] transition-all"
            >
              <Search className="w-4 h-4 text-slate-400 ml-3.5 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search products across Tech, Fashion, Beauty, Care & Home..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-[#0A2259] placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="px-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search products"
                className="bg-[#0052CC] hover:bg-[#0041A8] text-white px-5 py-2.5 text-xs font-bold tracking-wide transition-colors shrink-0 cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Instant Search Suggestions */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#D0DFF4] rounded-xl shadow-xl overflow-hidden z-50">
                {quickResults.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {quickResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            onSelectProduct(item);
                          }}
                          className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-[#F3F7FF] text-left transition-colors cursor-pointer"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 object-contain rounded-lg bg-slate-50 border border-slate-100 p-1 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#0A2259] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500">{item.brandLabel}</p>
                          </div>
                          <span className="text-sm font-bold text-[#F97316] tabular-nums">
                            ৳{item.price}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-3 text-sm text-slate-500">
                    No matching products found for "{searchQuery}".
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Admin (left of Account), Account, Wishlist, Cart */}
          <div className="flex items-center gap-1.5 shrink-0">
            {canSeeAdminOption && (
              <button
                type="button"
                onClick={() => handlePagePick(activePage === 'admin' ? 'home' : 'admin')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                  activePage === 'admin'
                    ? 'bg-[#0A2259] text-white border-[#0A2259] shadow-xs'
                    : 'text-[#0A2259] hover:text-[#0052CC] hover:bg-[#F2F7FF] border-[#DCE7F7]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold whitespace-nowrap">Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAccount}
              title={currentUser ? `${currentUser.displayName} (${currentUser.email})` : 'Sign in with Gmail'}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                currentUser
                  ? 'bg-[#F0F6FF] text-[#0A2259] border-[#CFE0F5] hover:border-[#0052CC]'
                  : 'text-[#0A2259] hover:text-[#0052CC] hover:bg-[#F2F7FF] border-transparent hover:border-[#D0DFF4]'
              }`}
            >
              {currentUser ? (
                <>
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover border border-[#0052CC]/30 shrink-0"
                    />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-[#0052CC] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="text-xs font-bold whitespace-nowrap max-w-[90px] truncate">
                    {currentUser.displayName?.split(' ')[0] || 'Account'}
                  </span>
                </>
              ) : (
                <>
                  <User className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-semibold whitespace-nowrap">Account</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative flex items-center gap-2 px-3 py-2 rounded-xl text-[#0A2259] hover:text-[#0052CC] hover:bg-[#F2F7FF] border border-transparent hover:border-[#D0DFF4] transition-all cursor-pointer"
            >
              <div className="relative">
                <Heart className="w-4 h-4 shrink-0" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FF6B00] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold whitespace-nowrap">Wishlist</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F0F6FF] hover:bg-[#0052CC] text-[#0A2259] hover:text-white border border-[#D0DFF4] hover:border-[#0052CC] transition-all cursor-pointer group"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span className="text-xs font-bold whitespace-nowrap">Cart</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FF6B00] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Streamlined Desktop Division & Quick-Access Bar */}
        <div className="hidden lg:block bg-[#F8FBFF] border-t border-[#E6EEF9]">
          <div className="max-w-[1280px] mx-auto px-4 h-11 flex items-center justify-between gap-4">
            {/* Left: All Categories Dropdown + Direct Division Tabs */}
            <div className="flex items-center gap-4">
              <div ref={catRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setCategoriesOpen((v) => !v)}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0A2259] hover:bg-[#0052CC] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Menu className="w-3.5 h-3.5" />
                  <span>All Categories</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      categoriesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {categoriesOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-64 bg-white border border-[#D0DFF4] rounded-xl shadow-xl py-1.5 z-50 animate-fade-slide">
                    <button
                      type="button"
                      onClick={() => handlePagePick('home')}
                      className={`w-full px-4 py-2.5 text-left text-xs flex items-center justify-between hover:bg-[#F3F7FF] transition-colors cursor-pointer ${
                        activePage === 'home' ? 'font-bold text-[#0052CC]' : 'text-[#0A2259]'
                      }`}
                    >
                      <span>Home (All Divisions)</span>
                      <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                        {allProducts.length}
                      </span>
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                    {visibleBrands.map((b) => {
                      const count = allProducts.filter((p) => p.brand === b.id).length;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => handlePagePick(b.id)}
                          className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between hover:bg-[#F3F7FF] transition-colors cursor-pointer ${
                            activePage === b.id ? 'font-bold text-[#0052CC]' : 'text-[#0A2259]'
                          }`}
                        >
                          <div>
                            <p className="font-semibold leading-tight">{b.navLabel}</p>
                            <p className="text-[11px] text-slate-500">{b.name}</p>
                          </div>
                          <span className="text-[11px] text-slate-400 tabular-nums">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <nav
                aria-label="Primary pages"
                className="flex items-center gap-1 xl:gap-2 text-[13px] font-semibold"
              >
                <a
                  href="#/"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePagePick('home');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    activePage === 'home'
                      ? 'text-[#0052CC] bg-[#EBF2FF]'
                      : 'text-[#0A2259] hover:text-[#0052CC] hover:bg-white'
                  }`}
                >
                  Home
                </a>

                {visibleBrands.map((b) => {
                  const isActive = activePage === b.id;
                  return (
                    <a
                      key={b.id}
                      href={`#/${b.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handlePagePick(b.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'text-[#0052CC] bg-[#EBF2FF]'
                          : 'text-[#0A2259] hover:text-[#0052CC] hover:bg-white'
                      }`}
                    >
                      {b.navLabel}
                    </a>
                  );
                })}
              </nav>
            </div>

            {/* Right: Essential Customer Links */}
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 shrink-0">
              <button
                type="button"
                onClick={onOpenHotDeals}
                className="flex items-center gap-1 text-[#EA580C] hover:text-[#C2410C] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hot Deals</span>
              </button>

              <span className="text-slate-300" aria-hidden="true">
                |
              </span>

              <button
                type="button"
                onClick={() => onOpenInfoModal('support')}
                className="flex items-center gap-1 hover:text-[#0052CC] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5 text-[#0052CC]" />
                <span>Support</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenInfoModal('contact')}
                className="flex items-center gap-1 hover:text-[#0052CC] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#0052CC]" />
                <span>Contact</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-Down Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#DCE7F7] bg-white px-4 py-4 space-y-3 animate-fade-slide shadow-lg">
            <button
              type="button"
              onClick={() => {
                onToggleMobileMenu(false);
                onOpenAccount();
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FF] hover:bg-[#EBF2FF] border border-[#CFE0F5] text-[#0A2259] text-xs font-bold flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {currentUser?.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-[#0052CC]/30 shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#0052CC] text-white flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </span>
                )}
                <span className="text-left min-w-0">
                  <span className="block font-extrabold truncate">
                    {currentUser ? currentUser.displayName : 'Sign in with Gmail'}
                  </span>
                  <span className="block text-[10px] font-medium text-slate-500 truncate">
                    {currentUser ? currentUser.email : 'Login to create account & place orders'}
                  </span>
                </span>
              </span>
              <span className="text-[10px] font-bold text-[#0052CC] shrink-0">
                {currentUser ? 'My Orders' : 'Login →'}
              </span>
            </button>

            {canSeeAdminOption && (
              <button
                type="button"
                onClick={() => handlePagePick('admin')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#061844] to-[#0052CC] text-white text-xs font-bold flex items-center justify-between shadow-xs cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sky-200" />
                  <span>Open Admin Control Panel</span>
                </span>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">CMS</span>
              </button>
            )}

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Pages &amp; Divisions
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handlePagePick('home')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border ${
                    activePage === 'home'
                      ? 'bg-[#0A2259] text-white border-[#0A2259]'
                      : 'bg-slate-50 text-[#0A2259] border-[#D0DFF4]'
                  }`}
                >
                  Home
                </button>
                {visibleBrands.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handlePagePick(b.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border ${
                      activePage === b.id
                        ? 'bg-[#0052CC] text-white border-[#0052CC]'
                        : 'bg-slate-50 text-[#0A2259] border-[#D0DFF4]'
                    }`}
                  >
                    {b.navLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-2 text-xs font-semibold text-[#0A2259]">
              <button
                type="button"
                onClick={() => {
                  onToggleMobileMenu(false);
                  onOpenInfoModal('about');
                }}
                className="py-2 px-2.5 text-left rounded-lg hover:bg-slate-50 border border-slate-100"
              >
                About Karomi
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleMobileMenu(false);
                  onOpenInfoModal('shipping');
                }}
                className="py-2 px-2.5 text-left rounded-lg hover:bg-slate-50 border border-slate-100"
              >
                Shipping &amp; Returns
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleMobileMenu(false);
                  onOpenInfoModal('support');
                }}
                className="py-2 px-2.5 text-left rounded-lg hover:bg-slate-50 border border-slate-100"
              >
                Customer Support
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleMobileMenu(false);
                  onOpenInfoModal('contact');
                }}
                className="py-2 px-2.5 text-left rounded-lg hover:bg-slate-50 border border-slate-100"
              >
                Contact Us
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
